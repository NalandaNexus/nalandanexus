import test from 'node:test';
import assert from 'node:assert/strict';
import { rankEnrolled } from '../src/services/leaderboardRanking.js';
test('all active enrolled students, including zero-point students, and excludes non-enrolled XP',()=>{
 const out=rankEnrolled([{userId:'b'},{userId:'a'},{userId:'c'}],[{_id:'b',points:12},{_id:'revoked',points:999}],{requestingUserId:'c'});
 assert.deepEqual(out.entries.map(e=>[e.userId,e.points,e.rank]),[['b',12,1],['a',0,2],['c',0,3]]);
 assert.equal(out.currentUserEntry.rank,3);assert.equal(out.total,3);
});
test('uncapped leaderboard and stable ranks across pages for 10,000 enrollments',()=>{
 const en=Array.from({length:10000},(_,i)=>({userId:String(i).padStart(5,'0')}));
 const out=rankEnrolled(en,[],{offset:9980,limit:20,requestingUserId:'09999'});
 assert.equal(out.total,10000);assert.equal(out.entries[0].rank,9981);assert.equal(out.currentUserEntry.rank,10000);
 assert.equal(out.entries.at(-1).userId,'09999');
});
test('ties are deterministic and a weekly award changes the rank',()=>{
 const en=[{userId:'c'},{userId:'b'},{userId:'a'}];
 const one=rankEnrolled(en,[{_id:'b',points:50},{_id:'c',points:50}]);
 assert.equal(one.entries[0].userId,'b');
 const two=rankEnrolled(en,[{_id:'b',points:50},{_id:'c',points:150}]);
 assert.equal(two.entries[0].userId,'c');
});
