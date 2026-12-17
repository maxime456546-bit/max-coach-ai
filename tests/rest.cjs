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
 console.log("Suppression des alertes et du minuteur OK");
})});
