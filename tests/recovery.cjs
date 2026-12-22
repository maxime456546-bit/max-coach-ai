const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const {level62,adapt62,trend62}=new Function(
 html.slice(html.indexOf("function muscles524"),html.indexOf("function sportReportV515"))+
 html.slice(html.indexOf("function best519"),html.indexOf("function recent519"))+
 html.slice(html.indexOf("function trend62"),html.indexOf("const recovery62="))+
 "return {level62,adapt62,trend62}")();
const check=(energy=8,sore=[],motivation=9)=>level62({energy,sore,motivation});
const base={weight:42,reason:"Deux séances réussies en haut de plage.",last:[{weight_kg:40}],low:8,reps:11,rir:2,count:4};
const apply=(rule,name="Développé incliné",changes={},manual)=>adapt62({...base,...changes},
  {adjust62:rule,planned_exercises:[{name}],feel524:[manual]},0);
assert.equal(level62({energy:4,motivation:7}),null);
for(const q of [null,check(),check(8,["Mollets"])])assert.deepEqual(apply(q),base);
for(const rule of [check(4),check(8,["Pectoraux"]),check(8,["Triceps"])]){
 const plan=apply(rule);
 assert.equal(plan.weight,36);assert.equal(plan.count,3);assert.equal(plan.rir,3);
 assert.equal(plan.reps,8);assert.ok(!plan.reason.includes("Deux séances"));
 assert.deepEqual(apply(rule,undefined,{},"normal"),base);
 assert.equal(apply(rule,undefined,{blocked:true,weight:null}).weight,null);
}
assert.equal(apply(check(8,[],3)).weight,40);
assert.equal(apply(check(8,[],3)).count,4);
assert.equal(apply(check(2),"Pompes",{count:1,weight:0}).count,1);
assert.equal(apply(check(2),"Pompes",{weight:0}).weight,0);
assert.equal(apply(check(2),"Pompes",{weight:null}).weight,null);
const row=(days,kg)=>({exercise:"Curl",weight_type:"machine",session_id:days,weight_kg:kg,reps:12-days,created_at:new Date(Date.now()-days*86400000).toISOString()});
assert.equal(trend62([row(2,10)]),"");
assert.equal(trend62([row(2,10),row(5,11)]),"");
assert.match(trend62([row(2,10),row(5,10)]),/7 → 10/);
console.log("Bilan, adaptations locales, douleurs et tendances OK");
