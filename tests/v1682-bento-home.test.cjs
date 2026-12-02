const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const seg=html.slice(html.indexOf('/* ===== v16.82 หน้าภาพรวมแบบ Bento'),html.indexOf('async function dvRender(){'));
function ctx(view){const store={};if(view)store['9d-home']=view;const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 const P=[{id:'sp-1',code:'AAA260001',name:'งาน 1',accountId:'acc-s@x',listApproval:'approved',createdAt:'2026-11-20T03:00:00Z',pstat:{s:'active'}},
  {id:'sp-2',code:'AAA260002',name:'งาน 2',accountId:'acc-s@x',listApproval:'approved',createdAt:'2026-11-01T03:00:00Z',pstat:{s:'won',at:'2026-11-25T03:00:00Z'}},
  {id:'sp-3',code:'AAA260003',name:'งาน 3',accountId:'acc-s@x',listApproval:'pending',createdAt:'2026-11-30T03:00:00Z'}];
 const g={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},M:{profile:{email:'e@x',name:'Satit T'},isApprover:true},DV:{days:30},Hd:['SATIT','NUTSARUN'],SUBST:{recv:{z:'E'}},STEPCOL:{recv:'#2B5FB4'},TS:{},
  mIsEng:()=>true,mPStat:p=>p.pstat?.s||'active',mSubOf:()=>({sub:'recv',days:3,over:false}),mApprovedAt:p=>p.createdAt,dvCityEng:p=>p.id==='sp-1'?1:-1,mCardName:()=>({label:'รับงานแล้ว'}),
  dvTodayData:()=>({wait:[1,2],over:[1],top:[{p:P[0],b:{sub:'recv',days:3,over:true}}]}),mEsc:esc,dvNum:String,dvTH:d=>d,dvTH2:d=>d,dvDay:ms=>new Date(ms+252e5).toISOString().slice(0,10),dvToday:()=>'2026-12-02',dvAgo:()=>'1 วัน',dvTitle:n=>n[0]+n.slice(1).toLowerCase(),mentList:()=>[],mentLink:()=>'#',dvRender(){g.rendered=(g.rendered||0)+1}};
 const keys=Array.from({length:30},(_,i)=>new Date(Date.parse('2026-11-03')+i*864e5).toISOString().slice(0,10));
 const f=new Function(...Object.keys(g),seg+';return{BD,dvBento,bdData,bdCalHtml,bdNtHtml,bdView:typeof window!=="undefined"?null:null}');
 global.window=global.window||{};const r=f(...Object.values(g));return{...r,g,P,keys,store}}
test('ค่าเริ่มต้นเป็นมุมมอง Bento และจำมุมมองเดิมได้',()=>{assert.equal(ctx().BD.view,'bento');assert.equal(ctx('classic').BD.view,'classic');const c=ctx();window.bdView('classic');assert.equal(c.store['9d-home'],'classic');assert.equal(c.g.rendered,1)});
test('สรุปตัวเลขจากข้อมูลจริง: กำลังทำ / ปิด WIN / รออนุมัติ / งานต่อ Engineer',()=>{const c=ctx(),D=c.bdData({projects:c.P,accounts:[{id:'acc-s@x',name:'Sales A'}]},c.keys,true);
 assert.equal(D.act.length,1);assert.equal(D.closed.length,1);assert.equal(D.pend.length,1);assert.equal(D.nWon,1);assert.equal(D.nNew,2);assert.deepEqual(D.byEng.map(x=>x.c),[0,1]);assert.equal(D.latest[0].code,'AAA260003')});
test('หน้า Bento มี Hero · ทีม · อายุงาน · ผลงาน · สถิติ · งานที่ควรตาม · รออนุมัติ · ปฏิทิน · งานล่าสุด · แจ้งเตือน',()=>{const c=ctx(),h=c.dvBento({projects:c.P,accounts:[]},c.keys,'30 วันล่าสุด',true,'<header class="dv-head"><div></div><div class="dv-ctrl"><button type="button" class="dv-new" onclick="dvNew()">x</button><div class="dv-seg"></div></div></header>');
 for(const k of ['bd-hero','bd-mem','bd-data','bd-imp','bd-stat','bd-focus','bd-pro','bd-cal','bd-last','bd-notes','bd-bar'])assert.ok(h.includes(k),k);
 assert.ok(!h.includes('class="dv-new"'),'ไม่มีปุ่มส่งคำขอซ้ำ');assert.match(h,/AAA260001/);assert.match(h,/รายละเอียดเพิ่มเติม/)});
test('ปฏิทิน: วันอนาคตกดไม่ได้ และมีจุดตามจำนวนความเคลื่อนไหว',()=>{const c=ctx();c.bdData({projects:c.P,accounts:[]},c.keys,true);c.BD.ev={'2026-11-30':[{k:'new'}]};const h=c.bdCalHtml();assert.match(h,/disabled><small>[^<]+<\/small><b>3<\/b>/);assert.match(h,/<b>30<\/b><span class="bd-dots"><i><\/i><\/span>/)});
test('หน้าภาพรวมสลับมุมมองได้ และกลับไปมุมมองเดิมแล้วยังมีกล่องวันนี้',()=>{assert.match(html,/BD\.view==="bento"\?\(\(\)=>\{try\{return dvBento\(st,keys,rl,staff,head\)\}/);assert.match(html,/host\.classList\?\.toggle\("bd-on",BD\.view==="bento"\);bdGlass\(\)/);assert.match(html,/onclick="bdView\('classic'\)">มุมมองเดิม/)});
