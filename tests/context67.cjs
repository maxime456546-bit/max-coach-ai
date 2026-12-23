const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(__dirname+'/../index.html','utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const {week67,valid67,pause67,schedule63}=new Function(part('function valid67','function wakeDay66')+
'const groups63=x=>[x.name],priority524=()=>false;'+part('function schedule63','function review63')+
'return {week67,valid67,pause67,schedule63}')();
const date=i=>new Date(Date.UTC(2026,0,4-i)).toISOString().slice(0,10);
const days=Array.from({length:18},(_,i)=>({day:date(i),sleep:i<2?300:440,active:400,rest:1600,hr:60,hrv:45,steps:6000}));
const meals=days.map(x=>({day:x.day,calories:2200}));
const weights=days.map((x,i)=>({date:x.day,weight:i<8?71:70}));
const test=()=>week67(days,meals,weights,date(0));
let w=test();
assert.equal(w.summary.length,6);assert.ok(w.fatigue);
assert.match(w.nutrition.join(' '),/7 jours communs.*2000 kcal.*200 kcal.*\+1 kg/);
days[1].sleep=0;days[1].rest=null;meals[2].calories=null;
assert.equal(test().fatigue,false);assert.match(test().nutrition[0],/5 jours/);
assert.equal(valid67('sleep',0),false);
assert.equal(valid67('active',0),true);
assert.equal(valid67('hrv',Infinity),false);
assert.equal(pause67({seconds:90},{extra67:true}).seconds,120);
assert.equal(pause67({seconds:590},{extra67:true}).seconds,600);
assert.equal(pause67({seconds:90},{}).seconds,90);
assert.equal(schedule63(['Dos','Jambes'].map(name=>({exercises:[{name}]})),[date(0)],'', ['Dos'])[0].index,1);
console.log("Contexte et repos OK");
