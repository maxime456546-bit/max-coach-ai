// Deploy rest-timer with verify_jwt=false. User requests are verified via Auth.
// Cron presents a random, single-use ticket, claimable only after the deadline.
import webpush from "npm:web-push@3.6.7";
const url=Deno.env.get("SUPABASE_URL")!;
const role=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const origin="https://maxime456546-bit.github.io";
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Cache-Control":"no-store"};
const reply=(x:unknown,status=200)=>Response.json(x,{status,headers});
const uuid=(x:unknown)=>typeof x==="string"&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x);
async function rpc(p:unknown){
 const r=await fetch(url+"/rest/v1/rpc/rest525_api",{method:"POST",headers:{apikey:role,Authorization:"Bearer "+role,"Content-Type":"application/json"},body:JSON.stringify({p})});
 if(!r.ok)throw Error("queue");
 return r.json();
}
function valid(s:any){
 if(!s||typeof s.endpoint!=="string"||s.endpoint.length>2048)return false;
 const u=new URL(s.endpoint);
 return u.protocol==="https:"&&!u.port&&!u.username&&!u.password&&
 ["web.push.apple.com","fcm.googleapis.com","updates.push.services.mozilla.com"].includes(u.hostname)&&
 /^[\w-]{87}$/.test(s.keys?.p256dh)&&/^[\w-]{22}$/.test(s.keys?.auth);
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return reply({},405);
 try{
  const raw=await req.text();
  if(raw.length>4096)return reply({},413);
  const x=JSON.parse(raw);
  if(uuid(x.ticket)){
    const job=await rpc({op:"claim",ticket:x.ticket});
    if(!job||!valid(job.subscription))return reply({});
    const push=webpush.generateRequestDetails(job.subscription,JSON.stringify({type:"rest525"}),{
      TTL:20,urgency:"high",vapidDetails:{subject:origin,...job.keys}
    });
    const result=await fetch(push.endpoint,{method:"POST",redirect:"error",headers:push.headers,body:push.body,signal:AbortSignal.timeout(7000)});
    await result.body?.cancel();
    return reply({ok:result.ok},result.ok?200:502);
  }
  const authorization=req.headers.get("authorization")||"";
  if(!authorization.startsWith("Bearer "))return reply({},401);
  const auth=await fetch(url+"/auth/v1/user",{headers:{apikey:role,authorization}});
  if(!auth.ok)return reply({},401);
  const uid=(await auth.json()).id;
  if(!uuid(uid))return reply({},401);
  if(x.op==="key")return reply({key:await rpc({op:"key",keys:webpush.generateVAPIDKeys()})});
  if(!uuid(x.device)||!Number.isSafeInteger(x.version)||Math.abs(x.version-Date.now())>3600000)return reply({},400);
  const base={uid,device:x.device,version:x.version};
  if(x.op==="cancel")return reply({ok:await rpc({...base,op:"cancel"})});
  if(x.op!=="arm"||!valid(x.subscription)||!(x.seconds>=1&&x.seconds<=120))return reply({},400);
  return reply({ok:await rpc({...base,op:"arm",seconds:x.seconds,subscription:{endpoint:x.subscription.endpoint,keys:{auth:x.subscription.keys.auth,p256dh:x.subscription.keys.p256dh}}})});
 }catch{return reply({error:"Minuteur indisponible"},503);}
});
