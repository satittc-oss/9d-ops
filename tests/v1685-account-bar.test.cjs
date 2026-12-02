const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
test('แถบบัญชีด้านบนสร้างจาก obPaint: สถานะ · ผู้ใช้ · บทบาท · ปุ่มทางลัดทรงเม็ดยา',()=>{assert.match(html,/ obPaint\(pr\);/);const f=html.slice(html.indexOf('function obPaint('),html.indexOf('function pwaSlot('));
 for(const k of ['ob-st','ob-user','ob-role','dash-open','All Projects List','pwa-slot ob-pwa','dvBackupNow()','mLogoutNow()','aria-label="ออกจากระบบ"'])assert.ok(f.includes(k),k);assert.ok(!f.includes(' · <a'),'ไม่มีตัวคั่น · แบบเดิม')});
test('เว้นซ้ายตามความกว้างเมนูข้างจริง และไม่มีเส้นคู่ใต้แถบ',()=>{assert.match(html,/function obPad\(\)/);const css=html.slice(html.indexOf('<style id="v1685">'));assert.match(css,/\.offline-notice\.ob2::after\{display:none!important\}/);assert.match(css,/body\.ui-glass \.topbar\{border-top:0!important\}/)});
test('ปุ่ม "แอปบนมือถือ" ในแถบใหม่เป็นชิป',()=>{assert.match(html,/el\.classList\.contains\("ob-pwa"\)\?`<a href="#" class="ob-chip"/)});
