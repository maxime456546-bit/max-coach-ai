const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const root=__dirname+"/../",html=fs.readFileSync(root+"index.html","utf8");
const hooks={},events=[],calls=[],storage=new Map(),sw={showNotification:async(...a)=>events.push(a),pushManager:{getSubscription:async()=>({toJSON:()=>({endpoint:"fake"})})}};
const self={addEventListener:(k,fn)=>hooks[k]=fn,location:{href:"https://example.org/app/sw.js"},registration:sw};
vm.runInNewContext(fs.readFileSync(root+"sw.js","utf8"),{self,URL});
const w={id:"test",user_id:"me",status:"in_progress",rest524:Date.now()+120000};
const ctx={window:{Notification:{permission:"granted"},addEventListener:()=>{}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
 offlineWorkoutV58:w,$:()=>null,navigator:{onLine:true,serviceWorker:{getRegistration:async()=>sw}},
 invoke:async(name,p)=>{calls.push(p);return {ok:true}}};
const api=vm.runInNewContext(html.split("const restAlerts525=")[1].split("</script>")[0],ctx);
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 api.change(w);await flush();assert.equal(calls.length,0);
 storage.set("rest525:me",JSON.stringify({on:true,remote:true,device:"test"}));
 api.change(w);api.change(w);await flush();assert.equal(calls.length,1);assert.equal(calls[0].op,"arm");
 await api.local(w);assert.equal(events.length,0);
 api.change({...w,rest524:0});await flush();assert.equal(calls[1].op,"cancel");
 const next={...w,rest524:w.rest524+5000};api.change(next);await flush();
 api.change({...next,status:"completed"});await flush();assert.deepEqual(calls.map(c=>c.op),["arm","cancel","arm","cancel"]);
 ctx.navigator.onLine=false;api.change(w);await flush();await api.local(w);await api.local(w);assert.equal(events.length,1);
 for(const type of ["other","rest525"])hooks.push({data:{json:()=>({type})},waitUntil:()=>{}});
 assert.equal(events.length,2);assert.equal(events[1][0],"Repos terminé");
 console.log("Notifications du repos, annulation et dédoublonnage OK");
})().catch(e=>{console.error(e);process.exitCode=1});
