const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const {review523,allowed523}=new Function("localDate",
  html.slice(html.indexOf("function snapshots519("),html.indexOf("function trend519("))+
  html.slice(html.indexOf("function review523("),html.indexOf("(()=>{",html.indexOf("function allowed523(")))+
  "return {review523,allowed523}")(d=>d.toDateString());
const now=new Date(2025,3,2,14);
function date(i){const d=new Date(now);d.setDate(d.getDate()-i);return d.toISOString()}
const rows=Array.from({length:15},(_,i)=>({created_at:date(i),weight:i<7?65:64,calories:2300,
  body_fat:null,waist:i===7?80:null,exercise:"Presse",weight_type:"machine",weight_kg:i<7?110:100,reps:8}));
const goal={created_at:date(20),calories:2300};
const r=review523([...rows,rows[0]], [...rows,{...rows[1],calories:null}],
  [...rows,{...rows[0],reps:9,weight_kg:130},{...rows[0],weight_type:"total",weight_kg:150}],goal,now);
assert.equal(r.b.count,7);
assert.equal(r.a.count,7);
assert.equal(r.b.weight-r.a.weight,1);
assert.equal(r.a.waist,80);
assert.equal(r.b.fat,null);
assert.equal(r.b.food,6);
assert.equal(r.b.calories,2300);
assert.deepEqual(r.missing,[]);
assert.equal(r.changes.length,1);
assert.equal(r.changes[0].after,110);
assert.equal(review523([],[],[],{...goal,created_at:date(2)},now).missing.length,3);
const good={data_sufficient:true,nutrition_statistics:{adjustment_allowed:true,complete_logging_confirmed:true},nutrition_adjustment:{recommended:true}};
assert(allowed523(good,true));
assert(!allowed523(good,false));
assert(!allowed523({...good,nutrition_statistics:null},true));
good.nutrition_statistics.history_not_truncated=false;
assert(!allowed523(good,true));
console.log("Bilan hebdo et conditions de proposition OK");
