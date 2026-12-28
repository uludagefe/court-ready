import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState,weeklyTemplate,currentWeek,daysBetween,addDays,updateLog,getLog,stats,validState,migrateState,history} from '../lib/training.mjs';

test('weekly template has five required and one optional session, independent of dates',()=>{
 const slots=weeklyTemplate(0);
 assert.equal(slots.filter(s=>s.required).length,5);
 assert.equal(slots.filter(s=>s.id.startsWith('strength')).length,3);
 assert.equal(slots.filter(s=>s.id.startsWith('swim')).length,2);
 assert.equal(weeklyTemplate(1)[0].plan.title,'Strength B');
 assert.equal(weeklyTemplate(8)[0].plan.title,'Strength A');
});
test('week index spans year boundaries',()=>{
 assert.equal(initialState('2026-12-27').start,'2026-12-27');
 assert.equal(addDays('2026-12-28',7),'2027-01-04');
 assert.equal(daysBetween('2026-12-28','2027-01-04'),7);
 assert.equal(currentWeek('2026-12-28','2027-01-04'),1);
});
test('weekly sessions can be completed in any order and keep logs independent',()=>{
 const state=initialState('2026-12-28');
 let next=updateLog(state,0,'swim-2',{done:true,minutes:30,pain:2});
 next=updateLog(next,0,'strength-2',{done:true,minutes:40,weights:{1:'12.5'}});
 assert.equal(getLog(next,0,'strength-2').weights[1],'12.5');
 assert.equal(getLog(next,1,'strength-2').done,false);
 assert.equal(getLog(state,0,'swim-2').done,false);
 assert.deepEqual(stats(next,0),{complete:2,mins:70,pains:[2]});
 assert.equal(validState(next),true);
 assert.equal(history(next).length,2);
});
test('optional walks do not increase the five-session weekly goal',()=>{
 const state=updateLog(initialState('2026-12-28'),0,'walk',{done:true,minutes:30});
 assert.deepEqual(stats(state,0),{complete:0,mins:30,pains:[]});
});
test('old date-based records migrate to weekly session IDs',()=>{
 const legacy={start:'2026-12-28',logs:{'2026-12-29':{done:true,minutes:20},'2027-01-04':{done:true,minutes:40,pain:3}}};
 const state=migrateState(legacy,'2026-12-28');
 assert.equal(getLog(state,0,'swim-1').done,true);
 assert.equal(getLog(state,1,'strength-1').done,true);
 assert.deepEqual(state.legacyLogs,legacy.logs);
 assert.equal(stats(state,0).complete,1);
 assert.equal(stats(state,1).complete,1);
});
test('invalid backups are rejected',()=>{
 assert.equal(validState({version:2,start:'2026-02-30',weeks:{}}),false);
 assert.equal(validState({version:2,start:'2026-12-28',weeks:[]}),false);
});

test('posture sessions have a separate weekly goal and preserve training records',async()=>{
 const {postureTemplate,postureCompleted,POSTURE_GOAL}=await import('../lib/training.mjs');
 const initial=updateLog(initialState('2026-12-28'),0,'strength-1',{done:true,minutes:40});
 assert.equal(postureTemplate().length,POSTURE_GOAL);
 const state=updateLog(initial,0,'posture-3',{done:true,minutes:10,checked:{0:true}});
 assert.equal(postureCompleted(state,0),1);
 assert.equal(postureCompleted(state,1),0);
 assert.equal(postureCompleted(initial,0),0);
 assert.equal(stats(state,0).complete,1);
 assert.equal(stats(state,0).mins,50);
 assert.equal(history(state).length,2);
 assert.equal(validState(state),true);
 assert.equal(migrateState(state,'2026-12-28'),state);
});

test('strength plans need no lat machine, box or bird dog and replacement IDs are distinct',async()=>{
 const {plans}=await import('../lib/training.mjs');
 for(const plan of [plans.A,plans.B])assert.equal(plan.items.some(e=>/Lat Pulldown|Box Squat|Bird Dog|Step-up/.test(e[0])),false);
 assert.equal(plans.A.items.length,4);
 assert.equal(plans.A.items[1][4],'supported-row');
 assert.equal(plans.A.items[2][4],'chair-squat');
 assert.equal(plans.B.items[0][4],'chair-squat');
});

test('core sessions have an independent goal, logs, and weekly history',async()=>{
 const {coreTemplate,coreCompleted,CORE_GOAL,postureCompleted}=await import('../lib/training.mjs');
 assert.equal(coreTemplate().length,CORE_GOAL);
 assert.equal(coreTemplate()[0].plan.items.length,4);
 const state=updateLog(updateLog(initialState('2026-12-28'),0,'posture-1',{done:true,minutes:10}),0,'core-2',{done:true,minutes:10,checked:{0:true}});
 assert.equal(coreCompleted(state,0),1);
 assert.equal(coreCompleted(state,1),0);
 assert.equal(postureCompleted(state,0),1);
 assert.equal(stats(state,0).complete,0);
 assert.equal(stats(state,0).mins,20);
 assert.equal(history(state).length,2);
 assert.equal(migrateState(state,'2026-12-28'),state);
});
