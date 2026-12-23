const assert=require("node:assert/strict");
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const part=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const {suggestions65,append65}=new Function(
 part("const exerciseGroupsV54 =","const pieces531=")+part("function norm531","function draw531")+
 part("function muscles524","function sportReportV515")+part("function priority524","function plan524")+
 part("function hits62","function adapt62")+part("function target65","function extras65")+
 "return {suggestions65,append65}")();
const w={name:"Pectoraux",status:"in_progress",current_exercise_index:0,planned_exercises:[{name:"Développé couché",weight_type:"total"}],sets:[]};
const list=x=>suggestions65(x,[],[],"").options;
const options=list(w);
assert.ok(options.length>=4&&options.every(x=>x.muscle==="Pectoraux"));
assert.ok(!options.some(x=>x.item.name==="Développé couché à la barre"));
const chosen=options.slice(0,2).map(x=>({item:x.item,sets:2}));
append65(w,chosen);
assert.equal(w.current_exercise_index,0);
assert.equal(w.planned_exercises.length,3);
assert.throws(()=>append65(w,chosen));
assert.ok(!list(w).some(x=>chosen.some(y=>y.item===x.item)));
w.current_exercise_index=-1;
append65(w,[{item:list(w)[0].item,sets:1}]);
assert.equal(w.current_exercise_index,3);
assert.equal(w.planned_exercises[3].sets,1);
assert.ok(list({...w,name:"Push"}).some(x=>x.muscle==="Triceps"));
assert.ok(list({...w,name:"Jambes",planned_exercises:[{name:"Squat"}]}).some(x=>x.muscle==="Ischio-jambiers"));
assert.equal(list({...w,sets:[{exercise:"Pompes",pain:true}]}).length,0);
assert.throws(()=>append65({...w,status:"completed"},[{item:list(w)[0].item,sets:1}]));
assert.throws(()=>append65({...w,planned_exercises:Array(50).fill(w.planned_exercises[0])},[{item:list(w)[0].item,sets:1}]));
console.log("Séance prolongée OK");
