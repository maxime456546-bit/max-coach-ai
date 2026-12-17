// node tests/dictation.cjs
const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const extract=(a,b)=>{
  const i=html.indexOf(a), j=html.indexOf(b,i);
  assert(i>=0 && j>i,a);
  return html.slice(i,j);
};
const src=extract("function normalizeFoodV5125","async function loadFoodLibraryV5125")+
  extract("const baseFoods520=","// FIN ETAPE 6.1 V5.12.5")+
  extract("function validateMeal(data)",'$("analyzeMeal").onclick')+
  extract("async function analyzeBatchV5124","// BOUTONS D'ANALYSE");
const user={id:"test"},calls=[],writes=[],nodes={};
const reply={calories:100,proteins:5,carbs:10,fats:4,fiber:2,receipt_id:"partial"};
const $=id=>nodes[id]??={style:{},replaceChildren(){this.lines=[]},append(n){this.lines.push(n)}};
const noop=()=>{};
let library,meals=[],allowed=true;
const context={
  analyzedDescription:null,user,$,value:()=>$("meal").value,el:(tag,text)=>text,
  nutrients:["calories","proteins","carbs","fats","fiber"],foodLibraryAccountV5125:user.id,
  getFoodLibraryV5125:()=>library,loadFoodLibraryV5125:noop,navigator:{onLine:true},
  syncLocalMealsV5123:noop,loadMeals:noop,loadDaily:noop,updateBatchNutritionV5124:noop,
  pendingNutritionV5124:()=>({today:meals,all:meals}),confirm:()=>allowed,mealErrorMessageV5123:e=>{throw e},
  read:async x=>x,db:{
    rpc(name,args){assert.equal(name,"save_local_food_batch_v5125");return args.p_results.length;},
    from(name){assert.equal(name,"meals");return {
      update(patch){writes.push(patch);return this},eq(){return this},or(){return this},
      select(){return this},maybeSingle(){return {id:"ok"}}
    }}
  },
  invoke:async(name,body)=>{
    assert.equal(name,"analyze-meal");calls.push(body);
    return body.mode==="batch"?{mode:"batch",results:[],gemini_requests:1}:reply;
  }
};
const {merge,plan,resolve,preview,batch}=new Function(...Object.keys(context),
  "let batchRunningV5124=false;\n"+src+
  "\nreturn {merge:mergeFoods520,plan:planMeal521,resolve:resolveMeal521,preview:renderPreview521,batch:analyzeBatchV5124}"
)(...Object.values(context));
library=merge([],user.id);
async function run(){
  for(const sentence of [
    "Ce midi, j’ai mangé quatre œufs, 300 g de carottes et 100 g de thon au naturel.",
    "J'ai pris 4 oeufs avec trois cents grammes de carottes puis 100g de thon naturel égoutté",
    "4 œufs 300g de carottes 100 g de thon au naturel"
  ]){
    const p=plan(sentence);
    assert.equal(p.remote,"",sentence);
    assert.equal((await resolve(p,user.id)).calories,499.6);
  }
  assert.equal(plan("Pour le dîner : 100 g de poulet poêlé et 100 g de riz pesé cuit").local.calories,285);
  assert.equal(plan("Ce matin, une banane et 0,1 kg de riz cru").local.calories,460.6);
  assert.equal(plan("1 banane et 100 g de riz").remote,"100 g de riz");
  assert.equal(plan("1 banane et du granola").remote,"du granola");
  assert.equal(plan("1 banane et granola").remote,"granola");
  assert.equal(plan("1 pomme + 2 biscuits + 1 café").remote,"2 biscuits + 1 café");
  $("meal").value="Deux bananes avec 30 g de protéines de pois et 1 biscuit au chocolat";
  preview();
  assert.match($("preview521").lines.join(" "),/335[.]4 kcal/);
  assert.match($("preview521").lines.join(" "),/1 biscuit au chocolat/);
  assert.equal(calls.length,0);
  const mixed=plan($("meal").value);
  const total=await resolve(mixed,user.id);
  assert.deepEqual(calls,[{description:"1 biscuit au chocolat"}]);
  assert.equal(total.receipt_id,null);
  assert.equal(total.source,"hybrid");
  for(const k of context.nutrients)assert.equal(total[k],Math.round(10*(mixed.local[k]+reply[k]))/10);
  assert.equal((await resolve(plan("une tartelette"),user.id)).receipt_id,"partial");
  await assert.rejects(resolve(mixed,"other"));
  await assert.rejects(resolve(mixed,user.id,async()=>({calories:0})));
  calls.length=0;
  meals=["une banane","une pomme et deux biscuits","un café au lait"].map((description,id)=>({description,id:String(id)}));
  allowed=false;await batch("today");assert.equal(calls.length,0);
  allowed=true;await batch("today");
  assert.deepEqual(calls,[{description:"deux biscuits"},{mode:"batch",meal_ids:["2"]}]);
  assert.equal(writes.length,1);
  assert.equal(writes[0].calories,180.1);
  console.log("Dictée, aperçu et analyse mixte OK");
}
run().catch(e=>{console.error(e);process.exitCode=1;});
