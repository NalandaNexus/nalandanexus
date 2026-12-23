import test from 'node:test';
import assert from 'node:assert/strict';
import { weekStart,nextWeek,attemptWeek,weeklyHistory,profileSummary } from '../src/services/awakening/weekly.mjs';
import { nextQuestion } from '../src/services/awakening/engine.mjs';
import { transition } from '../src/services/awakening/state.mjs';
function complete(week,wrong=0){
 let state={weekStart:week,revision:0,records:[],pending:{attempts:[],hintUsed:false}};
 let q;
 while((q=nextQuestion(state))){
   const act=(type,choice)=>{state=transition(state,{type,choice,revision:state.revision,questionId:q.id});};
   if(q.answer!==null&&wrong>0){wrong--;act('answer',(q.answer+1)%q.options.length);act('skip');}
   else act('answer',q.answer??4);
 }
 return {...state,completedAt:new Date(week+'T12:00:00Z')};
}
test('weekly boundary exactly matches Monday UTC leaderboard including year rollover',()=>{
 assert.equal(weekStart('2026-12-27T23:59:59Z'),'2026-12-21');
 assert.equal(weekStart('2026-12-28T00:00:00Z'),'2026-12-28');
 assert.equal(nextWeek('2026-12-28'),'2027-01-04T00:00:00.000Z');
});
test('legacy baseline remains valid without a week field',()=>{
 assert.equal(attemptWeek({createdAt:'2026-12-20T10:00:00Z',completedAt:'2026-12-21T10:00:00Z'}),'2026-12-21');
});
test('history shows chronological completed weeks, excludes partial weeks and unscored preferences',()=>{
 const one=complete('2026-12-14',18),two=complete('2026-12-21',9);
 const history=weeklyHistory([two,{weekStart:'2026-12-28',completedAt:null,records:[]},one]);
 assert.deepEqual(history.map(r=>r.percent),[50,75]);assert.equal(history[0].total,36);
 assert.ok(!('preferences' in history[0]));
 const p=profileSummary(history);assert.equal(p.completedWeeks,2);assert.equal(p.changeFromBaseline,25);assert.equal(p.changeFromPrevious,25);assert.equal(p.skills.length,5);
});
test('first attempt has baseline and no previous, declining accuracy is retained',()=>{
 const one=complete('2026-12-14'),two=complete('2026-12-21',18);
 assert.equal(profileSummary(weeklyHistory([one])).changeFromPrevious,null);
 assert.equal(profileSummary(weeklyHistory([one,two])).changeFromPrevious,-50);
});
