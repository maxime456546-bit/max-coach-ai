const assert=require("node:assert/strict");
const code=require('node:module').stripTypeScriptTypes(require('fs').readFileSync('supabase/functions/coach-ai/index.ts','utf8')).replace(/^import .*$/m,'');
let handler,answer,writes=0;
const query={select(){return this},eq(){return this},maybeSingle(){return {data:null}},order(){return this},limit(){return {data:[]}},insert(){writes++;return {}}};
const db={auth:{getUser:()=>({data:{user:{id:"test"}}})},rpc:n=>({data:n==="friends_v6"?{stage:"ready"}:true}),from:()=>query};
new Function('createClient','Deno','fetch',code)(()=>db,{serve:f=>handler=f,env:{get:()=>"test"}},async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(answer)}]}}]}));
const message="Créer moi un séance en priorité pectoraux, jambes et fesses. 4 ou 5 exercices par séance de 1h environ.\n4 séances par semaine";
async function test(counts,status,msg=message){
 const before=writes;
 answer={answer:"Test",proposal:counts?{program:{name:"Sport",days:counts.map(n=>({name:"Séance",exercises:Array.from({length:n},(_,i)=>({name:["Développé incliné à la barre","Squat","Rowing","Élévations latérales","Curl haltère","Leg curl"][i],sets:3,reps_min:8,reps_max:12,rir:2,rest_seconds:90,weight_type:"total",weight_kg:null,alternatives:[]}))}))}}:null};
 const r=await handler(new Request("https://test.invalid",{method:"POST",headers:{authorization:"Bearer test"},body:JSON.stringify({message:msg})}));
 const body=await r.json();
 assert.equal(r.status,status,JSON.stringify(body));assert.equal(writes-before,status===200?1:0);
 if(status===422)assert.match(body.error,/Proposition écartée/);
}
(async()=>{
 await test([3,3,3,2],422);
 await test([4,4,3,4],422,"Exactement 4 séances cette semaine. 4 ou 5 exercices distincts par séance");
 await test([4,5,4],422,"Exactement 4 séances cette semaine. 4 ou 5 exercices distincts par séance");
 await test([4,5,4,5],200);
 await test([4,4,4],422);
 await test([4,4,4,6],422);
 for(const sep of ["-","–"," à "," ou ","/"])await test([3],422,"4"+sep+"5 exercices par séance");
 await test([3],200,"3 exercices par séance");
 await test([2],200,"4 séries de 5 répétitions");
 await test(null,200);
 console.log("OK");
})().catch(e=>{console.error(e);process.exitCode=1});
