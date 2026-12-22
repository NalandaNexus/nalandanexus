import test from 'node:test';
import assert from 'node:assert/strict';
import { bank } from '../src/services/awakening/bank.mjs';
import { nextQuestion, summarize } from '../src/services/awakening/engine.mjs';
import { publicState, transition } from '../src/services/awakening/state.mjs';
const empty=()=>({revision:0,records:[],pending:{attempts:[],hintUsed:false},completedAt:null});
const act=(s,type,choice)=>transition(s,{revision:s.revision,questionId:nextQuestion(s).id,type,choice});
test('all 40 questions, answer keys hidden, reflection unscored',()=>{
 let s=empty();const seen=new Set();
 while(nextQuestion(s)){const q=nextQuestion(s);assert.equal(publicState(s).question.answer,undefined);seen.add(q.id);s=act(s,'answer',q.answer??0);}
 assert.equal(seen.size,40);assert.equal(summarize(s).xp,460);assert.ok(s.completedAt);assert.equal(summarize(s).preferences.length,4);
});
test('first incorrect gives retry, hint retained, second correct is 5 XP',()=>{
 let s=empty();const q=nextQuestion(s);s=act(s,'hint');s=act(s,'answer',(q.answer+1)%4);assert.equal(s.records.length,0);assert.equal(publicState(s).question.retry,true);s=act(s,'answer',q.answer);assert.equal(summarize(s).skillXP,5);assert.equal(s.records[0].hintUsed,true);assert.equal(s.records[0].firstCorrect,false);
});
test('incorrect twice and skipped questions can still finish',()=>{
 let s=empty();while(nextQuestion(s)){const q=nextQuestion(s);if(q.answer===null){s=act(s,'answer',4);continue;}s=act(s,'answer',(q.answer+1)%q.options.length);s=act(s,'skip');}
 assert.equal(s.records.length,40);assert.equal(summarize(s).xp,100);
});
test('reject stale action and invalid choice',()=>{let s=empty();const q=nextQuestion(s);assert.throws(()=>act(s,'answer',99));s=act(s,'answer',q.answer);assert.throws(()=>transition(s,{revision:0,questionId:q.id,type:'answer',choice:0}));});
test('adaptive next tier',()=>{const s=empty(),q=nextQuestion(s);assert.equal(nextQuestion(act(s,'answer',q.answer)).tier,2);let wrong=act(s,'answer',(q.answer+1)%4);wrong=act(wrong,'skip');assert.equal(nextQuestion(wrong).tier,1);assert.equal(bank.length,40);});
