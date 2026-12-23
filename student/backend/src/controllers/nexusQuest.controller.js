import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import { Course } from '../models/Course.js';
import { NexusQuest, NexusQuestPass } from '../models/NexusQuest.js';
import { LessonProgress } from '../models/LessonProgress.js';
import { StudentAchievement } from '../models/StudentAchievement.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { ProgressionEvent } from '../models/ProgressionEvent.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { computeLockState } from '../services/courseGating.service.js';
import { awardXp, publishCommittedXp } from '../services/xp.service.js';
import { rebuildSnapshot } from '../services/progression/engine.service.js';
import { normalizeQuest, gradeQuest, studentQuest, prerequisitesDone } from '../services/questRules.js';

const hash = (...parts) => createHash('sha256').update(JSON.stringify(parts.map(String))).digest('hex');
const questId = (course, moduleId) => hash(course, moduleId);
const passId = (user, quest) => hash(user, quest);
const noCache = res => res.setHeader('Cache-Control', 'no-store');
async function findCourse(slug) {
  const course = await Course.findOne({ slug }).lean();
  if (!course) throw AppError.notFound('Course not found');
  return course;
}
function findModule(course, id) {
  const mod = course.modules.find(m => m.moduleId === id);
  if (!mod) throw AppError.notFound('Module not found');
  return mod;
}
export const adminList = asyncHandler(async (req, res) => {
  const course = await findCourse(req.params.slug);
  const quests = await NexusQuest.find({ courseId: course._id }).lean();
  noCache(res);
  return sendSuccess(res, { data: { modules: course.modules.map(m => ({
    moduleId: m.moduleId, title: m.title, lessonCount: m.lessons.filter(l => l.isPublished !== false).length,
    publishedVideo: Boolean(m.video?.isPublished), quest: quests.find(q => q.moduleId === m.moduleId) || null,
  })) } });
});
export const adminSave = asyncHandler(async (req, res) => {
  const course = await findCourse(req.params.slug);
  const mod = findModule(course, req.params.moduleId);
  let fields;
  try { fields = normalizeQuest(req.body); } catch (e) { throw AppError.badRequest(e.message); }
  if (fields.status === 'published' && !mod.lessons.some(l => l.isPublished !== false) && !mod.video?.isPublished)
    throw AppError.badRequest('Publish a lesson or module video before publishing a quest');
  const expected = req.body?.expectedRevision;
  if (!Number.isInteger(expected) || expected < 0) throw AppError.badRequest('Invalid revision');
  const id = questId(course._id, mod.moduleId);
  try {
    const data = expected === 0
      ? await NexusQuest.create({ _id: id, courseId: course._id, moduleId: mod.moduleId, ...fields, revision: 1 })
      : await NexusQuest.findOneAndUpdate({ _id: id, revision: expected }, { $set: fields, $inc: { revision: 1 } }, { new: true, runValidators: true });
    if (!data) throw AppError.conflict('Quest changed; reload before saving');
    return sendSuccess(res, { data });
  } catch (e) {
    if (e.code === 11000) throw AppError.conflict('Quest already exists; reload before saving');
    throw e;
  }
});
async function studentContext(req) {
  const course = await Course.findById(req.courseId).lean();
  if (!course) throw AppError.notFound('Course not found');
  const mod = findModule(course, req.params.moduleId);
  const quest = await NexusQuest.findOne({ _id: questId(course._id, mod.moduleId), status: 'published' }).lean();
  if (!quest) throw AppError.notFound('No published quest');
  const [locks, progress, pass] = await Promise.all([
    computeLockState(course, req.user._id),
    LessonProgress.find({ userId: req.user._id, courseId: course._id, completed: true }).select('lessonId').lean(),
    NexusQuestPass.findById(passId(req.user._id, quest._id)).lean(),
  ]);
  if (locks.modules[mod.moduleId]?.locked) throw AppError.forbidden('This module is locked');
  return { course, mod, quest, pass, ready: prerequisitesDone(mod, new Set(progress.map(p => p.lessonId))) };
}
const resultOf = pass => ({ passed: true, score: pass.score, xp: pass.xp, badge: pass.badge });
export const studentGet = asyncHandler(async (req, res) => {
  const { mod, quest, pass, ready } = await studentContext(req);
  noCache(res);
  const needsVideoAcknowledgment = !mod.lessons.some(l => l.isPublished !== false);
  return sendSuccess(res, { data: { ...studentQuest(quest), questions: ready && !pass ? studentQuest(quest).questions : [],
    ready, needsVideoAcknowledgment, result: pass ? resultOf(pass) : null } });
});
export const studentSubmit = asyncHandler(async (req, res) => {
  const { course, mod, quest, pass, ready } = await studentContext(req);
  if (pass) return sendSuccess(res, { data: { ...resultOf(pass), alreadyPassed: true } });
  if (!ready) throw AppError.forbidden('Complete the published lessons first');
  if (!mod.lessons.some(l => l.isPublished !== false) && req.body?.watched !== true) throw AppError.badRequest('Confirm that you watched the module video');
  if (req.body?.revision !== quest.revision) throw AppError.conflict('Quest changed; reload before trying again');
  let grade;
  try { grade = gradeQuest(quest, req.body?.answers); } catch (e) { throw AppError.badRequest(e.message); }
  if (!grade.passed) return sendSuccess(res, { data: { ...grade, xp: 0 } });

  // Mongo replica set required. Pass, XP, badge and profile are committed
  // together: network retries or simultaneous submissions cannot pay twice.
  const userId = req.user._id;
  const id = passId(userId, quest._id);
  const eventKey = 'NEXUS_QUEST:' + id;
  const subjectCode = mod.subject || null;
  let saved;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      saved = await NexusQuestPass.findById(id).session(session);
      if (saved) return;
      const current = await NexusQuest.findOne({ _id: quest._id, revision: quest.revision, status: 'published' }).session(session);
      if (!current) throw AppError.conflict('Quest changed; reload before trying again');
      [saved] = await NexusQuestPass.create([{ _id: id, userId, courseId: course._id, questId: quest._id,
        moduleId: mod.moduleId, revision: quest.revision, score: grade.score, xp: quest.xp, badge: quest.badge }], { session });
      await ProgressionEvent.create([{ userId, courseId: course._id, eventKey, activityType: 'QUEST_PASSED',
        refId: quest._id, status: 'PASSED', score: grade.score, xpAwarded: quest.xp, subjectCode, source: 'nexus-quest' }], { session });
      await StudentAchievement.create([{ userId, achievementCode: 'QUEST_' + quest._id, name: quest.badge,
        description: 'Completed ' + quest.title, icon: 'Award', subjectCode, xpAwarded: quest.xp }], { session });
      const profile = await awardXp(userId, { courseId: course._id, amount: quest.xp, source: 'achievement', refId: quest._id,
        eventKey, subjectCode, session });
      if (!profile) throw AppError.conflict('Student profile not found');
      const count = await StudentAchievement.countDocuments({ userId }).session(session);
      await StudentProfile.updateOne({ userId }, { $set: { 'progression.achievementsUnlocked': count } }, { session });
    });
  } catch (e) {
    // A concurrent winner may cause an _id collision rather than a retry.
    if (e.code !== 11000 || !(saved = await NexusQuestPass.findById(id))) throw e;
  } finally { await session.endSession(); }
  await publishCommittedXp(course._id,userId);
  // Snapshot is derived; the committed award must never be repeated if rebuild fails.
  try { await rebuildSnapshot(userId); } catch (e) { console.error('Quest progression refresh failed:', e.message); }
  return sendSuccess(res, { data: resultOf(saved) });
});

