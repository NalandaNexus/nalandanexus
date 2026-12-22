import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import { AwakeningAttempt } from '../models/AwakeningAttempt.js';
import { Course } from '../models/Course.js';
import { StudentAchievement } from '../models/StudentAchievement.js';
import { ProgressionEvent } from '../models/ProgressionEvent.js';
import { awardXp } from '../services/xp.service.js';
import { rebuildSnapshot } from '../services/progression/engine.service.js';
import { VERSION, summarize } from '../services/awakening/engine.mjs';
import { publicState, transition } from '../services/awakening/state.mjs';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

const keyFor = (userId,courseId) => createHash('sha256').update(String(userId)+':'+String(courseId)+':'+VERSION).digest('hex');
function identity(req) {
  if (req.params.slug !== 'prarambh') throw AppError.notFound('Awakening is available in PRARAMBH.');
  return {_id:keyFor(req.user._id,req.courseId),userId:req.user._id,courseId:req.courseId,version:VERSION};
}
const empty = id => ({...id,revision:0,records:[],pending:{attempts:[],hintUsed:false},feedback:null,completedAt:null});
export const get = asyncHandler(async (req,res)=>{
  const id=identity(req);
  const state=await AwakeningAttempt.findById(id._id).lean() || empty(id);
  res.setHeader('Cache-Control','no-store');
  return sendSuccess(res,{data:publicState(state)});
});
export const act = asyncHandler(async (req,res)=>{
  const id=identity(req);
  if (!Number.isInteger(req.body?.revision) || typeof req.body?.questionId !== 'string') throw AppError.badRequest('Invalid action.');
  // Initialise outside the transaction; no rewards or responses are written here.
  try { await AwakeningAttempt.updateOne({_id:id._id},{$setOnInsert:empty(id)},{upsert:true}); }
  catch(e){ if(e.code!==11000) throw e; }
  let result, completedNow=false;
  const session=await mongoose.startSession();
  try {
    await session.withTransaction(async ()=>{
      completedNow=false;
      const state=await AwakeningAttempt.findById(id._id).session(session).lean();
      if (!state) throw AppError.conflict('Reload to resume.');
      if (state.revision!==req.body.revision || state.completedAt) {result=state; return;}
      let next;
      try {next=transition(state,req.body);} catch(e){throw AppError.badRequest(e.message);}
      const changed=await AwakeningAttempt.updateOne({_id:id._id,revision:state.revision},{$set:{
        revision:next.revision,records:next.records,pending:next.pending,feedback:next.feedback,completedAt:next.completedAt
      }},{session});
      if(changed.modifiedCount!==1) throw AppError.conflict('Quest changed. Reload to resume.');
      if(next.completedAt){
        const eventKey='AWAKENING:'+id._id;
        // Reward completion only in the LMS leaderboard. Performance XP remains
        // inside the game and doesn't rank children by diagnostic results.
        await ProgressionEvent.create([{userId:id.userId,courseId:id.courseId,eventKey,activityType:'AWAKENING_COMPLETED',refId:id._id,status:'COMPLETED',score:null,xpAwarded:100,source:'awakening'}],{session});
        const badges=summarize(next).badges;
        await StudentAchievement.create(badges.map((name,i)=>({userId:id.userId,achievementCode:'AWAKENING_'+VERSION+'_'+i,name,description:'Completed an Awakening realm',icon:'Award',xpAwarded:i===badges.length-1?100:0})),{session});
        const profile=await awardXp(id.userId,{courseId:id.courseId,amount:100,source:'achievement',refId:id._id,eventKey,session});
        if(!profile)throw AppError.conflict('Student profile not found.');
        completedNow=true;
      }
      result=next;
    });
  } finally {await session.endSession();}
  if(completedNow){try{await rebuildSnapshot(id.userId);}catch(e){console.error('Awakening snapshot refresh:',e.message);}}
  res.setHeader('Cache-Control','no-store');
  return sendSuccess(res,{data:publicState(result)});
});
// Admin only, aggregated and paginated; no individual children's learning
// preferences or answer history sent to the dashboard.
export const adminSummary = asyncHandler(async(req,res)=>{
  const course=await Course.findOne({slug:'prarambh'}).select('_id').lean();
  if(!course)throw AppError.notFound('PRARAMBH not found.');
  const filter={courseId:course._id,version:VERSION};
  const [attempts,complete]=await Promise.all([AwakeningAttempt.countDocuments(filter),AwakeningAttempt.countDocuments({...filter,completedAt:{$ne:null}})]);
  res.setHeader('Cache-Control','no-store');
  return sendSuccess(res,{data:{attempts,complete}});
});
