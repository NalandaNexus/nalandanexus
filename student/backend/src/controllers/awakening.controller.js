import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import { AwakeningAttempt } from '../models/AwakeningAttempt.js';
import { Course } from '../models/Course.js';
import { StudentAchievement } from '../models/StudentAchievement.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { ProgressionEvent } from '../models/ProgressionEvent.js';
import { awardXp, publishCommittedXp } from '../services/xp.service.js';
import { rebuildSnapshot } from '../services/progression/engine.service.js';
import { VERSION, summarize } from '../services/awakening/engine.mjs';
import { publicState, transition } from '../services/awakening/state.mjs';
import { weekStart, nextWeek, attemptWeek, weeklyHistory, profileSummary } from '../services/awakening/weekly.mjs';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

const hash = value => createHash('sha256').update(value).digest('hex');
function identity(req) {
  if (req.params.slug !== 'prarambh') throw AppError.notFound('Awakening is available in PRARAMBH.');
  return {userId:req.user._id,courseId:req.courseId,version:VERSION};
}
const baseKey=id=>String(id.userId)+':'+String(id.courseId)+':'+VERSION;
const empty=id=>({...id,revision:0,records:[],pending:{attempts:[],hintUsed:false},feedback:null,completedAt:null});
async function currentIdentity(id,week){
  // Existing one-time attempts stay intact. If their completion or start was
  // this week, reuse the original ID so deployment cannot grant a second award.
  const legacy=await AwakeningAttempt.findById(hash(baseKey(id))).lean();
  if(legacy&&attemptWeek(legacy)===week)return {...id,_id:legacy._id,weekStart:week};
  return {...id,_id:hash(baseKey(id)+':'+week),weekStart:week};
}
async function historyFor(id,session=null){
 const rows=await AwakeningAttempt.find({userId:id.userId,courseId:id.courseId,version:VERSION,completedAt:{$ne:null}}).session(session).lean();
 return weeklyHistory(rows);
}
async function response(id,state){
 const history=await historyFor(id);
 return {...publicState(state),weekStart:id.weekStart,nextAvailableAt:nextWeek(id.weekStart),history:history.slice(-12),improvement:profileSummary(history)};
}
export const get=asyncHandler(async(req,res)=>{
 const id=await currentIdentity(identity(req),weekStart());
 const state=await AwakeningAttempt.findById(id._id).lean()||empty(id);
 const data=await response(id,state);
 // Backfill old one-time completers on their next quest visit without
 // overwriting a newer weekly result or issuing any extra points.
 if(data.improvement)await StudentProfile.updateOne({userId:id.userId,awakening:{$exists:false}},{$set:{awakening:data.improvement}});
 res.setHeader('Cache-Control','no-store');
 return sendSuccess(res,{data});
});
export const act=asyncHandler(async(req,res)=>{
 const week=weekStart(),id=await currentIdentity(identity(req),week);
 // Prevent a stale tab from accidentally answering a new week's question.
 if(req.body?.weekStart!==week)throw AppError.conflict('A new assessment week is available. Reload to resume.');
 if(!Number.isInteger(req.body?.revision)||typeof req.body?.questionId!=='string')throw AppError.badRequest('Invalid action.');
 // Existing legacy state isn't overwritten; initialize only the new document.
 try{await AwakeningAttempt.updateOne({_id:id._id},{$setOnInsert:empty(id)},{upsert:true});}
 catch(e){if(e.code!==11000)throw e;}
 let result,completedNow=false;
 const session=await mongoose.startSession();
 try{
   await session.withTransaction(async()=>{
     completedNow=false;
     const state=await AwakeningAttempt.findById(id._id).session(session).lean();
     if(!state)throw AppError.conflict('Reload to resume.');
     if(state.revision!==req.body.revision||state.completedAt){result=state;return;}
     let next;
     try{next=transition(state,req.body);}catch(e){throw AppError.badRequest(e.message);}
     const changed=await AwakeningAttempt.updateOne({_id:id._id,revision:state.revision},{$set:{
       weekStart:week,revision:next.revision,records:next.records,pending:next.pending,feedback:next.feedback,completedAt:next.completedAt
     }},{session});
     if(changed.modifiedCount!==1)throw AppError.conflict('Quest changed. Reload to resume.');
     if(next.completedAt){
       const eventKey='AWAKENING:'+id._id;
       await ProgressionEvent.create([{userId:id.userId,courseId:id.courseId,eventKey,activityType:'AWAKENING_COMPLETED',refId:id._id,status:'COMPLETED',score:null,xpAwarded:100,source:'awakening'}],{session});
       // Realm achievements are lifetime badges, not duplicate weekly badges.
       const badges=summarize(next).badges;
       await StudentAchievement.bulkWrite(badges.map((name,i)=>({updateOne:{
         filter:{userId:id.userId,achievementCode:'AWAKENING_'+VERSION+'_'+i},
         update:{$setOnInsert:{userId:id.userId,achievementCode:'AWAKENING_'+VERSION+'_'+i,name,description:'Completed an Awakening realm',icon:'Award',xpAwarded:0,unlockedAt:new Date()}},upsert:true
       }})),{session});
       const profile=await awardXp(id.userId,{courseId:id.courseId,amount:100,source:'achievement',refId:id._id,eventKey,session});
       if(!profile)throw AppError.conflict('Student profile not found.');
       const history=await historyFor(id,session);
       await StudentProfile.updateOne({userId:id.userId},{$set:{awakening:profileSummary(history)}},{session});
       completedNow=true;
     }
     result=next;
   });
 }finally{await session.endSession();}
 if(completedNow){
   // The ledger is already committed. Rebuild/push failures never repeat XP.
   await publishCommittedXp(id.courseId,id.userId);
   try{await rebuildSnapshot(id.userId);}catch(e){console.error('Awakening snapshot refresh:',e.message);}
 }
 res.setHeader('Cache-Control','no-store');
 return sendSuccess(res,{data:await response(id,result)});
});
export const adminSummary=asyncHandler(async(req,res)=>{
 const course=await Course.findOne({slug:'prarambh'}).select('_id').lean();
 if(!course)throw AppError.notFound('PRARAMBH not found.');
 const week=weekStart(),filter={courseId:course._id,version:VERSION};
 const legacyWindow={$gte:new Date(week+'T00:00:00Z'),$lt:new Date(nextWeek(week))};
 const thisWeek={...filter,$or:[{weekStart:week},{weekStart:{$exists:false},completedAt:legacyWindow},{weekStart:{$exists:false},completedAt:null,createdAt:legacyWindow}]};
 const [attempts,complete]=await Promise.all([AwakeningAttempt.countDocuments(thisWeek),AwakeningAttempt.countDocuments({...thisWeek,completedAt:{$ne:null}})]);
 res.setHeader('Cache-Control','no-store');
 return sendSuccess(res,{data:{weekStart:week,attempts,complete}});
});
