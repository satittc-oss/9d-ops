const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=html.indexOf('/* ===== v16.81 อนุมัติแล้วแต่ยังไม่มี Channel'),b=html.indexOf('window.dvMakeChan=');
const seg=html.slice(a,b);
function load(apv,track={}){const M={cache:{track:{7:track}}},CFG={autoChannelSince:'2026-10-16T00:00:00+07:00'};
 const f=new Function('M','CFG','mApproverOf','mIsMe','pnlTime',seg+';return mChanWhy;');
 return f(M,CFG,async()=>apv,x=>!!x&&x.email==='me@x',()=>'1 ธ.ค.');}
const P={id:'sp-7',listItemId:7,listApproval:'approved',createdAt:'2026-12-02T03:00:00Z'};
test('อนุมัติโดยคนอื่น → บอกว่ารอใคร และไม่ใช่ "ฉัน"',async()=>{const w=await load({name:'Nutsarun K.',email:'n@x',how:'Microsoft Lists'})(P);assert.equal(w.k,'wait');assert.equal(w.me,false);assert.match(w.t,/รอ Nutsarun K\. สร้าง Channel/);assert.match(w.t,/Microsoft Lists/)});
test('ฉันเป็นคนอนุมัติ → me=true ให้กดสร้างได้',async()=>{const w=await load({name:'Me',email:'me@x',how:'เว็บ 9D'})(P);assert.equal(w.me,true)});
test('สร้างอัตโนมัติล้มเหลว → แสดงข้อผิดพลาด',async()=>{const w=await load({name:'N',email:'n@x',how:'x'},{autoChanErr:'403 Forbidden',autoChanAt:'2026-12-02T04:00:00Z'})(P);assert.equal(w.k,'err');assert.match(w.t,/403 Forbidden/)});
test('ไม่พบผู้อนุมัติ / งานเก่า / มี Channel แล้ว',async()=>{assert.equal((await load(null)(P)).k,'nobody');assert.equal((await load(null)({...P,createdAt:'2026-01-01T00:00:00Z'})).k,'old');assert.equal(await load(null)({...P,channelId:'c1'}),null);assert.equal(await load(null)({...P,listApproval:'pending'}),null)});
test('ปุ่มสร้างเรียก action channel และแสดงเฉพาะคนที่อนุมัติ',()=>{assert.match(html,/dvPost\(\{action:"channel",projectId:pid/);assert.match(html,/let can=w\.me&&\(M\.role==="admin"\|\|M\.role==="engineer"\)/)});
