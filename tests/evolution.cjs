const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const {review63,days63,dates63,schedule63,plan524}=new Function(
 html.slice(html.indexOf("function localDate("),html.indexOf("\n}",html.indexOf("function localDate("))+2)+
 html.slice(html.indexOf("function muscles524"),html.indexOf("const sportPanelV515="))+
 html.slice(html.indexOf("function priority524"),html.indexOf("\n}",html.indexOf("function plan524"))+2)+
 html.slice(html.indexOf("function dates63"),html.indexOf("async function history63"))+
 'const recovery527=()=>({seconds:90}),resolveWeightTypeV31=x=>x.weight_type,norm531=x=>x,match531=()=>null,findGroupV54=()=>"test",exerciseLibraryV54=[{name:"Squat",group:"test"},{name:"Variante",group:"test"}];return {review63,days63,dates63,schedule63,plan524}')();
const now=Date.now(),dates=dates63(new Date(2026,11,29));
assert.equal(dates.at(-1),"2027-01-04");
const days=["Pompes","Squat","Développé couché"].map((name,i)=>({name,exercises:[{name,weight_type:"total",sets:i===1?2:4,reps_min:8,reps_max:12,rir:2}]}));
const slots=schedule63(days,dates.slice(0,2),"Jambes");
assert.deepEqual(slots.map(s=>s.index),[1,0]);
const plan={days,evolution63:{from:dates[0],until:dates.at(-1),slots,light:true}};
const active=days63(plan,dates[6]);
assert.equal(active[1].exercises[0].sets,3);
assert.equal(active[1].index63,0);
assert.equal(days63(plan,"2027-01-05"),days);
assert.equal(days[0].exercises[0].sets,4);
const rows=(exercise,mode)=>[22,15,8,1].map((n,i)=>({exercise,weight_kg:20,weight_type:"total",workout_session_id:n,reps:mode==="down"?12-i:mode==="up"?8+i:10,rir:2,created_at:new Date(now-n*86400000).toISOString()}));
const flat=rows("Pompes");
const check=data=>review63(days,data,"Jambes",now);
assert.deepEqual(check(flat).items[0].alternatives.map(b=>b.name),["Variante"]);
assert.equal(check(flat.slice(1)).items[0].flat,false);
assert.equal(check(flat.map(r=>({...r,rir:null}))).items[0].flat,false);
assert.equal(check(flat.map(r=>({...r,pain:true}))).items[0].flat,false);
assert.equal(check([...rows("Squat","down"),...rows("Pompes","down")]).light,true);
assert.equal(check([...rows("Squat","up"),...rows("Pompes","up")]).receive.x.name,"Squat");
const p=plan524(active[1].exercises[0],{recommended_sets:5,recommended_rir:1},flat,"normal","",now);
assert.equal(p.count,3);assert.equal(p.rir,3);assert.ok(p.weight<=20);
console.log("Programme évolutif OK");
