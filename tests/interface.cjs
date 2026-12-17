// node tests/interface.cjs
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const script=html.split("<script>")[1].split("</script>")[0];
new Function(script);
function extract(a,b){
  const start=script.indexOf(a),end=script.indexOf(b,start);
  if(start<0 || end<0)throw Error(a);
  return script.slice(start,end);
}
const navigation=extract("function showPage(name){",'document.querySelectorAll("nav button").forEach(b=>{\n b.onclick');
const model=extract("function dailyModelV518","// FIN DE LA V5.10 - PARTIE 2");
const ui=extract("function syncDayV518","try{installInterfaceV518();");
const source=extract("let dailyRequestV518","// ANALYSE DES REPAS");
const mock=`
const nodes={}, $=id=>nodes[id]??=el("div");
function el(tag,textContent="",className=""){
  const n={tagName:tag.toUpperCase(),className,textContent,children:[],dataset:{},value:"",
    events:{},style:{setProperty(){}},classList:{toggle(k,v){this[k]=v}},
    append(...list){this.children.push(...list)},prepend(...list){this.children.unshift(...list)},
    get lastElementChild(){return this.children.at(-1)},
    set id(key){this.name=key;nodes[key]=this},get id(){return this.name},
    before(x){this.previous=x},after(x){this.next=x},
    closest(){return this},querySelector(){return this.child??=el("div")},querySelectorAll(){return []},
    setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
    replaceChildren(...list){this.children=list},insertAdjacentHTML(){},
    addEventListener(k,f){(this.events[k]??=[]).push(f)},
    dispatchEvent(e){for(const f of this.events[e.type]||[])f(e)},
    click(){if(!this.disabled)this.onclick?.()},
    focus(){this.focused=true},select(){},scrollIntoView(){this.scrolled=true}
  };
  return n;
}
const document=el("document"),navigator={onLine:true}, setInterval=()=>{};
document.head=el("head");
class MutationObserver{observe(){}}
class Event{constructor(type){this.type=type}}
const user={id:"test"}, goals={calories:2400,proteins:140,carbs:300,fats:70,fiber:35};
const nutrients=Object.keys(goals), labels=nutrients, nutritionColorsV511=labels;
const connectionDetailsV5102=el("details"),offlineStatusV58=el("div"),iconV510=()=>"",navLabelsV510={};
const sessionBoxV55=el("section"),unifiedTrainingButtonV581=el("button"),journalFoldV5113=el("details");
const settingsV5106=el("details"),batchBoxV5124=el("section"),value=k=>$(k).value;
let page="home",opened=0;
unifiedTrainingButtonV581.onclick=()=>opened++;
const pages=["home","nutrition","sport","physical","coach","profile"].map(p=>{const node=$("page-"+p);node.id="page-"+p;node.page=p;return node;});
document.querySelectorAll=s=>s===".page"?pages:[];
const window={scrollTo(){page=pages.find(n=>!n.hidden)?.page;}};
const mealSection=el("section"),measureSection=el("section"),fold=el("details");
$("meal").closest=()=>mealSection;
$("bodyWeight").closest=()=>measureSection;
$("bodyWeight").parentElement=fold;
fold.parentElement=measureSection;
const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
$("selectedDate").value=localDate();
$("selectedDate").parentElement=el("div");
for(const p of ["nutrition","profile","physical"])$("page-"+p).hidden=true;
const requests=[];
const db={from(){return this},select(){return this},eq(){return this},gte(){return this},lt(){return this}};
const read=()=>new Promise(resolve=>requests.push(resolve));
const check=(v,label)=>{if(!v)throw Error(label)};
`;
const run=`
installInterfaceV518();
const now=localDate(), box=$("dailyTotals"), actions=box.previous.children;
check(actions.length===3,"quick actions");
$("meal").value="brouillon";
actions[0].click();
check(page==="nutrition" && mealSection.scrolled && $("meal").focused && mealSection.classList.first5191 && $("meal").value==="brouillon","meal shortcut");
showPage("home");
check(!mealSection.classList.first5191,"restore nutrition order");
actions[1].click();
check(page==="sport" && sessionBoxV55.scrolled && opened===0,"select session before opening player");
showPage("home");
actions[2].click();check(page==="physical" && measureSection.scrolled && fold.open && $("bodyWeight").focused,"measure shortcut");
$("page-nutrition").children[0].children[1].click();
check(journalFoldV5113.open && !measureSection.classList.first5191,"journal");
$("coachMessage").value="draft";
$("coachMessage").previous.children[0].click();
check($("coachMessage").value==="draft","coach draft");
const stats=rows=>dailyModelV518(rows,goals,nutrients);
check(stats([]).stats[0].left===2400,"no meals");
check(stats([{calories:null}]).stats[0].left===null,"pending");
check(stats([{...goals,calories:"2500"}]).stats[0].left===-100,"over target");
check(stats([goals,{}]).missing===1 && stats([goals,{}]).stats[0].left===null,"partial total");
check(dailyModelV518([],null,nutrients).stats[0].left===null,"no goal");
renderDailyV518([{}],now);
check(box.children[2].children[1].hidden && !$("dailyWarning").hidden,"pending UI");
renderDailyV518([goals],now);
const toggle=box.children[2].children[1];toggle.click();
check(toggle.textContent==="Voir les apports","balance mode");
const prev=$("selectedDate").parentElement.children[0];
prev.click();
check($("page-home").classList.past518 && !$("today").hidden,"history");
const old=loadDaily();
$("next518").click();
check($("selectedDate").value===now && $("next518").disabled,"return to today");
const latest=loadDaily();
requests[1]([goals]);await latest;
requests[0]([{}]);await old;
check(box.dataset.day===now && $("dailyWarning").hidden,"stale request");
console.log("Interface et raccourcis OK");
`;
module.exports=new Function("console",mock+navigation+model+ui+source+"return (async()=>{"+run+"})();")(console);
