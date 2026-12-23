import {formForWeek,questionById,realms} from './bank.mjs';
export const VERSION='awakening-v1';
export const fresh=(name='Explorer')=>({version:VERSION,id:globalThis.crypto?.randomUUID?.()||String(Date.now()),name,startedAt:new Date().toISOString(),records:[],current:null,completedAt:null});
export function nextQuestion(s){
 const realm=realms.find(r=>s.records.filter(x=>x.domain===r.id).length<r.count);
 if(!realm)return null;
 const past=s.records.filter(x=>x.domain===realm.id);
 const unused=formForWeek(s.weekStart).filter(q=>q.domain===realm.id&&!s.records.some(r=>r.questionId===q.id));
 if(realm.id==='reflection')return unused[0];
 const last=past.slice(-2);
 const target=last.length===0?1:last.length===1?(last[0].firstCorrect?2:1):last.every(x=>x.firstCorrect)?3:last.every(x=>!x.firstCorrect)?1:2;
 return unused.sort((a,b)=>Math.abs(a.tier-target)-Math.abs(b.tier-target)||a.tier-b.tier)[0];
}
export function summarize(s){
 const scores=realms.filter(r=>r.id!=='reflection').map(r=>{const rec=s.records.filter(x=>x.domain===r.id);return {id:r.id,skill:r.skill,answered:rec.length,total:r.count,correct:rec.filter(x=>x.firstCorrect).length,percent:rec.length?Math.round(rec.filter(x=>x.firstCorrect).length/rec.length*100):null,hints:rec.filter(x=>x.hintUsed).length,retries:rec.reduce((a,b)=>a+Math.max(0,b.attempts.length-1),0)}});
 const complete=s.records.length===40;
 const skillXP=s.records.filter(r=>r.domain!=='reflection').reduce((a,r)=>a+(r.firstCorrect?10:r.finalCorrect?5:0),0);
 return {scores,complete,skillXP,xp:skillXP+(complete?100:0),badges:realms.filter(r=>s.records.filter(x=>x.domain===r.id).length===r.count).map(r=>r.badge).concat(complete?['Prarambh Pioneer']:[]),preferences:s.records.filter(x=>x.domain==='reflection').map(x=>({question:questionById(x.questionId).prompt,response:questionById(x.questionId).options[x.attempts[0]]}))};
}
export function record(s,q,c){const scored=q.answer!==null;return {...s,current:null,records:[...s.records,{questionId:q.id,domain:q.domain,tier:q.tier,attempts:c.attempts,hintUsed:c.hintUsed,firstCorrect:scored?c.attempts[0]===q.answer:null,finalCorrect:scored?c.attempts.at(-1)===q.answer:null,activeMs:Math.max(0,Date.now()-c.openedAt),finishedAt:new Date().toISOString()}]}}

