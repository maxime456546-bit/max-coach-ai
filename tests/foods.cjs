// node tests/foods.cjs
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../index.html"),"utf8");
const extract=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const src=extract("function normalizeFoodV5125","async function loadFoodLibraryV5125")+
  extract("const baseFoods520=","// FIN ETAPE 6.1 V5.12.5");
const {merge,calc,aliases}=new Function("nutrients",src+"\nreturn {merge:mergeFoods520,calc:calculateMealV5125,aliases:foodAliasesV5125}")(["calories","proteins","carbs","fats","fiber"]);
function check(ok,label){if(!ok)throw Error(label);}
const all=merge([],"demo");
check(all.length===67,"size");
const seen=new Set();
for(const food of all){
  for(const name of aliases(food)){
    check(!seen.has(name),"duplicate "+name);
    seen.add(name);
    const result=calc("100 g de "+name,all);
    check(result && Math.abs(result.calories-food.calories)<0.06,"unrecognized "+name);
  }
  check(calc("100 g de "+food.name,all)?.gemini_requests===0,food.name);
}
check(calc("100 g de riz cru",all).calories===352,"dry");
check(calc("100 g de riz cuit",all).calories===144,"cooked");
check(!calc("100 g de riz",all),"ambiguous weight");
check(calc("2 bananes et 30 g de protéines de pois",all).calories===335.4,"shake");
check(calc("2 œufs, 100 g de carottes et 100 g de thon au naturel",all).calories===285.2,"lunch");
check(calc("200 g de blanc de poulet cuit + 200 g de pommes noisettes au four + 200 g de légumes grillés sans huile + 10 g d’huile d’olive",all)?.calories===824,"dinner");
const own={user_id:"demo",name:"Banane",active:true,unit_weight_g:100,calories:91,proteins:1,carbs:20,fats:0.3,fiber:2};
const merged=merge([own,{...own,user_id:"other"},...all],"demo");
check(merged.length===all.length && calc("2 bananes",merged).calories===182,"personal priority");
check(calc("100 g de banane sans peau",merged).calories===91,"aliases");
check(!calc("1 banane + 100 g de spécialité inconnue",all),"no partial count");
console.log("Catalogue OK",all.length,seen.size);