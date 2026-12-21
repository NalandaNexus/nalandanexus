import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeQuest, gradeQuest, studentQuest, prerequisitesDone, questBarriers } from '../src/services/questRules.js';
const input = { title:'Alphabet Adventure', badge:'Alphabet Master', xp:100, passingScore:80, status:'published',
  questions:Array.from({length:5},(_,i)=>({prompt:'Letter '+i,options:['A','B'],correctIndex:1})) };
test('pass at 80%, fail below it, allow retries',()=>{
  const q=normalizeQuest(input);
  assert.deepEqual(gradeQuest(q,[1,1,1,1,0]),{correct:4,total:5,score:80,passed:true});
  assert.equal(gradeQuest(q,[1,1,1,0,0]).passed,false);
  assert.equal(gradeQuest(q,[1,1,1,1,1]).passed,true);
});
test('reject malformed authoring, spoofed or incomplete answers',()=>{
  for(const patch of [{xp:10000},{passingScore:0},{status:'anything'},{questions:[]},{questions:[{prompt:'q',options:['A','A'],correctIndex:1}]}]) {
    assert.throws(()=>normalizeQuest({...input,...patch}),TypeError);
  }
  for(const answers of [[1,1],[1,1,1,1,99],[1,1,1,1,'1'],Array(5)]) assert.throws(()=>gradeQuest(input,answers),TypeError);
});
test('student payload never includes answer key',()=>{
  const dto=studentQuest({...input,_id:'q1',revision:1});
  assert.equal(dto.xp,100);
  assert.equal('correctIndex' in dto.questions[0],false);
  assert.equal('status' in dto,false);
});
test('published lessons required; module-only video needs acknowledgment at submit',()=>{
  const mod={lessons:[{lessonId:'l1'},{lessonId:'l2',isPublished:false}]};
  assert.equal(prerequisitesDone(mod,new Set()),false);
  assert.equal(prerequisitesDone(mod,new Set(['l1'])),true);
  assert.equal(prerequisitesDone({lessons:[],video:{isPublished:false}},new Set()),false);
  assert.equal(prerequisitesDone({lessons:[],video:{isPublished:true}},new Set()),true);
});
test('quest lock persists across later modules until passed; unrelated courses unchanged',()=>{
  const mods=['a','b','c','d'].map(moduleId=>({moduleId}));
  const q=[{_id:'a-q',moduleId:'a'},{_id:'c-q',moduleId:'c'}];
  const before=questBarriers(mods,q,[]);
  assert.equal(before.get('a'),null); assert.equal(before.get('b')._id,'a-q'); assert.equal(before.get('d')._id,'a-q');
  const after=questBarriers(mods,q,[{questId:'a-q'}]);
  assert.equal(after.get('b'),null); assert.equal(after.get('d')._id,'c-q');
  assert.equal(questBarriers(mods,[],[]).get('d'),null);
});
