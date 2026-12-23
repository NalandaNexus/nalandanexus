import { summarize } from './engine.mjs';
const DAY=86400000;
// Same Monday midnight UTC boundary as the course leaderboard.
export function weekStart(value=new Date()){
 const d=new Date(value);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 return d.toISOString().slice(0,10);
}
export const nextWeek=key=>new Date(Date.parse(key+'T00:00:00Z')+7*DAY).toISOString();
export function attemptWeek(row){return row.weekStart || weekStart(row.completedAt || row.createdAt);}
export function weeklyHistory(rows){
 return rows.filter(r=>r.completedAt&&r.records?.length===40).map(r=>{
   const scores=summarize(r).scores.map(({id,skill,correct,total,percent,hints,retries})=>({id,skill,correct,total,percent,hints,retries}));
   const correct=scores.reduce((n,s)=>n+s.correct,0);
   return {weekStart:attemptWeek(r),completedAt:r.completedAt,correct,total:36,percent:Math.round(correct/36*100),scores};
 }).sort((a,b)=>a.weekStart.localeCompare(b.weekStart));
}
export function profileSummary(history){
 if(!history.length)return null;
 const baseline=history[0],latest=history.at(-1),previous=history.at(-2)||null;
 return {completedWeeks:history.length,baseline,latest,previous,
   changeFromBaseline:latest.percent-baseline.percent,
   changeFromPrevious:previous?latest.percent-previous.percent:null,
   skills:latest.scores.map(s=>({...s,changeFromBaseline:s.percent-baseline.scores.find(b=>b.id===s.id).percent,
     changeFromPrevious:previous?s.percent-previous.scores.find(b=>b.id===s.id).percent:null}))};
}
