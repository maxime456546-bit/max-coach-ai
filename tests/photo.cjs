// node tests/photo.cjs · Local simulation, no model download or network.
const assert=require("node:assert/strict");
const read=file=>require("node:fs").readFileSync(require("node:path").join(__dirname,"..",file),"utf8");
const html=read("index.html"),worker=read("meal-vision-v522.js");
const app=html.split("<script>").find(s=>s.includes("function cropMeal522")).split("</script>")[0];
const {crop,line}=new Function(app.slice(0,app.indexOf("(()=>{"))+
  "\nreturn {crop:cropMeal522,line:mealLine522};")();
assert.deepEqual(crop(960,720),{x:120,y:0,side:720});
for(const [w,h] of [[720,960],[960,720],[500,500]]){
  for(const x of [0,w/2,w])for(const y of [0,h/2,h]){
    const r=crop(w,h,{x,y,zoom:.48});
    assert.ok(r.x>=0&&r.y>=0&&r.x+r.side<=w&&r.y+r.side<=h);
  }
}
assert.equal(line("Œufs durs",2,"unité"),"2 œufs durs");
assert.equal(line("Huile d’olive",5.5,"g"),"5,5 g d’huile d’olive");
assert.throws(()=>line("Riz cuit",NaN,"g"));
assert.throws(()=>line(" ",1,"unité"));
const messages=[],scope={location:{href:"https://example.test/worker.js"},postMessage:x=>messages.push(x)};
const mocks={
  self:scope,env:{backends:{onnx:{wasm:{}}}},
  AutoTokenizer:{from_pretrained:async()=>texts=>({texts})},
  CLIPTextModelWithProjection:{from_pretrained:async()=>Object.assign(async({texts})=>{
    const data=new Float32Array(texts.length*512);
    texts.forEach((s,i)=>data[i*512+(s.endsWith("white rice")?1:0)]=1);
    return {text_embeds:{dims:[texts.length,512],data}};
  },{dispose:async()=>{}})},
  Tensor:class{constructor(type,values,shape){assert.deepEqual(shape,[1,3,224,224]);assert.equal(values.length,3*224*224);}},
  CLIPVisionModelWithProjection:{from_pretrained:async()=>async()=>{
    const data=new Float32Array(512);data[1]=1;return {image_embeds:{data}};
  }}
};
const {pixels,rank,dishes}=new Function(...Object.keys(mocks),worker.slice(worker.indexOf("const MODEL="))+
  "\nreturn {pixels:pixels522,rank:rank522,dishes};")(...Object.values(mocks));
const image=new Uint8ClampedArray(224*224*4);
image[0]=255;
assert(pixels(image)[0]>1 && pixels(image)[224*224]<0);
assert.throws(()=>pixels([]));
assert.deepEqual(rank([0,1],dishes.map(d=>d[1]?[1,0]:[0,1])),[]);
assert.equal(new Set(dishes.map(d=>d[1])).size,dishes.length);

async function test(){
  await scope.onmessage({data:image});
  const result=messages.at(-1);
  assert.equal(result.choices[0],"Riz blanc cuit");
  assert.equal(result.choices.length,5);
  await scope.onmessage({data:[]});
  assert.equal(messages.at(-1).failed,true);
  let reader,instance,requests=0,events=0,revoked=0;
  const all=[],observations=[];
  function el(tag,textContent="",className=""){
    const node={tag,textContent,className,style:{},children:[],classList:{toggle(){}},
      setAttribute(k,v){this[k]=v},removeAttribute(){},addEventListener(){},
      prepend(...children){this.children.unshift(...children)},append(...children){this.children.push(...children)},
      get childElementCount(){return this.children.length},replaceChildren(...kids){this.children=kids},
      get valueAsNumber(){return Number(this.value)},reportValidity(){return this.valueAsNumber>0},
      focus(){},scrollIntoView(){},before(){},dispatchEvent(){events++},
      getContext(){return {drawImage(){},getImageData(){return {data:image}}}}
    };all.push(node);return node;
  }
  const nodes={meal:el("textarea"),page:el("div"),nutritionResult:{hidden:true}};
  nodes.meal.value="1 banane";
  const deps={
    el,$:id=>nodes[id]??=el("div"),user:{id:"demo"},busy:false,
    URL:{createObjectURL:()=>"blob:preview",revokeObjectURL:()=>revoked++},
    Image:class{constructor(){this.naturalWidth=960;this.naturalHeight=720;reader=this;}async decode(){} removeAttribute(){}},
    MutationObserver:class{constructor(fn){this.fn=fn}observe(node,opts){observations.push({fn:this.fn,node,opts})}},document:{head:el("head")},window:el("window"),
    Worker:class{constructor(path){assert.equal(path,"./meal-vision-v522.js");instance=this;}
      postMessage(data){requests++;assert.equal(data,image);} terminate(){this.stopped=true;}},
    setTimeout:()=>0,clearTimeout(){},Event:class{}
  };
  new Function(...Object.keys(deps),app)(...Object.values(deps));
  const exits=observations.filter(o=>o.node===nodes.dashboard||o.node===nodes["page-nutrition"]);
  assert.equal(exits.length,2);
  for(const {opts} of exits){
    assert(!opts.subtree,"photo controls must never trigger their own cleanup");
    assert.deepEqual(opts.attributeFilter,["hidden"]);
  }
  nodes["page-nutrition"].hidden=true;
  exits[0].fn();
  nodes["page-nutrition"].hidden=false;
  const find=name=>all.find(n=>n.textContent===name);
  const files=all.filter(n=>n.type==="file");
  assert.equal(files.length,2);
  assert.equal(files[0].capture,"environment");
  files[1].files=[{size:1024,type:"image/jpeg"}];files[1].onchange();
  await Promise.resolve();
  assert.equal(revoked,1);
  assert.equal(requests,0);
  find("Identifier le plat").onclick();assert.equal(requests,1);
  instance.onmessage({data:result});
  find("Riz blanc cuit").onclick();
  find("Ajouter au repas").onclick();
  assert.equal(events,0);
  all.filter(n=>n.type==="number").at(-1).value="150";
  find("Saisie manuelle").onclick();
  all.filter(n=>n.type==="text").at(-1).value="Poulet cuit";
  all.filter(n=>n.type==="number").at(-1).value="120";
  find("Ajouter au repas").onclick();
  assert.equal(nodes.meal.value,"1 banane + 150 g de riz blanc cuit + 120 g de poulet cuit");
  assert.equal(events,1);assert(instance.stopped);
  files[0].files=files[1].files;files[0].onchange();await Promise.resolve();
  find("Identifier le plat").onclick();instance.onerror();
  assert(instance.stopped);assert.equal(find("Identifier le plat").disabled,false);
  find("Identifier le plat").onclick();
  assert(!instance.stopped);
  nodes["page-nutrition"].hidden=true;
  exits[1].fn();
  assert(instance.stopped);
  assert.equal(nodes.meal.value,"1 banane + 150 g de riz blanc cuit + 120 g de poulet cuit");
  console.log("Photo OK · "+(dishes.length-1)+" choix, portions, erreurs et brouillon");
}
test().catch(error=>{console.error(error);process.exitCode=1;});
