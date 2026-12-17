const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const root=__dirname+"/../",html=fs.readFileSync(root+"index.html","utf8");
assert(!/restAlerts525|timer524|rest524|rest-timer|Notification.requestPermission|startTimerV3|addOfflineTimerV587|clock519/.test(html));
const events=[],hooks={};
const self={location:{href:"https://example.org/app/sw.js"},
 addEventListener:(name,fn)=>(hooks[name]??=[]).push(fn),
 registration:{pushManager:{getSubscription:async()=>({unsubscribe:async()=>events.push("unsubscribed")})},
 getNotifications:async({tag})=>[{close:()=>events.push(tag)}]}};
vm.runInNewContext(fs.readFileSync(root+"sw.js","utf8"),{self,URL});
assert(!hooks.push&&!hooks.notificationclick);
hooks.activate.at(-1)({waitUntil:p=>p.then(()=>{
 assert.deepEqual(events,["unsubscribed","rest525"]);
 console.log("Absence de notifications OK");
})});
const {recovery527,start527,time527}=new Function(html.slice(html.indexOf("function recovery527"),html.indexOf("let interval527"))+"return {recovery527,start527,time527}")();
const ex={name:"Curl haltères",weight_type:"per_dumbbell",rest_seconds:80};
assert.equal(recovery527(ex,{exercise:ex.name,weight_type:"machine",rest_seconds:60}).seconds,80);
assert.equal(recovery527(ex,{exercise:ex.name,weight_type:ex.weight_type,rest_seconds:110}).seconds,110);
assert.equal(recovery527({...ex,rest_seconds:999}).seconds,90);
assert.equal(recovery527({name:"Développé incliné"}).seconds,150);
assert.equal(recovery527({name:"Squat"}).seconds,180);
assert.equal(time527(75),"1:15");
const w={current_exercise_index:1},set={id:"one",created_at:new Date(1000).toISOString()};
start527(w,set,75);assert.equal(w.recovery527.end,76000);
start527(w,{...set,pain:true},75);assert.equal(w.recovery527,null);
w.current_exercise_index=-1;start527(w,set,75);assert.equal(w.recovery527,null);
console.log("Décompte propre à chaque exercice OK");
