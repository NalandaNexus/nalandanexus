import { formForWeek, formInfo, realms } from './bank.mjs';
import { nextQuestion, summarize, record } from './engine.mjs';

export function publicState(state) {
  const q = nextQuestion(state);
  const pending = state.pending || {};
  const summary = summarize(state);
  return {
    form: formInfo(state.weekStart), revision: state.revision, count: state.records.length,
    realms: realms.map(r => ({...r, done: state.records.filter(x => x.domain === r.id).length})),
    summary, completedAt: state.completedAt || null,
    question: q ? {id:q.id, domain:q.domain, tier:q.tier, prompt:q.prompt, options:q.options,
      hint: pending.hintUsed ? q.hint : null, retry: pending.attempts?.length === 1, previousChoice: pending.attempts?.[0] ?? null} : null,
    feedback: state.feedback || null,
  };
}

// Only the server has the answer key. Revision and question ID bind every action
// to exactly one state, including concurrent tabs and network retries.
export function transition(state, action) {
  if (!action || action.revision !== state.revision) throw new Error('Quest changed. Refresh to resume.');
  const q = nextQuestion(state);
  if (!q || action.questionId !== q.id) throw new Error('Question changed. Refresh to resume.');
  const pending = {attempts: [...(state.pending?.attempts || [])], hintUsed: Boolean(state.pending?.hintUsed)};
  let next = {...state, revision:state.revision+1, pending, feedback:null};
  if (action.type === 'hint') {
    if (q.answer === null || pending.hintUsed) throw new Error('Hint unavailable.');
    pending.hintUsed = true;
    return next;
  }
  if (action.type === 'answer') {
    if (!Number.isInteger(action.choice) || action.choice < 0 || action.choice >= q.options.length) throw new Error('Choose a valid answer.');
    if (pending.attempts.length > 1 || (q.answer === null && pending.attempts.length)) throw new Error('Already answered.');
    pending.attempts.push(action.choice);
    if (q.answer !== null && action.choice !== q.answer && pending.attempts.length === 1) {
      next.feedback = {kind:'retry',text:'Not quite. Try again or move on.'};
      return next;
    }
  } else if (action.type === 'skip') {
    if (q.answer === null || pending.attempts.length !== 1 || pending.attempts[0] === q.answer) throw new Error('Try the question first.');
  } else throw new Error('Unknown action.');
  // The optional preferences can be declined; store only a choice index.
  next = record(next,q,{...pending,openedAt:Date.now()});
  delete next.current;
  next.pending = {attempts:[],hintUsed:false};
  next.feedback = {kind:q.answer===null?'reflection':pending.attempts.at(-1)===q.answer?'correct':'incorrect',
    text:q.answer===null?'Preference recorded.':q.explanation,
    answer:q.answer===null?null:q.options[q.answer]};
  if (next.records.length===formForWeek(state.weekStart).length) next.completedAt = new Date();
  return next;
}

