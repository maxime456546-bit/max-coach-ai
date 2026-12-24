const assert=require("node:assert/strict");
const vm=require("node:vm");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
function part(start,end){
  const a=html.indexOf(start), b=html.indexOf(end,a);
  assert(a>=0 && b>a,start);
  return html.slice(a,b);
}
const {dailyModelV518:model,selectBatch74:batch}=new Function(
  part("function normalizeMeal74","async function loadDaily")+
  part("function dailyModelV518","function renderDailyV518")+
  part("function selectBatch74","// BOUTONS D'ANALYSE")+
  "return {dailyModelV518,selectBatch74}"
)();
const old={protein:28,fat:6};
const totals=model([old,{...old,proteins:0,fats:0}],null,["proteins","fats"]);
assert.equal(totals.missing,0);
assert.deepEqual(totals.stats.map(s=>s.total),[28,6]);
assert.equal(model([{}],null,["proteins"]).missing,1);
const small=Array.from({length:12},(_,id)=>({id,description:"Café"}));
assert.deepEqual(batch([{id:15,description:"é".repeat(15000)},...small]),small.slice(0,10));
async function overlapping(){
  const user={id:"one"}, queue=[{id:1,user_id:user.id}], sent=[];
  let release, signal;
  const wait=new Promise(r=>release=r), started=new Promise(r=>signal=r);
  const ctx=vm.createContext({user,navigator:{onLine:true},
    db:{auth:{getUser:async()=>({data:{user}})},from:()=>({upsert:r=>r})},
    getLocalMealsV5123:async()=>queue.slice(),
    removeLocalMealV5123:async id=>queue.splice(queue.findIndex(r=>r.id===id),1),
    read:async r=>{sent.push(r.id);if(r.id===1){signal();await wait}},
    loadMeals(){},loadDaily(){},updateLocalMealCounterV5123(){},status(){}});
  vm.runInContext(part("let syncingMealsV5123","const localMealBoxV5123"),ctx);
  const first=ctx.syncLocalMealsV5123();
  await started;
  queue.push({id:2,user_id:user.id},{id:3,user_id:"other"});
  const second=ctx.syncLocalMealsV5123();
  release();
  await Promise.all([first,second]);
  assert.deepEqual(sent,[1,2]);
  assert.deepEqual(queue.map(r=>r.id),[3]);
}
const timeout=setTimeout(()=>{throw Error("Synchronisation bloquée")},3000);
overlapping().then(()=>{clearTimeout(timeout);console.log("Journal et synchronisation OK")});
