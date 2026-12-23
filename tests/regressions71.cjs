const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const html=fs.readFileSync(__dirname+"/../index.html","utf8");
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i,a);return html.slice(i,j)};
const {history524,live70,muscles524,format}=new Function(
 part("function muscles524","function sportReportV515")+part("function history524","function priority524")+
 part("function step70","function cycleDay70")+part("function valid67","function week67")+
 part("const fields={steps:","function button(name,run,main=false)")+
 "return {history524,live70,muscles524,format}")();
const w={id:"current",user_id:"one"};
const prior={id:"old",user_id:"one",status:"completed",sync_status:"synced",synced_at:"2026-12-10",sets:[{id:"s"}, {user_id:"other",id:"x"}]};
assert.equal(history524(null,[prior],w).length,1);
assert.equal(history524({saved_at:"2026-12-11"},[prior],w).length,0);
assert.deepEqual(history524({training_sets:[{id:"t",session_id:"current"}]},[],w),[]);
assert.equal(format("sleep",0),"—");
assert.equal(format("sleep",436),"7 h 16");
assert.match(format("steps",0),/^0 pas/);
assert.match(format("active",0),/^0 kcal/);
assert.equal(muscles524("Élévation mollets")[1][0],"Mollets");
assert.equal(muscles524("Écarté inversé")[1][0],"Épaules");
const row={weight_kg:60,rir:4,reps:12,difficulty:"easy",created_at:new Date(Date.now()-4*86400000).toISOString()};
const p={last:[row,row],high:12,low:8,rir:2,weight:60,count:2,state:"",recent:[]};
assert.equal(live70(p,{},[row],[],null,"normal").weight,60);
async function worker(){
 const scope="https://example.test/coach/";
 let handle,fail=false,network=new Response("live",{headers:{"content-type":"text/html"}}),writes=0;
 const cache={match:async()=>new Response("saved"),put:async()=>{writes++;throw Error("quota")}};
 vm.runInNewContext(fs.readFileSync(__dirname+"/../sw.js","utf8"),{
  self:{registration:{scope},location:new URL(scope+"sw.js"),addEventListener:(k,fn)=>{if(k==="fetch")handle=fn}},
  URL,Response,caches:{open:async()=>{if(fail)throw Error();return cache}},fetch:async()=>network.clone()
 });
 function get(url=scope){
  let pending;handle({request:{mode:"navigate",method:"GET",url},respondWith:p=>pending=p});return pending;
 }
 assert.equal(get(scope+"other.html"),undefined);
 assert.equal(get("https://example.supabase.co/"),undefined);
 assert.equal(await (await get(scope+"?v=71")).text(),"live");
 assert.equal(writes,1);
 network=new Response("failed",{status:503});
 assert.equal(await (await get()).text(),"saved");
 network=new Response("denied",{status:403});
 assert.equal((await get()).status,403);
 fail=true;network=new Response("online");
 assert.equal(await (await get()).text(),"online");
}
async function meals(){
 const user={id:"one"},removed=[];
 const env={user,navigator:{onLine:true},db:{auth:{getUser:async()=>({data:{user}})},from:()=>({upsert:r=>r})},
 getLocalMealsV5123:async()=>["bad","good"].map(id=>({user_id:"one",id})),
 read:async r=>{if(r.id==="bad")throw Error("invalid")},removeLocalMealV5123:async id=>removed.push(id),
 loadMeals(){},loadDaily(){},updateLocalMealCounterV5123(){},status(){},console:{warn(){}}};
 await vm.runInNewContext(part("let syncingMealsV5123","const localMealBoxV5123")+"syncLocalMealsV5123()",env);
 assert.deepEqual(removed,["good"]);
}
Promise.all([worker(),meals()]).then(()=>console.log("Régressions 7.1 OK")).catch(e=>{console.error(e);process.exitCode=1});
