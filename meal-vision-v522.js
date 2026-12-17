// The worker receives only resized pixels. No session, EXIF, meal notes or account identifiers.
import {env, AutoTokenizer, CLIPTextModelWithProjection, CLIPVisionModelWithProjection, Tensor}
  from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js";

const MODEL="Xenova/clip-vit-base-patch32";
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.proxy=false;

// English visual descriptions for CLIP, editable French meal names for the journal.
const dishes=[
  ["grilled chicken breast","Blanc de poulet cuit"],["slices of turkey breast","Escalope de dinde cuite"],
  ["roast chicken","Poulet rôti"],["beef steak","Steak de bœuf"],["ground beef patty","Steak haché cuit"],
  ["grilled salmon fillet","Saumon cuit"],["smoked salmon slices","Saumon fumé"],
  ["cooked white fish fillet","Poisson blanc cuit"],["shrimp","Crevettes cuites"],
  ["canned tuna flakes","Thon au naturel égoutté"],["sardines","Sardines"],
  ["hard boiled eggs","Œufs durs"],["scrambled eggs","Œufs brouillés"],["fried eggs","Œufs au plat"],
  ["omelette","Omelette"],["tofu cubes","Tofu nature"],["chicken and rice","Poulet avec riz"],
  ["white rice","Riz blanc cuit"],["brown rice","Riz complet cuit"],["quinoa","Quinoa cuit"],
  ["cooked lentils","Lentilles cuites"],["chickpeas","Pois chiches"],["red kidney beans","Haricots rouges cuits"],
  ["plain pasta","Pâtes cuites"],["roast potatoes","Pommes de terre au four"],
  ["small fried potato balls","Pommes noisettes cuites"],["mashed potatoes","Purée de pommes de terre"],
  ["boiled potatoes","Pommes de terre vapeur"],["sweet potatoes","Patate douce cuite"],
  ["french fries","Frites"],["whole grain bread","Pain complet"],["baguette bread","Pain baguette"],
  ["oats","Flocons d’avoine"],["oatmeal porridge","Porridge"],["breakfast granola","Granola"],
  ["sliced raw carrots","Carottes crues"],["shredded carrot salad","Carottes râpées"],
  ["cooked carrots","Carottes cuites"],["steamed broccoli","Brocoli cuit"],
  ["green beans","Haricots verts cuits"],["cooked spinach","Épinards cuits"],["zucchini","Courgette cuite"],
  ["grilled mixed vegetables","Légumes grillés"],["ratatouille","Ratatouille"],["mushrooms","Champignons"],
  ["avocado","Avocat"],["cucumber slices","Concombre"],["tomatoes","Tomates"],
  ["green leafy salad","Salade verte"],["fresh fruit salad","Salade de fruits"],
  ["bananas","Banane"],["apples","Pomme"],["oranges","Orange"],["clementines","Clémentine"],
  ["blueberries","Myrtilles"],["strawberries","Fraises"],["raspberries","Framboises"],["kiwi fruit","Kiwi"],
  ["almonds","Amandes"],["walnuts","Noix"],["cashew nuts","Noix de cajou"],["peanut butter","Beurre de cacahuète"],
  ["dark chocolate","Chocolat noir"],["yogurt","Yaourt"],["a smoothie","Smoothie"],
  ["pizza","Pizza"],["cheeseburger","Cheeseburger"],["sandwich","Sandwich"],["chicken wrap","Wrap au poulet"],
  ["sushi rolls","Sushis"],["poke bowl","Poké bowl"],["ramen noodle soup","Ramen"],
  ["vegetable soup","Soupe de légumes"],["beef stew","Bœuf mijoté"],["chicken curry","Poulet au curry"],
  ["spaghetti bolognese","Spaghettis bolognaise"],["spaghetti carbonara","Spaghettis carbonara"],
  ["lasagna","Lasagnes"],["quiche","Quiche"],["risotto","Risotto"],["fried rice","Riz sauté"],
  ["caesar salad","Salade César"],["mixed salad","Salade composée"],["couscous with vegetables","Couscous aux légumes"],
  ["croissant","Croissant"],["pancakes","Pancakes"],["crepes","Crêpes"],["chocolate cake","Gâteau au chocolat"],
  ["ice cream","Glace"],["a cookie","Cookie"],["coffee","Café"],
  ["an empty plate or a non food object",null]
];

