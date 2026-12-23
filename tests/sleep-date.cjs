const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const {wakeDay66,night66,nightRecord66,recoveryIndex64}=new Function(
 html.slice(html.indexOf("function wakeDay66"),html.indexOf("const recovery62="))+
 "return {wakeDay66,night66,nightRecord66,recoveryIndex64}")();
const today="2026-12-23";
assert.equal(wakeDay66(new Date("2026-12-22T23:01Z")),today);
assert.equal(wakeDay66(new Date("2026-07-14T22:01Z")),"2026-07-15");
const history=Array.from({length:12},(_,i)=>({day:"2026-12-"+(22-i),sleep:i?450:457}));
assert.equal(night66(history,today),undefined);
assert.equal(recoveryIndex64(history,null,null,today).points.some(x=>x.name==="Sommeil"),false);
const night=nightRecord66(today,"7","08");
assert.deepEqual(night,{day:today,sleep:428});
assert.equal(night66([night,...history],today).sleep,428);
assert.equal(night66(history,"2026-12-22").sleep,457);
assert.equal(recoveryIndex64([night,...history],null,null,today).points.some(x=>x.name==="Sommeil"),true);
for(const [h,m] of [["7","60"],["0","0"],["","08"],["-1","12"]])assert.throws(()=>nightRecord66(today,h,m));
console.log("Sommeil à la date du réveil OK");
