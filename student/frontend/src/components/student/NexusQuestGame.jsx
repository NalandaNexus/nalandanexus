import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';

export default function NexusQuestGame({ slug, moduleId, completedCount, onPassed }) {
  const [quest,setQuest]=useState(null), [error,setError]=useState(''), [busy,setBusy]=useState(false);
  const [position,setPosition]=useState(0), [answers,setAnswers]=useState([]), [result,setResult]=useState(null), [watched,setWatched]=useState(false);
  const path='/student/courses/'+encodeURIComponent(slug)+'/modules/'+encodeURIComponent(moduleId)+'/quest';
  useEffect(()=>{
    let active=true; setError('');
    apiClient.get(path).then(r=>{if(active){setQuest(r.data);setResult(r.data.result);setAnswers([]);setPosition(0);}}).catch(e=>active&&setError(e.message));
    return ()=>{active=false;};
  },[path,completedCount]);
  const n=quest?.questions.length||0;
  const question=quest?.questions[position-1];
  const canPlay=quest?.ready && (!quest.needsVideoAcknowledgment||watched);
  const move=delta=>setPosition(p=>Math.max(0,Math.min(n,p+delta)));
  async function submit(){
    setBusy(true);setError('');
    try { const r=await apiClient.post(path,{revision:quest.revision,answers,watched}); setResult(r.data);if(r.data.passed)onPassed?.(); }
    catch(e){setError(e.message||'Could not submit');}finally{setBusy(false);}
  }
  if(!quest&&!error)return <p className="text-sm">Loading Nexus Quest…</p>;
  return <section className="rounded-2xl overflow-hidden bg-[#182d48] text-white border border-[#C99A2E] p-4 sm:p-6 space-y-4" aria-label="Nexus quest">
    <p className="text-xs font-bold tracking-widest text-[#E8BE66]">NALANDA NEXUS · QUEST</p>
    <h2 className="text-xl font-bold">{quest?.title||'Module quest'}</h2>
    {error&&<p role="alert" className="rounded-lg bg-red-900 p-3">{error}</p>}
    {quest && <p className="text-sm text-[#E8BE66]">🏅 {quest.badge} · {quest.xp} XP · Pass {quest.passingScore}%</p>}
    {result?.passed ? <div className="rounded-xl bg-[#244d43] p-5" role="status"><h3 className="text-lg font-bold">🏆 Quest cleared!</h3><p>{result.score}% · {result.badge} · +{result.xp} XP earned</p><p className="text-sm mt-2">Quest requirement cleared. Any other module requirements still apply.</p></div>
    : quest && !quest.ready ? <p>Complete the published lessons in this module to unlock the adventure.</p>
    : quest && <>{quest.needsVideoAcknowledgment && <label className="flex items-center gap-2"><input type="checkbox" checked={watched} onChange={e=>setWatched(e.target.checked)}/> I have watched the module video.</label>}
      <div className="rounded-xl p-3 bg-[#263f53] border border-[#55756d]" tabIndex={0} onKeyDown={e=>{if(canPlay&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}}>
        <p className="text-xs mb-3 text-[#d9e8da]">Travel the shrine trail. Use arrows or tap an adjacent shrine.</p>
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
          {Array.from({length:n+1},(_,i)=><button type="button" key={i} disabled={!canPlay||busy||Math.abs(i-position)>1} onClick={()=>setPosition(i)} aria-label={i===0?'Base camp':'Shrine '+i} aria-current={position===i?'step':undefined}
            className={'min-h-[52px] rounded-lg border text-center text-lg '+(position===i?'bg-[#C99A2E] text-[#182d48] border-white':'bg-[#345763] border-[#55756d]')}>{position===i?'🧙':i===0?'🏕️':answers[i-1]!==undefined?'✅':'🔮'}<span className="block text-[10px]">{i===0?'Camp':i}</span></button>)}
        </div>
        <div className="flex gap-2 mt-3"><button disabled={!canPlay||busy||position===0} onClick={()=>move(-1)} className="min-h-[44px] flex-1 rounded bg-[#345763] disabled:opacity-40">← Back</button><button disabled={!canPlay||busy||position===n} onClick={()=>move(1)} className="min-h-[44px] flex-1 rounded bg-[#345763] disabled:opacity-40">Move →</button></div>
      </div>
      {canPlay && question && <div className="space-y-2"><h3 className="font-bold">{question.prompt}</h3>{question.options.map((option,j)=><button key={j} type="button" disabled={busy} aria-pressed={answers[position-1]===j} onClick={()=>setAnswers(a=>{const next=[...a];next[position-1]=j;return next;})} className={'block w-full rounded-lg text-left p-3 min-h-[44px] border '+(answers[position-1]===j?'bg-[#C99A2E] text-[#182d48]':'bg-[#345763] border-[#55756d]')}>{option}</button>)}</div>}
      <p className="text-sm">{answers.filter(a=>Number.isInteger(a)).length}/{n} shrines answered</p>
      {result&&!result.passed&&<div role="status" className="p-3 bg-[#75452e] rounded">Score: {result.score}%. Try again! <button className="underline ml-2" onClick={()=>{setAnswers([]);setPosition(0);setResult(null);}}>Retry</button></div>}
      <button disabled={!canPlay||busy||answers.filter(a=>Number.isInteger(a)).length!==n||n===0} onClick={submit} className="w-full font-bold rounded-lg bg-[#E8BE66] text-[#182d48] p-3 disabled:opacity-40">{busy?'Checking…':'Submit adventure'}</button>
    </>}
  </section>;
}
