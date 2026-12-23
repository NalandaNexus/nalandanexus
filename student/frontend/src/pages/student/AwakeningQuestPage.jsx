import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { apiClient } from '../../services/apiClient';
import { useStudent } from '../../context/StudentContext';

const path='/student/courses/prarambh/awakening';
const gold='rounded-xl min-h-[48px] px-5 py-3 bg-[#E8BE66] text-[#142136] font-bold disabled:opacity-50';
const secondary='rounded-xl min-h-[44px] px-4 py-2 border border-[#60748e] bg-[#233651] text-white font-semibold disabled:opacity-50';
export default function AwakeningQuestPage(){
 const {refreshData}=useStudent();
 const reduced=useReducedMotion();
 const [state,setState]=useState(null),[busy,setBusy]=useState(true),[error,setError]=useState(''),[choice,setChoice]=useState(null),[started,setStarted]=useState(false);
 const load=useCallback(async()=>{
   setBusy(true);setError('');try{const r=await apiClient.get(path);setState(r.data);setChoice(null);setStarted(r.data.count>0||r.data.question?.retry||Boolean(r.data.question?.hint));}catch(e){setState(null);setError(e.message);}finally{setBusy(false);}
 },[]);
 useEffect(()=>{load();},[load]);
 const action=async(type)=>{
   if(busy||!state?.question)return;
   if(type==='answer'&&choice===null)return;
   setBusy(true);setError('');
   try{
     const r=await apiClient.post(path,{weekStart:state.weekStart,revision:state.revision,questionId:state.question.id,type,choice});
     setState(r.data);setChoice(null);
     if(r.data.completedAt) Promise.resolve(refreshData()).catch(()=>{});
   }catch(e){setError(e.message+' Reload progress if needed.');}
   finally{setBusy(false);}
 };
 const q=state?.question, summary=state?.summary;
 const progress=state?.improvement;
 const realm=state?.realms.find(r=>r.id===q?.domain);
 return <main className="min-h-screen bg-[#0c1627] text-[#eef2fa] p-3 sm:p-6">
 <div className="max-w-6xl mx-auto space-y-5">
   <div className="flex flex-wrap justify-between items-center gap-3"><Link className="text-[#edd294] text-sm font-semibold" to="/student/parambh">← Back to PRARAMBH</Link><span className="px-4 py-2 rounded-xl bg-[#362e2b] text-[#f8d98e] font-bold">✦ {summary?.xp||0} Quest XP</span></div>
   <section className="border border-[#75623c] rounded-3xl p-5 sm:p-9 relative overflow-hidden bg-gradient-to-br from-[#172b42] via-[#263e51] to-[#0f1a2c]">
    <div className="relative z-10 max-w-3xl"><p className="font-bold text-[#f3cf83] text-xs tracking-widest">NALANDA NEXUS · PRARAMBH · MODULE 0</p>
    <h1 className="text-4xl sm:text-6xl font-serif font-bold leading-tight mt-3">The Awakening <span className="text-[#f0cc7d]">Quest</span></h1>
    <p className="text-slate-200 mt-3 max-w-xl">Six realms. Forty challenges each week. Discover new weekly questions and compare your first-attempt accuracy over time. No pass or fail.</p>
    <div className="flex flex-wrap gap-3 mt-4 text-sm text-[#ecd297]"><span>◈ 40 challenges</span><span>✦ 100 LMS XP each week</span><span>♜ 7 badges</span></div></div>
    <motion.span aria-hidden="true" animate={reduced?{}:{y:[0,-8,0]}} transition={{repeat:Infinity,duration:3}} className="hidden sm:block absolute right-8 bottom-4 text-7xl opacity-80">🏯</motion.span>
   </section>
   {error&&<div role="alert" className="rounded-xl border border-red-400 bg-[#4b2732] p-4"><p>{error}</p><button className={secondary+' mt-3'} disabled={busy} onClick={load}>Reload saved progress</button></div>}
   {!state&&!error&&<p role="status">Loading your adventure…</p>}
   {state&&<>
      <div className="flex flex-wrap justify-between items-center gap-3 rounded-xl border border-[#435775] bg-[#16263d] p-4">
        <div><p className="text-xs text-[#ecd297] font-semibold">WEEK OF {state.weekStart}{state.form?.season===1?' · SET '+state.form.form+'/12'+(state.form.cycle>1?' · REVIEW CYCLE':''):''}</p><p className="font-bold">{summary.complete?'This week is complete':'This week’s assessment is open'}</p><p className="text-sm text-slate-300">Next assessment: {new Date(state.nextAvailableAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})} IST</p></div>
        <button className={secondary} disabled={busy} onClick={load}>Refresh status</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2">
        {state.realms.map(r=><div key={r.id} className={'rounded-xl border p-3 bg-[#16263d] '+(realm?.id===r.id?'border-[#e2bb70]':'border-[#354965]')}><span className="text-2xl">{r.done===r.count?'🏅':r.icon}</span><p className="font-bold text-sm mt-1">{r.name}</p><p className="text-xs text-slate-300">{r.done}/{r.count} challenges</p><div className="h-1.5 bg-[#34465e] rounded-full mt-2 overflow-hidden"><div style={{width:(r.done/r.count*100)+'%',background:r.color}} className="h-full transition-all"/></div></div>)}
      </div>
      {!started&&!summary.complete&&<div className="rounded-2xl bg-[#192b40] border border-[#435775] p-5 sm:p-7"><h2 className="text-2xl font-bold">Your journey begins</h2><p className="text-slate-300 mt-2">Your responses are saved to your Nalanda Nexus account as you play. Learning preferences are optional and unscored. This is not an IQ or psychological test.</p><button className={gold+' mt-5'} disabled={busy} onClick={()=>setStarted(true)}>Begin adventure</button></div>}
      {started&&q&&<motion.section key={q.id} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} className="rounded-2xl border border-[#435775] bg-[#17273c] p-4 sm:p-7">
        <div className="flex flex-wrap justify-between text-sm gap-2 text-[#f2d28b]"><span>{realm.icon} {realm.name} · {state.count+1}/40</span><span>{['Unscored reflection','Foundation','Explorer','Guardian'][q.tier]}</span></div>
        <div className="h-2 rounded bg-[#33445b] overflow-hidden mt-3" role="progressbar" aria-label="Quest progress" aria-valuemin={0} aria-valuemax={40} aria-valuenow={state.count}><div style={{width:(state.count/40*100)+'%'}} className="h-full bg-[#e9c16d] transition-all"/></div>
        {state.feedback&&<div role="status" className={'mt-4 p-3 rounded-xl '+(state.feedback.kind==='retry'?'bg-[#50343b]':'bg-[#23483f]')}>{state.feedback.kind==='correct'?'✓ Correct! ':state.feedback.kind==='incorrect'?'Answer: '+state.feedback.answer+'. ':''}{state.feedback.text}</div>}
        <h2 className="text-xl sm:text-3xl font-bold mt-5 leading-snug">{q.prompt}</h2>
        <div className="space-y-2 mt-4">{q.options.map((o,i)=><button disabled={busy} key={i} type="button" aria-pressed={choice===i} className={'block w-full min-h-[52px] rounded-xl text-left px-4 py-3 border font-medium '+(choice===i?'bg-[#e8be66] border-[#f7dfae] text-[#142136]':'bg-[#22344e] border-[#536781] text-white')} onClick={()=>setChoice(i)}>{String.fromCharCode(65+i)}. {o}</button>)}</div>
        {q.hint&&<p className="mt-3 text-[#f4d995]">✦ {q.hint}</p>}
        <div className="flex flex-wrap gap-3 mt-5">
         {q.tier>0&&!q.hint&&<button className={secondary} disabled={busy} onClick={()=>action('hint')}>Reveal hint</button>}
         {q.retry&&<button className={secondary} disabled={busy} onClick={()=>action('skip')}>Move on</button>}
         <button className={gold+' ml-auto'} disabled={busy||choice===null} onClick={()=>action('answer')}>{busy?'Saving…':q.retry?'Try again':q.tier===0?'Save preference':'Confirm answer'}</button>
        </div>
      </motion.section>}
      {summary.complete&&<section className="rounded-2xl border border-[#b38e48] bg-[#253c3e] p-6 text-center"><div className="text-6xl">🏆</div><h2 className="text-3xl font-bold mt-2">Prarambh Pioneer</h2><p className="mt-2">All 40 challenges completed this week! 100 LMS XP earned once. Your result has been saved. Come back next week for another assessment.</p><Link className={gold+' inline-block mt-4'} to="/student/parambh">Continue PRARAMBH</Link></section>}
      {progress&&<section className="rounded-2xl border border-[#435775] bg-[#16263d] p-5 sm:p-7">
        <h2 className="text-xl font-bold">Weekly improvement</h2><p className="text-sm text-slate-300 mt-1">{progress.completedWeeks} completed week{progress.completedWeeks===1?'':'s'} · First-attempt accuracy</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
          <div className="bg-[#22344e] rounded-xl p-3"><p className="text-xs text-slate-300">Latest</p><b className="text-2xl">{progress.latest.percent}%</b></div>
          <div className="bg-[#22344e] rounded-xl p-3"><p className="text-xs text-slate-300">Since last attempt</p><b className="text-2xl">{progress.changeFromPrevious===null?'—':(progress.changeFromPrevious>0?'+':'')+progress.changeFromPrevious+' pp'}</b></div>
          <div className="bg-[#22344e] rounded-xl p-3"><p className="text-xs text-slate-300">Since baseline</p><b className="text-2xl">{progress.changeFromBaseline>0?'+':''}{progress.changeFromBaseline} pp</b></div>
        </div>
        <div className="mt-5 space-y-3">{progress.skills.map(r=><div key={r.id} className="flex flex-wrap items-center justify-between gap-2"><span>{r.skill}</span><span className="font-semibold">{r.percent}% · {r.changeFromPrevious===null?'First result':(r.changeFromPrevious>0?'+':'')+r.changeFromPrevious+' pp vs prior'}</span></div>)}</div>
        <div className="overflow-x-auto mt-5"><table className="w-full text-sm text-left"><thead><tr><th className="py-2">Week beginning</th><th>First-attempt accuracy</th></tr></thead><tbody>{state.history.map(h=><tr key={h.weekStart} className="border-t border-[#435775]"><td className="py-3">{h.weekStart}</td><td><div className="flex items-center gap-2"><div className="w-24 sm:w-40 h-2 rounded bg-[#34465e] overflow-hidden"><div className="h-full bg-[#74c9b3]" style={{width:h.percent+'%'}}/></div><span>{h.correct}/{h.total} · {h.percent}%</span></div></td></tr>)}</tbody></table></div>
        <p className="text-xs text-slate-300 mt-3">pp = percentage points. Weekly forms use the same skill and difficulty blueprint. Scores can vary with question difficulty, practice and familiarity; results are practice indicators, not a validated measure of intelligence.</p>
      </section>}
      {state.count>0&&<section className="p-5 sm:p-7 rounded-2xl bg-[#16263d] border border-[#435775]"><h2 className="text-xl font-bold">Your discovery profile</h2><p className="text-slate-300 text-sm mt-2">First-attempt accuracy in the questions completed, not a measure of intelligence. Game skill XP is separate from LMS completion XP.</p>
       <div className="space-y-4 mt-4">{summary.scores.map(r=><div key={r.id}><div className="flex justify-between text-sm"><span>{r.skill}</span><b>{r.answered?r.correct+'/'+r.answered:'Not started'}</b></div><div className="h-2 bg-[#33445b] rounded-full overflow-hidden mt-1"><div style={{width:(r.percent||0)+'%'}} className="h-full bg-[#74c9b3]"/></div><p className="text-xs text-slate-300 mt-1">{r.answered}/{r.total} completed · {r.hints} hints · {r.retries} retries</p></div>)}</div>
       <div className="flex flex-wrap gap-2 mt-5">{summary.badges.map(b=><span key={b} className="rounded-lg border border-[#92784c] px-3 py-2 bg-[#3a3433] text-[#f7d88d] text-sm">🏅 {b}</span>)}</div>
       {summary.preferences.length>0&&<div className="mt-5 space-y-2"><h3 className="font-bold">Learning preferences (unscored)</h3>{summary.preferences.map(p=><div key={p.question} className="text-sm"><p className="text-slate-300">{p.question}</p><p>{p.response}</p></div>)}</div>}
      </section>}
    </>}
 </div></main>;
}

