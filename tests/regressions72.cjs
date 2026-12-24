const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const html=fs.readFileSync(__dirname+"/../index.html","utf8");
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i,a);return html.slice(i,j)};
const {matchDays72,otherExercise72,volume70,changes70}=new Function(
 part("function matchDays72","let picked=null,planId")+
 part("function otherExercise72","function nextOfflineExerciseV58")+
 part("function muscles524","function sportReportV515")+
 part("function priority524","function plan524")+
 part("function volume70","function step70")+
 "return {matchDays72,otherExercise72,volume70,changes70}")();
const days=[{name:"Push",index63:2},{name:"Push",index63:1}];
const entry={user_id:"me",name:"Push",started_at:"2026-03-29T01:00:00Z",status:"completed",id:"a"};
const match=(server,local)=>matchDays72(days,server,local,"me",new Date("2026-03-29T00:00:00+01:00"),new Date("2026-03-30T00:00:00+02:00"));
assert.deepEqual(match([entry],[]),[true,false]);
assert.deepEqual(match([], [{...entry,program_day_index:1}]),[false,true]);
assert.deepEqual(match([entry],[{...entry,program_day_index:1}]),[false,true]);
assert.deepEqual(match([entry,{...entry,id:"b"}],[]),[true,true]);
assert.deepEqual(match([], [{...entry,status:"in_progress"},{...entry,user_id:"other"}]),[false,false]);
assert.deepEqual(match([],[{...entry,started_at:"2026-03-28T22:59:59Z"}]),[false,false]);
const w={planned_exercises:[{},{}],exercise_states:{0:"deferred",1:"deferred"}};
assert.equal(otherExercise72(w,0),1);assert.equal(otherExercise72(w,1),0);
w.exercise_states[0]="completed";assert.equal(otherExercise72(w,1),-1);
const ex={name:"Développé incliné",sets:3};
const now=Date.now(),rows=[0,1,2,3].map(i=>({exercise:ex.name,reps:9,rir:3,weight_kg:35,created_at:new Date(now-(7*i+1)*86400000).toISOString()}));
const picks=()=>changes70(volume70([{exercises:[ex]}],rows,"Pectoraux",now),false);
assert.equal(picks().size,1);
rows.push({...rows[0],exercise:"Extension triceps",pain:true});
assert.equal(picks().size,0);
async function run(){
 const warnings=[],saved=[],sent=[],user={id:"me"};
 const pending=["invalid","reject","ok"].map(id=>({workout:{...entry,id,sets:id==="invalid"?[]:[{}]}}));
 const env={user,navigator:{onLine:true},offlineSyncRunningV588:false,offlineSyncStatusV588:{style:{}},
 db:{auth:{getUser:async()=>({data:{user}})},rpc:async(_,q)=>{sent.push(q.p_session.id);return q.p_session.id==="ok"?{data:"done"}:{error:{code:"23514"}}}},
 pendingWorkoutsV588:async()=>pending,confirmOfflineSyncV588:async e=>saved.push(e.workout.id),
 loadSets(){},loadSessionHistoryV55(){},downloadTrainingDataV58(){},console:{error:(...a)=>warnings.push(a)}};
 await vm.runInNewContext(part("async function syncOfflineWorkoutsV588","const offlineSyncButtonV588")+"syncOfflineWorkoutsV588()",env);
 assert.deepEqual(warnings,[]);assert.deepEqual(sent,["reject","ok"]);assert.deepEqual(saved,["ok"]);
 assert.match(env.offlineSyncStatusV588.textContent,/2 à vérifier/);
}
run().then(()=>console.log("Planning, report et file de séances OK")).catch(e=>{console.error(e);process.exitCode=1});
