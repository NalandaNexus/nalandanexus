// Pure, dependency-free rules shared by the API and unit tests.
export function normalizeQuest(input) {
  const fail = (message) => { throw new TypeError(message); };
  const str = (v, max) => typeof v === 'string' && v.trim().length && v.trim().length <= max ? v.trim() : fail('Invalid text field');
  if (!input || !Array.isArray(input.questions) || input.questions.length < 1 || input.questions.length > 20) fail('Use 1–20 challenges');
  if (!Number.isInteger(input.xp) || input.xp < 0 || input.xp > 1000) fail('XP must be 0–1000');
  if (!Number.isInteger(input.passingScore) || input.passingScore < 1 || input.passingScore > 100) fail('Passing score must be 1–100');
  if (!['draft', 'published', 'archived'].includes(input.status)) fail('Invalid status');
  const questions = input.questions.map(q => {
    if (!q || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) fail('Use 2–4 choices');
    const options = q.options.map(o => str(o, 200));
    if (new Set(options).size !== options.length || !Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= options.length) fail('Invalid answer or duplicate choices');
    return { prompt: str(q.prompt, 500), options, correctIndex: q.correctIndex };
  });
  return { title: str(input.title, 120), badge: str(input.badge, 100), xp: input.xp, passingScore: input.passingScore, status: input.status, questions };
}
export function gradeQuest(quest, answers) {
  if (!Array.isArray(answers) || answers.length !== quest.questions.length ||
    Array.from(answers).some((a, i) => !Number.isInteger(a) || a < 0 || a >= quest.questions[i].options.length)) throw new TypeError('Answer every challenge');
  const correct = answers.reduce((n, a, i) => n + Number(a === quest.questions[i].correctIndex), 0);
  const score = Math.floor(correct * 100 / answers.length);
  return { correct, total: answers.length, score, passed: score >= quest.passingScore };
}
export function studentQuest(quest) {
  return { id: quest._id, revision: quest.revision, title: quest.title, badge: quest.badge, xp: quest.xp,
    passingScore: quest.passingScore, questions: quest.questions.map(({ prompt, options }) => ({ prompt, options })) };
}
export function prerequisitesDone(module, completed) {
  const lessons = (module.lessons || []).filter(l => l.isPublished !== false);
  return lessons.length ? lessons.every(l => completed.has(l.lessonId)) : Boolean(module.video?.isPublished);
}

// Keep the first unsatisfied required quest across all subsequent modules.
export function questBarriers(modules, quests, passes) {
  const passed = new Set(passes.map(p => p.questId));
  const required = new Map(quests.filter(q => !passed.has(q._id)).map(q => [q.moduleId, q]));
  const barriers = new Map();
  let pending = null;
  for (const mod of modules) {
    barriers.set(mod.moduleId, pending);
    pending ||= required.get(mod.moduleId) || null;
  }
  return barriers;
}
