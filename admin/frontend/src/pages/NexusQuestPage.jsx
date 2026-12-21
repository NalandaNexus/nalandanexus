import React, { useEffect, useState } from 'react';
import adminApi from '../services/adminApi';

const alphabet = {
  title: 'Alphabet Adventure', badge: 'Alphabet Master', xp: 100, passingScore: 80, status: 'draft',
  questions: [
    { prompt: 'Which letter comes after A?', options: ['C', 'B', 'D'], correctIndex: 1 },
    { prompt: 'Which letter begins the word Apple?', options: ['A', 'E', 'I'], correctIndex: 0 },
    { prompt: 'Which letter comes before Z?', options: ['X', 'W', 'Y'], correctIndex: 2 },
    { prompt: 'Choose a vowel.', options: ['T', 'O', 'K'], correctIndex: 1 },
    { prompt: 'Complete the sequence: M, N, __.', options: ['O', 'P', 'L'], correctIndex: 0 },
  ],
};
const field = 'w-full rounded-lg border border-[#DFDACB] bg-white p-3 text-sm text-[#22355E]';
const btn = 'rounded-lg bg-[#22355E] text-white font-semibold px-4 py-3 disabled:opacity-50';
const blank = () => ({ prompt: '', options: ['', '', ''], correctIndex: 0 });
export default function NexusQuestPage() {
  const [courses, setCourses] = useState([]), [slug, setSlug] = useState('');
  const [modules, setModules] = useState([]), [moduleId, setModuleId] = useState('');
  const [form, setForm] = useState(null), [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  useEffect(() => { let active = true; adminApi.getLessonVideoCourses().then(list => {
    if (active) { setCourses(list); setSlug(list[0]?.slug || ''); }
  }).catch(e => active && setError(e.message)); return () => { active = false; }; }, []);
  useEffect(() => {
    let active = true; setModules([]); setModuleId(''); setForm(null); setNotice('');
    if (slug) adminApi.getNexusQuests(slug).then(data => {
      if (active) { setModules(data.modules); setModuleId(data.modules[0]?.moduleId || ''); }
    }).catch(e => active && setError(e.message));
    return () => { active = false; };
  }, [slug]);
  useEffect(() => {
    const mod = modules.find(m => m.moduleId === moduleId);
    setForm(mod ? mod.quest || { ...alphabet, questions: [blank()] } : null);
    setRevision(mod?.quest?.revision || 0);
  }, [moduleId, modules]);
  const patch = fields => setForm(f => ({ ...f, ...fields }));
  function updateQuestion(i, fields) { patch({ questions: form.questions.map((q, j) => i === j ? { ...q, ...fields } : q) }); }
  async function save(status) {
    if (status === 'published' && !window.confirm('Publish this required quest? Students without a pass will be locked out of later modules. Test on a staging course first.')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const saved = await adminApi.saveNexusQuest(slug, moduleId, { ...form, expectedRevision: revision, status });
      setModules(old => old.map(m => m.moduleId === moduleId ? { ...m, quest: saved } : m));
      setNotice('Quest saved: ' + saved.status);
    } catch (e) { setError(e.message || 'Save failed'); } finally { setBusy(false); }
  }
  const selected = modules.find(m => m.moduleId === moduleId);
  return <div className="space-y-5 max-w-5xl mx-auto text-[#22355E]">
    <header className="rounded-2xl bg-[#22355E] text-white p-6"><p className="text-xs tracking-widest text-[#E2C477]">NALANDA NEXUS</p><h1 className="text-2xl font-bold">Nexus Quest Manager</h1><p className="text-sm mt-2">Create module challenges, award badges and XP, and require a pass before the next module.</p></header>
    {error && <p role="alert" className="p-3 bg-red-100 text-red-900 rounded-lg">{error}</p>}
    {notice && <p role="status" className="p-3 bg-green-100 text-green-900 rounded-lg">{notice}</p>}
    <div className="grid sm:grid-cols-2 gap-4"><label>Course<select className={field} value={slug} disabled={busy} onChange={e => setSlug(e.target.value)}>{courses.map(c => <option key={c.slug} value={c.slug}>{c.title || c.slug}</option>)}</select></label>
    <label>Module<select className={field} disabled={busy} value={moduleId} onChange={e => setModuleId(e.target.value)}>{modules.map(m => <option key={m.moduleId} value={m.moduleId}>{m.title} · {m.quest?.status || 'no quest'}</option>)}</select></label></div>
    {form && <fieldset disabled={busy} className="space-y-4 rounded-2xl border border-[#DFDACB] bg-[#FAF9F4] p-4 sm:p-6">
      <div className="flex flex-wrap gap-2 justify-between items-center"><h2 className="font-bold text-lg">{selected?.title}</h2><button className={btn} onClick={() => setForm({ ...alphabet })}>Load Alphabet Adventure</button></div>
      <p className="text-sm">Current status: {selected?.quest?.status || 'Not created'} · {selected?.lessonCount} published lessons. Existing passes survive edits and archives.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <label>Quest title<input className={field} value={form.title} onChange={e => patch({ title:e.target.value })}/></label>
        <label>Badge name<input className={field} value={form.badge} onChange={e => patch({ badge:e.target.value })}/></label>
        <label>XP reward<input type="number" min="0" max="1000" className={field} value={form.xp} onChange={e => patch({ xp:Number(e.target.value) })}/></label>
        <label>Passing score (%)<input type="number" min="1" max="100" className={field} value={form.passingScore} onChange={e => patch({ passingScore:Number(e.target.value) })}/></label>
      </div>
      {form.questions.map((q,i) => <div key={i} className="rounded-xl border border-[#DFDACB] p-4 space-y-2">
        <div className="flex justify-between gap-2"><h3 className="font-bold">Challenge {i+1}</h3><button disabled={form.questions.length===1} className="text-red-700 disabled:opacity-50" onClick={() => patch({ questions:form.questions.filter((_,j)=>j!==i) })}>Remove</button></div>
        <label>Question<input className={field} value={q.prompt} onChange={e=>updateQuestion(i,{prompt:e.target.value})}/></label>
        {q.options.map((option,j)=><div key={j} className="flex items-center gap-2">
          <input type="radio" aria-label={'Choice '+(j+1)+' is correct'} name={'correct-'+i} checked={q.correctIndex===j} onChange={()=>updateQuestion(i,{correctIndex:j})}/>
          <input className={field} aria-label={'Choice '+(j+1)} value={option} onChange={e=>updateQuestion(i,{options:q.options.map((o,k)=>k===j?e.target.value:o)})}/>
          {q.options.length>2 && <button className="text-red-700" aria-label="Remove choice" onClick={()=>updateQuestion(i,{options:q.options.filter((_,k)=>k!==j),correctIndex:q.correctIndex===j?0:q.correctIndex>j?q.correctIndex-1:q.correctIndex})}>×</button>}
        </div>)}
        <p className="text-xs">Select the radio button beside the correct answer.</p>
        {q.options.length<4 && <button className="text-sm underline" onClick={()=>updateQuestion(i,{options:[...q.options,'']})}>Add choice</button>}
      </div>)}
      <button disabled={form.questions.length>=20} className={btn} onClick={()=>patch({questions:[...form.questions,blank()]})}>+ Add challenge</button>
      <label className="block text-sm">Import daily quest JSON<input type="file" accept=".json,application/json" className="block mt-1" onChange={async e=>{try { const f=e.target.files[0]; if(!f)return; const q=JSON.parse(await f.text()); if(!Array.isArray(q.questions)||!q.questions.every(x=>Array.isArray(x.options)))throw Error('Expected questions with options'); setForm({title:String(q.title||''),badge:String(q.badge||''),xp:Number(q.xp),passingScore:Number(q.passingScore??q.pass),questions:q.questions.map(x=>({prompt:String(x.prompt??x.q??''),options:x.options.map(String),correctIndex:Number(x.correctIndex??x.answer)})),status:'draft'});setError(''); }catch(err){setError(err.message);} e.target.value=''; }}/></label>
      <div className="flex flex-wrap gap-2 border-t pt-4"><button className={btn} onClick={()=>save('draft')}>Save draft (unpublish)</button><button className="rounded-lg bg-[#AB5236] text-white px-4 py-3 font-bold" onClick={()=>save('published')}>Publish required quest</button><button className="rounded-lg border px-4 py-3" onClick={()=>save('archived')}>Archive</button></div>
    </fieldset>}
  </div>;
}
