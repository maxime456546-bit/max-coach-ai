const assert=require("node:assert/strict");
const vm=require("node:vm");
const html=require("node:fs").readFileSync(__dirname+"/../index.html","utf8");
const part=(a,b)=>{
 const i=html.indexOf(a),j=html.indexOf(b,i);
 assert(i>=0&&j>i,a);
 return html.slice(i,j);
};
const target=new Function(part("function seriesTarget76","function gym524(")+"return seriesTarget76")();
assert.deepEqual(target(1,2),{reached:false,nextTarget:3});
assert.deepEqual(target(2,2),{reached:true,nextTarget:3});
assert.deepEqual(target(3,2),{reached:true,nextTarget:4});
assert.deepEqual(target(30,29),{reached:true,nextTarget:null});

async function history(){
 const pending=[], writes=[], boxes={};
 const el=(_,text)=>({text,buttons:[],children:[],isConnected:true,
   appendChild(node){this.children.push(node)},replaceChildren(){this.children=[]}});
 const $=id=>boxes[id]??=el();
 const db={from(){
   const write={};
   return {select(){return this},order(){return this},
     eq(k,v){write[k]=v;return this},
     limit(){return new Promise(resolve=>pending.push(resolve))},
     update(){write.op="edit";return this},delete(){write.op="delete";return this},
     get data(){writes.push(write);return [{id:write.id}]}
   };
 }};
 const env=vm.createContext({user:{id:"A"},db,el,$,profile:null,confirm:()=>true,
   read:async q=>(await q).data,editNumberV3:(_,v)=>v,
   addButton:(node,label,fn)=>node.buttons.push(fn),drawWeight(){}});
 vm.runInContext(part("let progressRequest76","function drawWeight(")+
   part("function attachProgress76","// DETECTION DES EXERCICES"),env);
 const load=env.loadProgress;
 const row=id=>({id,user_id:"A",weight:72,created_at:"2026-03-01T10:00:00Z"});
 const earlier=load(),later=load();
 pending[1]({data:[row("visible")]});await later;
 pending[0]({data:[row("stale")]});await earlier;
 assert.equal(pending.length,2);
 env.loadProgress=async()=>{};
 const [edit,remove]=$("progressHistory").children[0].buttons;
 await edit();await remove();
 assert.deepEqual(writes,["edit","delete"].map(op=>({op,id:"visible",user_id:"A"})));
 const old=load();
 env.user={id:"B"};
 $("progressHistory").replaceChildren();
 pending[2]({data:[row("other")]});await old;
 assert.equal($("progressHistory").children.length,0);
 await assert.rejects(remove,/indisponible/);
 assert.equal(writes.length,2);
}
history().then(()=>console.log("Mesures et objectifs de séries OK"));
