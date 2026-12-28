const assert=require("node:assert/strict"),fs=require("fs");
const html=fs.readFileSync("index.html","utf8");
const part=html.slice(html.indexOf("async function analyzeEdited11"),html.indexOf("function sessionControl11"));
let fresh,yes=true,calls=0;
const user={id:"me"},filters={};
const db={from(table){assert.equal(table,"training_sessions");return {select(){return this},eq(k,v){filters[k]=v;return this},maybeSingle(){return fresh}}}};
const run=new Function("db","user","read","navigator","confirm","adaptive",part+"return analyzeEdited11")(db,user,x=>x,{onLine:true},()=>yes,(action,details,date)=>{
 assert.equal(action,"session_analysis");assert.equal(details.session_id,"s");assert.equal(date,fresh.started_at);calls++;return "new"
});
(async()=>{
 fresh={id:"s",started_at:"2026-03-15",analysis_status:"analyzed",analysis_result:"old"};
 const check=()=>run("me",fresh);
 assert.equal(await check(),"old");
 assert.deepEqual(filters,{id:"s",user_id:"me",status:"completed"});
 fresh.analysis_status="pending";yes=false;
 assert.equal(await check(),null);assert.equal(calls,0);
 yes=true;assert.equal(await check(),"new");assert.equal(calls,1);
 fresh.analysis_status="analyzing";fresh.analysis_started_at=new Date().toISOString();
 await assert.rejects(check,/en cours/);
 user.id="other";await assert.rejects(check,/Compte/);
 assert.equal(calls,1);
})().catch(e=>{console.error(e);process.exitCode=1});
