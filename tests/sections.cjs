// node tests/sections.cjs
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const scripts=html.split("<script>").slice(1).map(s=>s.split("</script>")[0]);
new Function(scripts.join("\n"));
const code=scripts.find(s=>s.includes("function snapshots519"));
const localDate=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
const {snapshots519,trend519,best519,recent519}=new Function("localDate",
  code.slice(0,code.indexOf("async function readSport519"))+
  "\nreturn {snapshots519,trend519,best519,recent519};")(localDate);
function check(ok,label){if(!ok)throw Error(label);}
const now=new Date(2025,5,20,18);
function day(n,h=12){const d=new Date(now);d.setDate(d.getDate()-n);d.setHours(h);return d.toISOString();}
const rows=snapshots519([
  {created_at:day(1),weight:60,body_fat:20},
  {created_at:day(1,9),weight:55,body_fat:15},
  {created_at:day(0),weight:62,body_fat:null},
  {created_at:day(7),weight:58},{created_at:day(13),weight:60},
  {created_at:day(14),weight:92},{created_at:day(2),weight:0}
]);
check(rows.length===5&&rows.at(-2).lean===48,"last valid reading per day");
check(rows.at(-1).lean===null,"missing fat must not become zero or use another date");
check(trend519(rows,"weight",7,now).delta===2,"adjacent calendar weeks");
check(trend519(rows,"waist",30,now).delta===null,"incomplete trend");
const set=(id,days,w,n,type="total")=>({exercise:"Test",weight_type:type,session_id:id,weight_kg:w,reps:n,created_at:day(days)});
const result=best519([set(1,3,80,5),set(1,3,80,7),set(2,1,75,10),set(3,0,100,6,"machine"),set(4,92,120,4),set(5,2,null,4)],"Test","total",+now);
check(result.best.n===7&&result.latest.w===75&&result.previous.w===80,"90 day record by exercise and equipment");
check(recent519([{user_id:"other",description:"A"},{user_id:"test",description:"B"},{user_id:"test",description:" b "}],"test").length===1,"meal privacy and deduplication");
console.log("Sections V5.19 OK");
