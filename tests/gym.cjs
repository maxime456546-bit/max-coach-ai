const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const {plan524,record524,history524,priority524,advance524}=new Function(
 html.slice(html.indexOf("function muscles524"),html.indexOf("const sportPanelV515="))+
 html.slice(html.indexOf("function nextOfflineExerciseV58"),html.indexOf("async function saveOfflineExerciseV58"))+
 html.slice(html.indexOf("function history524"),html.indexOf("function gym524("))+
 "return {plan524,record524,history524,priority524,advance524}")();
const now=Date.now();
const ex={name:"Développé incliné haltères",weight_type:"per_dumbbell",sets:2,reps_min:8,reps_max:12,rir:2};
const batch=(days,overrides={})=>[1,2].map(n=>({exercise:ex.name,weight_type:ex.weight_type,set_number:n,
 id:days+"_"+n,workout_session_id:days+"a",weight_kg:22,reps:12,rir:2,created_at:new Date(now-days*86400000).toISOString(),...overrides}));
const rows=[...batch(10),...batch(3)];
const plan=(h=rows,f="normal",m)=>plan524(ex,m,h,f,"Pectoraux, jambes",now);
assert.equal(plan().weight,23);
assert.equal(plan().priority,true);
assert(priority524(["Quadriceps"],"Jambes"));
assert.equal(plan(batch(3)).weight,22);
assert.equal(plan([...rows,...batch(1,{exercise:"Pompes"})]).weight,22);
assert.equal(plan([...rows,...batch(2,{weight_type:"machine",weight_kg:90})]).weight,23);
assert.equal(plan(rows,"sore").weight,22);
assert.equal(plan(rows,"tired").weight,22);
assert.equal(plan(rows,"pain").blocked,true);
assert.equal(plan(rows,"normal",{decision:"stop"}).blocked,true);
assert.equal(plan(batch(3,{pain:true})).blocked,true);
assert.equal(plan(rows.map(r=>({...r,rir:null}))).weight,22);
assert.equal(plan(rows.map(r=>({...r,difficulty:"hard"}))).weight,22);
assert.equal(plan(rows.map(r=>({...r,reps:10}))).reps,11);
assert.equal(plan([...batch(24),...batch(17),...rows]).state,"Stagnation possible");
assert.equal(plan([]).weight,null);
assert(record524({...rows[0],weight_kg:23},rows));
assert(!record524({...rows[0],weight_kg:23,reps:4},rows));
const active={id:"current",user_id:"me",exercise_states:{},planned_exercises:[ex,ex]};
const local={id:"old",user_id:"me",status:"completed",sets:rows};
assert.equal(history524({training_sets:[]},[local,{...local,user_id:"other"}],active).length,4);
advance524(active,0,"completed");assert.equal(active.current_exercise_index,1);
advance524(active,1,"completed");assert.equal(active.current_exercise_index,-1);
console.log("Mode salle, récupération, progression et records OK");
