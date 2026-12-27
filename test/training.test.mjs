import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState,planFor,required,daysBetween,addDays,updateLog,getLog,stats,validState} from '../lib/training.mjs';

test('21 days contain 15 required sessions with alternating strength plans',()=>{
  assert.equal(Array.from({length:21},(_,i)=>i).filter(required).length,15);
  assert.equal(planFor(0).title,'Strength A');
  assert.equal(planFor(7).title,'Strength B');
  assert.equal(planFor(14).title,'Strength A');
});
test('schedule spans year boundaries',()=>{
  assert.equal(initialState('2026-12-27').start,'2026-12-28');
  assert.equal(addDays('2026-12-28',7),'2027-01-04');
  assert.equal(daysBetween('2026-12-28','2027-01-04'),7);
});
test('logs and completion count are immutable and date-based',()=>{
  const state=initialState('2026-12-28');
  const next=updateLog(state,0,{done:true,minutes:40,pain:2,weights:{1:'12.5'}});
  assert.equal(getLog(next,0).weights[1],'12.5');
  assert.equal(getLog(state,0).done,false);
  assert.deepEqual(stats(next),{complete:1,mins:40,pains:[2]});
  assert.equal(validState(next),true);
});
test('optional sessions do not increase required session counter',()=>{
  const state=updateLog(initialState('2026-12-28'),3,{done:true,minutes:30});
  assert.deepEqual(stats(state),{complete:0,mins:30,pains:[]});
});
test('invalid backups are rejected',()=>{
  assert.equal(validState({start:'2026-02-30',logs:{}}),false);
  assert.equal(validState({start:'2026-12-28',logs:[]}),false);
});