function pixels522(rgba){
  const n=224*224;
  if(rgba.length!==4*n)throw Error("pixels");
  const mean=[.48145466,.4578275,.40821073],sd=[.26862954,.26130258,.27577711];
  const values=new Float32Array(3*n);
  for(let c=0;c<3;c++)for(let i=0;i<n;i++)values[c*n+i]=(rgba[4*i+c]/255-mean[c])/sd[c];
  return values;
}
function normalized522(vector){
  let sum=0;
  for(const x of vector)sum+=x*x;
  if(!Number.isFinite(sum)||sum<=0)throw Error("vector");
  const scale=1/Math.sqrt(sum);
  return Float32Array.from(vector,x=>x*scale);
}
function rank522(vector,labels){
  const unit=normalized522(vector);
  const scores=labels.map((v,i)=>{
    if(v.length!==unit.length)throw Error("dimensions");
    let score=0;
    for(let k=0;k<v.length;k++)score+=unit[k]*v[k];
    return {name:dishes[i][1],score};
  }).sort((a,b)=>b.score-a.score);
  if(!scores[0]?.name)return [];
  return scores.filter(x=>x.name).slice(0,5).map(x=>x.name);
}
const status=message=>self.postMessage({message});
let last=-1;
const options={device:"wasm",dtype:"q8",progress_callback:event=>{
  if(event.status==="progress" && event.file?.endsWith(".onnx")){
    const n=Math.floor(event.progress);
    if(Number.isFinite(n)&&last!==n){
      last=n;
      status((event.file.includes("text")?"Vocabulaire":"Reconnaissance visuelle")+" · "+n+" %");
    }
  }
}};
async function vocabulary(){
  // Only public text embeddings are cached. Never cache image data or results.
  const key=new URL("./labels-clip-v522.json",self.location.href).href;
  let cache;
  try{
    cache=await caches.open("meal-labels-v522");
    const saved=await (await cache.match(key))?.json();
    if(saved?.length===dishes.length && saved.every(x=>x.length===512))return saved.map(normalized522);
  }catch{}
  status("Préparation du vocabulaire…");
  const tokenizer=await AutoTokenizer.from_pretrained(MODEL);
  const model=await CLIPTextModelWithProjection.from_pretrained(MODEL,options);
  const labels=[];
  try{
    for(let i=0;i<dishes.length;i+=6){
      const prompts=dishes.slice(i,i+6).map(([name])=>"a food photograph of "+name);
      const inputs=tokenizer(prompts,{padding:true,truncation:true});
      const {text_embeds:t}=await model(inputs);
      const d=t.dims[1];
      for(let j=0;j<prompts.length;j++)labels.push(normalized522(t.data.subarray(j*d,(j+1)*d)));
      status("Préparation des plats · "+labels.length+" / "+dishes.length);
    }
  }finally{await model.dispose();}
  try{await cache?.put(key,new Response(JSON.stringify(labels.map(v=>Array.from(v)))));}catch{}
  return labels;
}
let labels,vision;
self.onmessage=async({data})=>{
  try{
    if(!labels)labels=await vocabulary();
    if(!vision){
      status("Chargement de la reconnaissance visuelle…");
      vision=await CLIPVisionModelWithProjection.from_pretrained(MODEL,options);
    }
    status("Recherche du plat sur ton appareil…");
    const pixel_values=new Tensor("float32",pixels522(data),[1,3,224,224]);
    const {image_embeds}=await vision({pixel_values});
    self.postMessage({choices:rank522(image_embeds.data,labels)});
  }catch{self.postMessage({failed:true});}
};
