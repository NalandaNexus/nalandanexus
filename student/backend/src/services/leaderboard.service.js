import mongoose from 'mongoose';
import { StudentProfile } from '../models/StudentProfile.js';
import { XPEvent } from '../models/XPEvent.js';
import { User } from '../models/User.js';
import { Enrollment } from '../models/Enrollment.js';
import { rankEnrolled } from './leaderboardRanking.js';
const PERIODS=['thisWeek','thisMonth','allTime'];
function periodStartDate(period){
 const now=new Date();
 if(period==='thisWeek'){const start=new Date(now);start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7);start.setUTCHours(0,0,0,0);return start;}
 if(period==='thisMonth')return new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1));
 return null;
}
// Every active enrolment participates, including zero-XP students. Historical
// XP for revoked enrolments remains in the ledger but not in current rankings.
export async function getLeaderboard({courseId,period='thisWeek',limit=20,offset=0,requestingUserId}={}){
 if(!PERIODS.includes(period))period='thisWeek';
 if(!courseId)return {period,courseId:null,entries:[],currentUserEntry:null,total:0,offset:0,limit};
 limit=Math.min(100,Math.max(1,Math.floor(Number(limit)||20)));
 offset=Math.max(0,Math.floor(Number(offset)||0));
 const course=new mongoose.Types.ObjectId(String(courseId));
 const start=periodStartDate(period);
 const match={courseId:course};if(start)match.createdAt={$gte:start};
 const [enrollments,sums]=await Promise.all([
   Enrollment.find({courseId:course,status:'active'}).select('userId').lean(),
   XPEvent.aggregate([{$match:match},{$group:{_id:'$userId',points:{$sum:'$amount'}}}])
 ]);
 const ranked=rankEnrolled(enrollments,sums,{limit,offset,requestingUserId});
 const ids=[...new Set([...ranked.entries.map(e=>e.userId),...(ranked.currentUserEntry?[ranked.currentUserEntry.userId]:[])])];
 const [users,profiles]=await Promise.all([
   User.find({_id:{$in:ids}}).select('name avatar').lean(),
   StudentProfile.find({userId:{$in:ids}}).select('userId streak').lean()
 ]);
 const userMap=new Map(users.map(u=>[String(u._id),u]));
 const streakMap=new Map(profiles.map(p=>[String(p.userId),p.streak?.current||0]));
 const shape=e=>({...e,name:userMap.get(e.userId)?.name||'Student',avatar:userMap.get(e.userId)?.avatar||null,streak:streakMap.get(e.userId)||0,isCurrentUser:e.userId===String(requestingUserId)});
 return {period,courseId:String(course),entries:ranked.entries.map(shape),currentUserEntry:ranked.currentUserEntry?shape(ranked.currentUserEntry):null,total:ranked.total,offset,limit};
}
