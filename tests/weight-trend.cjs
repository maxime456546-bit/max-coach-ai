const assert=require('node:assert/strict'),html=require('fs').readFileSync('index.html','utf8');
const {weightTrend13,snapshots519}=new Function("localDate",html.slice(html.indexOf("function snapshots519("),html.indexOf("function trend519("))+"return {weightTrend13,snapshots519}")(d=>d.toISOString().slice(0,10));
const date=i=>new Date(Date.UTC(2025,2,31-i)).toISOString().slice(0,10);
const rows=Array.from({length:92},(_,i)=>({date:date(i),weight:80-i*.02})).reverse();
const trend=(a,n=30)=>weightTrend13(a,n,date(0));
assert.equal(trend([]).rate,null);
assert.equal(trend(rows.slice(-2)).rate,null);
assert.equal(trend(rows.slice(-10)).rate,null);
for(const period of [7,30,90]){
 const r=trend(rows,period);
 assert.equal(r.n,period);
 assert.ok(Math.abs(r.rate-.14)<1e-8);
 assert.equal(r.fit.length,period);
}
assert.equal(trend(rows.map(r=>({...r,weight:75}))).rate,0);
assert.ok(trend(rows.map(r=>({...r,weight:160-r.weight}))).rate<0);
assert.equal(trend(rows.filter((_,i)=>i<67||i>85)).rate,null);
assert.equal(trend(rows.slice(0,-12)).age,12);
assert.equal(trend(rows.slice(0,-12),7).n,0);
assert.ok(Math.abs(trend([...rows.slice(0,-1),{date:date(0),weight:110}]).rate-.14)<1e-8);
assert.deepEqual(snapshots519([{created_at:"2025-03-20T14:00Z",weight:70},{created_at:"2025-03-20T10:00Z",weight:71},{created_at:"2025-03-22",weight:0}]).map(x=>x.weight),[70]);
