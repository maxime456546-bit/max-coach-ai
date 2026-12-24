const assert=require('node:assert/strict');
const vm=require('node:vm'),s=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const daysAgo=i=>new Date(Date.UTC(2026,0,10-i)).toISOString().slice(0,10);
const mean=new Function('daysAgo',part("function valid67","function week67")+part("function mean(rows,k,offset","let generation=0,metric")+'return mean')(daysAgo);
const rows=Array.from({length:8},(_,i)=>({day:daysAgo(i),steps:i?6000:400,sleep:i?400:470}));
assert.deepEqual(mean(rows,'steps'),[6000,7]);
assert.deepEqual(mean(rows,'sleep'),[410,7]);
assert.deepEqual(mean([{day:daysAgo(0),steps:10}],'steps'),[null,0]);
assert.deepEqual(mean([{day:daysAgo(7),steps:10},{day:daysAgo(8),steps:'20'}],'steps',7),[20,1]);
async function test(switchAccount){
 let unblock,signal;
 const wait=new Promise(r=>unblock=r),start=new Promise(r=>signal=r);
 const pending=['a'],sent=[];
 const ctx=vm.createContext({navigator:{onLine:true},user:{id:"me"},offlineSyncStatusV588:{style:{}},console,
 db:{auth:{getUser:async()=>({data:{user:{id:"me"}}})},rpc:async(_,q)=>{sent.push(q.p_session.id);signal();await wait;return {data:q.p_session.id}}},
 pendingWorkoutsV588:async()=>pending.map(id=>({workout:{user_id:'me',id,status:'completed',sets:[{}]}})),
 confirmOfflineSyncV588:async(e,id)=>pending.splice(pending.indexOf(id),1),loadSets(){},loadSessionHistoryV55(){},downloadTrainingDataV58(){}});
 vm.runInContext(part("async function syncOfflineWorkoutsV588","const offlineSyncButtonV588"),ctx);
 const a=ctx.syncOfflineWorkoutsV588();
 await start;
 pending.push('b');
 const b=ctx.syncOfflineWorkoutsV588();
 if(switchAccount)ctx.user={id:'other'};
 unblock();
 await Promise.all([a,b]);
 assert.deepEqual(sent,switchAccount?['a']:['a','b']);
 assert.deepEqual(pending,switchAccount?['b']:[]);
}
const timeout=setTimeout(()=>{throw Error('Synchronisation bloquée')},3000);
Promise.all([test(true),test(false)]).then(()=>{clearTimeout(timeout);console.log('Santé et séances OK')});
