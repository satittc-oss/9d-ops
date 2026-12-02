const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const seg=html.slice(html.indexOf('var DV_CHART_ID='),html.indexOf('function dvTip('));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function lib(view){const g={mEsc:esc,dvNum:String,dvTH:x=>x,dvToday:()=>'2026-12-02'};if(view)g.BD={view};return new Function(...Object.keys(g),seg+';return{dvLine,dvCols}')(...Object.values(g))}
test('กราฟรายวัน ≤ 62 จุด เป็นแท่งทรงเม็ดยา มีป้ายค่าสูงสุดและวันล่าสุด',()=>{const c=lib('bento'),pts=[{d:'2026-11-30',v:4},{d:'2026-12-01',v:10},{d:'2026-12-02',v:2}],h=c.dvLine(pts,600);
 assert.match(h,/class="dv-cols"/);assert.equal((h.match(/class="dv-bar dv-col/g)||[]).length,3);assert.match(h,/dv-col pk[^>]*>[\s\S]*?<b class="">10<\/b>/);assert.match(h,/dv-col last[^>]*>[\s\S]*?<b class="">2<\/b>/);assert.match(h,/<b>16<\/b> ข้อความ/);assert.doesNotMatch(h,/NaN|undefined/)});
test('มุมมองเดิม หรือจุดมากกว่า 62 ยังเป็นกราฟเส้น',()=>{const pts=Array.from({length:3},(_,i)=>({d:'2026-12-0'+(i+1),v:i}));assert.match(lib('classic').dvLine(pts,600),/class="dv-line ws-line"/);const many=Array.from({length:70},(_,i)=>({d:'2026-10-'+String(i%28+1).padStart(2,'0'),v:i}));assert.match(lib('bento').dvLine(many,600),/class="dv-line ws-line"/)});
test('โดนัทปลายมนเว้นช่องในธีมใหม่',()=>{assert.match(html,/if\(rc&&multi\)\{gap=6;cap=SW;dash=Math\.max\(\.01,len-gap-cap\)/);assert.match(html,/stroke-linecap="round"/)});
test('ตัวเลือก/แท็บทุกหน้าใช้แผ่นสีหลักแบบวันที่เลือกในปฏิทิน และหลอดวัดแบบแบ่งช่องปลายมน',()=>{const css=html.slice(html.indexOf('<style id="v1686">'));for(const k of ['.dv-seg,.dataset-switch,.settings-tabs,.bo-nav,.dv-utabs','[aria-selected="true"]','.dv-sbr .bar{gap:4px!important','.workload-track>span','.dv-bt i{'])assert.ok(css.includes(k),k)});
