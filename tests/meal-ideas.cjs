// Run with node tests/meal-ideas.cjs
const html = require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const script=html.split("<script>")[1].split("</script>")[0];
new Function(script);
const code=script.slice(script.indexOf("function mealIdeasV517"));
const engine=new Function(code.split("var journalOwnerV517")[0]+"\nreturn mealIdeasV517;")();
function check(ok,label){if(!ok)throw Error(label);}
for(const kcal of [0,39,55,120,240,450,700,1100,2500]){
  for(const hour of [8,12,16,19,23]){
    for(const trained of [true,false]){
      const ideas=engine([kcal,35,90,25,null],hour,trained,["poulet et riz"],[],["thon","œufs"],()=>null);
      check(kcal<55||ideas.length,"missing idea");
      for(const x of ideas){
        check(x.values[0]<=kcal && x.values.every(Number.isFinite),"energy");
        check(!x.keys.some(k=>["thon","œufs"].includes(k)),"exclusions");
      }
    }
  }
}
const local=engine([800,50,90,25,10],19,false,[],[],[],()=>({calories:100,proteins:5,carbs:15,fats:2,fiber:1}));
check(local.every(x=>x.known),"library");
check(local.find(x=>x.title==="Banane nature").values[0]===180,"scale");

// Minimal DOM for the home card and the Nutrition form.
const mock=`
let card, page, events=[], user={id:"u"}; var journalOwnerV517="u", sportOwnerV517="u";
const nutrients=["calories","proteins","carbs","fats","fiber"];
const goals={user_id:"u",calories:800,proteins:50,carbs:90,fats:25,fiber:10};
const journalDataV5112=[],homeSessionsV512=[],nutritionColorsV511=[];
const localDate=()=>"today", getFoodLibraryV5125=()=>[], setInterval=()=>{};
const localStorage={getItem:()=>null,setItem(){}};
const confirm=()=>false;
const document={head:{append(){}}};
function Event(type){this.type=type}
function showPage(name){page=name;}
function el(tag,textContent){return {
  tag,textContent,style:{},value:"",children:[],
  append(...x){this.children.push(...x)},prepend(x){this.children.unshift(x)},
  after(x){card=x},closest(){return this},setAttribute(){},scrollIntoView(){},
  replaceChildren(){this.children=[]},dispatchEvent(e){events.push(e.type)}
}}
const nodes={}, $=k=>nodes[k]??=el(k),mealSectionV511=el("section");
`;
new Function("check",mock+code+`
function find(label,node=card){return node.textContent===label?node:node.children.map(n=>find(label,n)).find(Boolean)}
check(!card.hidden && find("Préremplir"),"render");
let first=card.children[1].textContent;
find("Autre idée").onclick();
check(first!==card.children[1].textContent,"cycle");
$("meal").value="draft";
find("Préremplir").onclick();
check($("meal").value==="draft","preserve draft");
$("meal").value="";
find("Préremplir").onclick();
check(page==="nutrition" && $("meal").value && $("mealType").value && events.join()==="change,input","prefill");
journalDataV5112.push({user_id:"u",calories:null});
refreshIdeasV517();
check(find("Voir les repas")&&!find("Préremplir"),"pending meal");
journalDataV5112[0]={...goals};
refreshIdeasV517();
check(!find("Préremplir") && !card.hidden,"goal reached");
user={id:"other"};
refreshIdeasV517();
check(card.hidden,"account isolation");
`) (check);
console.log("Meal suggestions OK");
