import test from 'node:test';
import assert from 'node:assert/strict';
import {bank,formForWeek,formInfo,questionById,realms} from '../src/services/awakening/bank.mjs';
import {weeklyForms,SEASON_START,SEASON_WEEKS} from '../src/services/awakening/season.mjs';
import {nextQuestion,summarize} from '../src/services/awakening/engine.mjs';
import {publicState,transition} from '../src/services/awakening/state.mjs';
import {weeklyHistory,profileSummary} from '../src/services/awakening/weekly.mjs';
const week=i=>new Date(Date.parse(SEASON_START)+i*604800000).toISOString().slice(0,10);
const empty=weekStart=>({weekStart,revision:0,records:[],pending:{attempts:[],hintUsed:false}});
const step=(s,type,choice)=>transition(s,{revision:s.revision,questionId:nextQuestion(s).id,type,choice});
test('all twelve weekly forms have 40 distinct challenges and unchanged realm and tier distribution',()=>{
 assert.equal(weeklyForms.length,12);
 const ids=new Set(bank.map(q=>q.id)),content=new Set(bank.map(q=>JSON.stringify([q.prompt,[...q.options].sort()])));
 for(let i=0;i<SEASON_WEEKS;i++){
  const form=formForWeek(week(i));assert.equal(form,weeklyForms[i]);assert.equal(form.length,40);
  for(const realm of realms){
   const items=form.filter(q=>q.domain===realm.id),old=bank.filter(q=>q.domain===realm.id);
   assert.equal(items.length,realm.count);
   assert.deepEqual(items.map(q=>q.tier).sort(),old.map(q=>q.tier).sort());
  }
  for(const q of form){
   assert.ok(!ids.has(q.id));ids.add(q.id);const sig=JSON.stringify([q.prompt,[...q.options].sort()]);assert.ok(!content.has(sig),q.prompt);content.add(sig);
   assert.equal(questionById(q.id),q);assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.prompt.length>10);
   if(q.tier===0){assert.equal(q.answer,null);assert.equal(q.options.at(-1),'Prefer not to say');}
   else{assert.equal(q.options.length,4);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert.ok(q.hint&&q.explanation);}
  }
 }
 assert.equal(ids.size,520);assert.equal(content.size,520);
});
test('legacy and current week keep original questions, scheduled boundary and cycle are stable',()=>{
 assert.equal(formForWeek(undefined),bank);assert.equal(formForWeek('2026-12-21'),bank);
 assert.equal(formInfo(week(0)).form,1);assert.equal(formInfo(week(11)).form,12);
 assert.deepEqual(formInfo(week(12)),{season:1,form:1,cycle:2});assert.equal(formForWeek(week(12)),weeklyForms[0]);
});
test('complete each form with full accuracy, unscored reflections and private keys',()=>{
 const attempts=[];
 for(let i=0;i<12;i++){
  let s=empty(week(i));
  while(nextQuestion(s)){
   const q=nextQuestion(s);const pub=publicState(s);
   assert.ok(!('answer' in pub.question));assert.equal(pub.form.form,i+1);
   s=step(s,'answer',q.answer??4);
  }
  assert.equal(s.records.length,40);assert.ok(s.completedAt);assert.equal(summarize(s).xp,460);
  assert.equal(summarize(s).preferences.length,4);attempts.push(s);
 }
 const history=weeklyHistory(attempts);assert.equal(history.length,12);assert.equal(profileSummary(history).changeFromBaseline,0);
 assert.equal(history.at(-1).percent,100);
});
test('resume a hint and retry deterministically; reject question ID from another form',()=>{
 let s=empty(week(5));const q=nextQuestion(s);
 s=step(s,'hint');s=step(s,'answer',(q.answer+1)%4);
 const restored=JSON.parse(JSON.stringify(s));
 assert.equal(nextQuestion(restored).id,q.id);assert.equal(publicState(restored).question.retry,true);
 assert.throws(()=>transition(restored,{revision:restored.revision,questionId:weeklyForms[6][0].id,type:'answer',choice:q.answer}));
 s=step(restored,'answer',q.answer);assert.equal(s.records[0].firstCorrect,false);
 assert.equal(summarize(s).skillXP,5);
});
