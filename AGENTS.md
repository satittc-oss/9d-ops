# AGENTS.md — 9D Integrated Operations (9d-ops)

คู่มือสำหรับ AI coding agent (Codex / Claude / อื่น ๆ) ที่จะแก้ repo นี้ต่อ · อ่านให้จบก่อนแก้โค้ด

## ภาพรวม
- เว็บแอปของ Nine Distribution: รับ Service Request จากเซลส์ → อนุมัติ → สร้าง Teams Private Channel อัตโนมัติ → ติดตามสถานะ/ขั้นตอนงาน + ยืมสินค้า, งานเซอร์วิส (AEM/CommScope), ใบเสนอราคานอกระบบ ERP, สต็อก Demo (สแกนบาร์โค้ด/ฉลาก)
- ข้อมูลทั้งหมดอยู่ใน Microsoft 365 ของบริษัท (SharePoint Lists + Teams) — ไม่มี backend ของตัวเอง เบราว์เซอร์เรียก Microsoft Graph / SharePoint REST ตรงด้วยบัญชีของผู้ใช้ (OAuth PKCE, delegated)
- โฮสต์: GitHub Pages จาก branch `main` / root → https://satittc-oss.github.io/9d-ops/ (push แล้วขึ้นเว็บเองใน 1–2 นาที)

## ไฟล์
| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | **ซอร์สหลัก (ไฟล์เดียว ~1 MB)** — React app ที่ build แล้ว + โค้ด 9D ทั้งหมด (สคริปต์ inline ก้อนที่ 3) + CSS ต่อท้ายเป็น `<style id="v16xx">` ก่อน `</body>` |
| `city.html` | เมืองจำลอง 3 มิติ (เลิกแสดงในเมนูตั้งแต่ v16.70 — เก็บไฟล์ไว้เฉย ๆ) |
| `vendor/scan/` | ตัวสแกนโฮสต์เอง (v16.70): ZXing-C++ wasm (`zxing-reader.js` + `zxing_reader.wasm`, zxing-wasm 3.1.6) · Tesseract.js 5.1.1 (`tesseract.min.js`, `worker.min.js`, core LSTM/SIMD) · `lang/eng.traineddata.gz` (4.0.0_best_int) — อัปเดตต้องเปลี่ยน `?v=` ใน `scanLib` |
| `version.json` | `{"v":"v16.xx"}` ต้องตรงกับ `M_VER` ใน index.html เสมอ — หน้าที่เปิดค้างใช้ไฟล์นี้เช็กว่ามีเวอร์ชันใหม่ |
| `sw.js`, `manifest.webmanifest`, ไอคอน | PWA (ติดตั้งเป็นแอป) — แก้ไอคอน/manifest ให้เปลี่ยนชื่อ cache `C` ใน sw.js |
| `README.md` | บันทึกการเปลี่ยนแปลงแต่ละเวอร์ชัน (ภาษาไทย) |

**ไม่มีขั้นตอน build** — แก้ `index.html` ตรง ๆ (ซอร์สแยกไฟล์เดิมไม่ได้อยู่ใน repo และเก่ากว่า index.html แล้ว อย่าพยายามสร้างใหม่จากที่อื่น)

## วิธีหาโค้ดใน index.html
- โค้ด 9D ใช้ prefix: `m*` = ชั้นข้อมูล/Microsoft 365 (เช่น `mLoad`, `mState`, `mProject`, `mSaveTrack`, `mRun`, `mChannel`, `mSubmit`, `mDecide`), `dv*` = หน้าจอ/แดชบอร์ด (เช่น `dvRender`, `dvProjectsPage`, `dvStatusPage`, `dvQuotesPage`, `dvNav`), `qt*` = ใบเสนอราคา, `pv*` = ร่างคำขอในเครื่อง (localStorage)
- ค้นด้วยคอมเมนต์เวอร์ชัน เช่น `/* v16.28` — ทุกการแก้ใหม่ให้ใส่คอมเมนต์ภาษาไทยสั้น ๆ ขึ้นต้นด้วยเลขเวอร์ชันแบบเดียวกัน
- สคริปต์หลักเป็นสโคปเดียว (ไม่ใช่ global) — ฟังก์ชันที่ถูกเรียกจาก `onclick` ใน HTML ต้องประกาศเป็น `window.xxx=`
- หน้าใหม่: เพิ่มใน `dvNav` (รายการ `want` + `dvNavIcon`) และใน `dvRender` (`if(DV.page==="...")`)
- ตรวจ syntax ก่อน commit: ดึงสคริปต์ inline ก้อนใหญ่ออกมาแล้ว `node --check`

## ข้อมูลใน SharePoint (ไซต์ ninedistribution.sharepoint.com/sites/KendoProject)
- **All Projects List** (`CFG.listId` 29246322-232d-426e-a572-92c388bd379d): 1 รายการ = 1 คำขอ/โครงการ · คอลัมน์ไทยใช้ internal name (ดู `M.cols` / `mF(f,"key")`) · `RequestStatus` = Approved / Reject / ว่าง (= รอพิจารณา)
- **9D Project Tracking**: ข้อมูลเสริมของเว็บ แยกตาม `ProjectItemId`
  - `0` = settings ของทีม (`mSaveSettings`)
  - `> 0` = ข้อมูลติดตามของรายการนั้น (Payload JSON) — เขียนผ่าน `mSaveTrack` เท่านั้น และ**ฟิลด์ใหม่ต้องเพิ่มในอาร์เรย์ `keep` ใน `mSaveTrack`** ไม่งั้นจะหายตอนบันทึกครั้งถัดไป
  - `< 0` (= −เลขรายการ) = แถวบันทึกแบบเพิ่มอย่างเดียว: สถานะ `{s}`, ขั้นตอน `{sub}`, ประวัติอนุมัติ `{d}` (approved / rejected / reopened / cancelled)
  - `-9000000000` presence (ตำแหน่ง Engineer) · `-9100000000` flow-index · `-9200000000` inbox จาก Power Automate · `-9300000000` ประวัติการลบโครงการ
- **9D Product Loans**: List จำกัดสิทธิ์เฉพาะ Engineer · **9D Quotations** (v16.37): ทุกบทบาทรวม Viewer สร้าง/แก้ของตัวเอง; Admin จัดการทั้งหมด · ต้องให้ Admin กดตั้งค่าสิทธิ์ก่อน (ReadSecurity/WriteSecurity=2, กลุ่มผู้ใช้ Contribute, Owners/Admin Full Control เฉพาะ List) · เจ้าของอ้างอิง AuthorLookupId จาก SharePoint ไม่เชื่อข้อมูลเจ้าของใน DocJson
- ไซต์ `/sites/9deng`: List งานเซอร์วิส AEM และ CommScope Certifications
- Power Automate flow "9D Teams hashtag sync" (บัญชี Satit) อ่าน Teams ทุกชั่วโมงแล้วเขียนแถว inbox — เว็บแปลง #แฮชแท็กจาก inbox (`mInboxMerge`)

## กติกาที่ต้องทำตาม
1. **ห้ามแก้ข้อมูลจริง / สิทธิ์ / โครงสร้าง List ใน SharePoint หรือ Teams** ระหว่างพัฒนา — ทดสอบด้วยการจำลอง (mock) เท่านั้น การสร้าง List/คอลัมน์ใหม่ให้เกิดจากปุ่มบนเว็บที่ผู้ใช้กดเอง
2. **ห้าม commit อีเมลพนักงาน, token, รหัสผ่าน** — repo เป็น public · รายชื่อผู้อนุมัติ/แอดมินเก็บเป็น SHA-256 ของอีเมล (`approverHashes`, `adminHashes`)
3. ทุก release: เพิ่ม `M_VER` (เช่น v16.31 → v16.32) + แก้ `version.json` ให้ตรง + เพิ่มหัวข้อใน `README.md`
4. โค้ดที่สลับตัวแปร `PV` ชั่วคราว (`mRun`, การบันทึกร่าง, `mSubmit`) ต้องอยู่ใต้คิว `mPvLock()` — เคยทำให้ Channel ถูกสร้างซ้ำและข้อความโพสต์ผิดงาน (v16.28)
5. การสร้าง Teams Channel ต้องผ่าน `mChannel` (มีกันซ้ำ: in-flight map, `chanClaim`, อ่าน `mTrackFresh`)
6. ข้อความภาษาไทยทั้งหมดบนหน้าเว็บ · มือถือใช้งานได้ (ช่องกรอกตัวอักษร ≥16px, จอ ≤680px มีแถบเมนูล่าง)
7. CSS ใหม่ใส่เป็น `<style id="v16xx">` ก่อน `</body>` ตัวสุดท้าย และ scope ด้วย class ของฟีเจอร์นั้น
8. Repo ต้องเป็น **public** และ GitHub Pages ต้องเปิด (Settings → Pages → main / root) — ถ้าเปลี่ยนเป็น private บนบัญชีฟรี เว็บจะหาย

## ฟีเจอร์ v16.37
- `settings.sidebarOrder` เก็บ key เมนูร่วมทั้งทีม; อย่าหาเมนูภาพรวมด้วย index เพราะ Admin ย้ายได้
- `settings.quoteAccess` เป็นหลักฐานว่าตั้งค่า List ใบเสนอราคาจากปุ่มครบแล้ว; อย่าขยายสิทธิ์ระหว่างเปิดหน้า/บันทึกปกติ
- ตั้งค่า ACL ใบเสนอราคาใช้ `mQtAdminSP` / token `spadmin` (SharePoint delegated AllSites.FullControl) หลังผู้ดูแลกดยืนยันเท่านั้น; อย่ารวม Graph กับ SharePoint scopes ใน authorize เดียว และ callback ต้องเก็บ token ไว้ตาม resource ให้ถูก
- `channelArchive` อยู่ใน Tracking keep: ส่ง Archive เฉพาะกดยืนยันในโครงการปิด (WIN/LOSS/ยกเลิก) · 202 ยังไม่สำเร็จ ต้องอ่าน `channel.isArchived` · ห้าม retry POST เมื่อผลไม่แน่นอน
- Archive ขอ delegated `ChannelSettings.ReadWrite.All` ผ่านปุ่ม consent เท่านั้น และส่ง `shouldSetSpoSiteReadOnlyForMembers:false`

## ฟีเจอร์ v16.38 · ศูนย์ผู้ดูแล
- `ws*` เป็นชุดฟังก์ชันหน้าตั้งค่า Admin ในสโคปเดิม; `WS_ADMIN` เก็บร่างในหน่วยความจำ ส่วนค่ากลางอยู่ใน settings แถวเดิม (`ProjectItemId=0`)
- `uiConfig` schema 2 ตั้งแต่ v16.40 เก็บ theme/pages/actions/custom/status และอ่าน schema 1 เดิมได้; `sidebarOrder` ยังเป็นฟิลด์เดิมและรวม custom page ด้วย อย่าใส่ Admin ใน catalog จัดลำดับ เพราะต้องอยู่ใต้ Management และอาจเกิด DOM reorder วนซ้ำ
- `wsValidateUi` รับเฉพาะรูปแบบที่รู้จัก: ข้อความธรรมดา, HTTPS ไม่มี user/password, custom สูงสุด 12 หน้า/6 ลิงก์ต่อหน้า; ห้ามเพิ่ม raw HTML/JavaScript/CSS จากค่าที่ผู้ใช้กรอก
- `wsPageAllowed`/ปุ่มที่ซ่อนใช้ควบคุมหน้าจอ ไม่ใช่ ACL ของ Microsoft และต้องคงข้อจำกัดเดิมของยืมสินค้า/งานเซอร์วิส ภาพรวม/ทางเข้า Admin/คำสั่งบันทึกและยกเลิกต้องเข้าถึงได้เสมอ
- การเขียนจากแผง Admin ใช้ `wsSettingsEdit`: ตรวจ Admin จาก settings ล่าสุด, คิวงาน/Web Locks, eTag `If-Match` ผ่าน `mSaveSettings(s,{etag})`, ไม่ retry PATCH ที่ไม่ทราบผล และอ่านยืนยันก่อนรายงานว่าสำเร็จ; `wsPublish` ตรวจ fingerprint ของ UI+order เพื่อกันร่างเก่าทับฉบับใหม่ โดยคงสมาชิก/ค่าระบบที่เพิ่งแก้
- `uiPrevious` เก็บหน้าจอก่อนหน้า 1 ฉบับ, `uiAudit` จำกัด 12 รายการ; JSON export/import มีเฉพาะ UI+order ห้ามรวม members/accounts หรือข้อมูลเชื่อมต่อ นำเข้าหรือคืนค่าต้องเป็นร่างก่อนเผยแพร่
- จำกัด `uiConfig` 16,000 bytes / settings รวม 62,000 bytes (UTF-8); รายชื่อค้นหาและวาดหน้า 25 คน แต่ยังใช้ที่เก็บ settings เดิม หากต้องรองรับขนาดใหญ่กว่านี้ให้แยกทะเบียนผู้ใช้เป็นงานออกแบบใหม่ ไม่ตัดข้อมูลเดิมเพื่อให้บันทึกผ่าน
- ปุ่มใหม่ใช้ตัวแปร `--ws-button-height` / `--ws-radius` และชุด class ร่วม; บนมือถือขั้นต่ำ 44px/ช่องกรอก 16px ระวัง `.dv-del` เดิมมี position:absolute ใน media query จึงต้อง scope/reset สำหรับหน้าหรือฟอร์มใหม่

## ฟีเจอร์ v16.39 · รายการจาก Teams แบบกดเปิดเอง
- ห้ามเปิดหน้าต่างนำเข้า Channel หลังซิงค์อัตโนมัติ `mOfferTeamImports(true)` ใช้เฉพาะจากการกดของผู้ใช้ `mApprovalImportsInject` เพิ่มปุ่มใน `.page-heading .heading-actions` ของหน้ารออนุมัติ และอัปเดตจำนวนอย่างเดียวหลังซิงค์
- `mImportCandidates` และขั้นตอนตรวจ Channel/กันซ้ำ/ยืนยันสร้างเดิมยังคงใช้ จำกัดทางเข้าด้วย Engineer/Admin ตรวจบทบาทอีกครั้งหลังอ่านและกันคลิกเปิดซ้อนก่อนเริ่มอ่าน
- ปุ่มนำเข้าเป็นการเปิดดู ยังไม่เขียน SharePoint จนผู้ใช้ยืนยันในฟอร์ม ตัวเลือกรายการค้นหาและแบ่งหน้า 25 รายการ ไม่กรองทิ้งตามชื่อ Channel ที่อาจเป็นชื่อโครงการจริง

## ฟีเจอร์ v16.40 · ตั้งค่าหน้าสถานะและตัวกรองผู้รับผิดชอบ
- `wsDefaultStatus` / `wsValidateStatus` เก็บคำและลำดับการ์ดใน `uiConfig.status` (schema 2); นำเข้ารุ่น 1 จะเติมค่าเริ่มต้น ห้ามเปลี่ยน `SUBST` / `SUBORD` / `PSTAT` ตามข้อความที่ Admin กรอก เพราะยังใช้เขียนสถานะจริงและอ่านคำสั่ง Teams
- ลำดับต้องมีครบทุก key ภายในกลุ่มเดิม: 8 ขั้นตอน active และ delivered/closed; ไม่รองรับการเพิ่ม/ลบสถานะจริงจากหน้า Admin คำที่กรอกเป็น plain text และ escape ก่อนแสดงเสมอ
- ใช้ร่าง/เผยแพร่/backup/eTag/fingerprint ชุดเดียวกับ Admin เดิม และปฏิเสธ schema รุ่นใหม่ที่ยังไม่รู้จัก เพื่อไม่ให้เว็บเก่าบันทึกทับค่ารุ่นใหม่
- `dvStatusRows` รับเฉพาะ `st.projects` ที่กรองสิทธิ์จาก `mState` แล้ว; ตัวเลือกชื่อและตัวเลขทั้งหมดต้องมาจากชุดนี้ ห้ามย้อนกลับไปอ่าน `M.cache.items` เพื่อรวมงานที่บัญชีไม่มีสิทธิ์เห็น
- ตัวกรอง Engineer ใช้ค่าที่กำหนดจริงใน `p.engineer` เทียบชื่อ/อีเมลแบบตรงตัว ไม่เดาจากผู้ตอบ Teams หรือผู้อนุมัติ; ไม่มีค่าให้จัดเป็น “ยังไม่ระบุ Engineer” ส่วน Sales ใช้ `accountId` ของเจ้าของงาน (รวมกรณีคีย์แทน)
- `DV.se`/`DV.sa` เป็นตัวเลือกชั่วคราวของหน้าจอ ห้ามส่งลง settings ร่วม; ใช้กรองก่อนสรุปยอด/รายการ/บอร์ด แล้วค่อยค้นหาและแบ่งแสดง

## การทดสอบ (แนะนำ)
- ชุดทดสอบจำลอง: `node --test tests/*.test.cjs` · ตัวอย่าง UI `node tests/serve-workspace.cjs` (localhost:8771, `?role=admin|engineer|sales|viewer`) ไม่มีการติดต่อ Microsoft จริง
- การตรวจ UI เพิ่มเติม: ใช้ Playwright เปิด `index.html` ผ่าน `python3 -m http.server` แล้วดัก request ทั้งหมดไป `login.microsoftonline.com`, `graph.microsoft.com`, `*.sharepoint.com` ด้วย mock ที่ตอบข้อมูลปลอม
- ใช้ clientId ปลอม `11111111-1111-1111-1111-111111111111` แทนตัวจริงในสำเนาทดสอบ → จะมี hook `window.__t` (sync, ts, render, od ฯลฯ) สำหรับเทสต์
- ห้ามทดสอบกับ tenant จริง

## Deploy
- commit แล้ว push เข้า `main` (หรือเปิด PR ให้เจ้าของ merge) → GitHub Pages อัปเดตเอง · เช็ก https://satittc-oss.github.io/9d-ops/version.json ว่าเป็นเวอร์ชันใหม่
- ก่อนเริ่มงานทุกครั้ง `git pull` — มีหลาย agent/session แก้ repo นี้ อย่าเขียนทับงานของคนอื่น (ถ้า index.html บน main เปลี่ยนระหว่างทำ ให้ merge/ทำ patch ใหม่บนเวอร์ชันล่าสุด)

## ฟีเจอร์ v16.41 · คิวถาวรและหลังบ้านข้อมูล
- `sync-core.js` และ `sync-m365.js` เป็น UMD ใช้ทั้งเว็บและ `sync-worker/worker.cjs`; ไม่มี build step และอย่าแยกแก้ worker ให้กฎต่างจาก browser. Inline หลักให้เลือกก้อนที่ยาวที่สุด (ไม่อ้าง script index คงที่) เพราะมี external script เพิ่ม
- อ่าน `docs/DATA-MAPPING.md` / `docs/ADMIN-SYNC.md` ก่อนแก้ sync. Main List เป็นแหล่ง request fields; protected Sync Directory เป็นแหล่ง auxiliary business fields ส่วน settings row 0 เป็นแหล่ง UI/Flow/roles; syncAccess v1 เปิดใช้หลัง Admin กด Setup เท่านั้น
- ฟิลด์ใหม่ของ Directory ไม่ต้องเพิ่ม Tracking keep เว้นแต่ยังใช้ผ่าน mSaveTrack; native channelArchive/permissions/setup/ไฟล์ยังใช้ Tracking เดิม. ห้าม overlay channelArchive เก่าจาก Directory ทับผล native ล่าสุด
- Queue own-items, Directory Admin-write + Engineer-read + per-owner item read, settings แถว 0 Admin-write. Runtime setup/role alignment ต้องมี scope preview และ explicit confirmation; ห้ามขยาย Microsoft ACL ระหว่างพัฒนา/เปิดหน้าเฉย ๆ. Main List/ไซต์/ใบเสนอราคาไม่อยู่ใน setup scope นี้
- อย่าเชื่อ actor/email/receipt ที่ผู้ใช้ใส่ใน JobJson; ใช้ Graph createdBy/lastModifiedBy และ protected settings. Teams ต้อง GET canonical root/reply และ from.user.id + channel binding ก่อนนำคำสั่งมาใช้. Legacy inbox ไม่ใช่ trusted source ในโหมดใหม่
- ทุก write business command ตรวจ policy/roles/owner อีกครั้ง; Viewer project read-only (Quotation own-author policy เดิมยังคง). Queue state จาก non-Admin ต้องตรวจใหม่; หาก Directory มี applied operation ให้หา message marker ก่อน ห้าม POST ซ้ำ
- Core มี per-job lease, per-project active intent, eTag/revision, read-back และ audit. แยก uncertain/skipped/N/A จาก complete เสมอ. อย่า reset uncertain เป็น pending เพื่อ retry POST. จบ receipt แล้วต้องซ่อม active cleanup ได้
- `syncObserved` เทียบ Main, `syncPublished` เทียบ business snapshot; ไม่รวม lease/cursor/heartbeat ใน change detection เพื่อป้องกัน loop. ข้อมูลขัดแย้งต้องไม่เลือกชนะเงียบ ๆ. Binding เปลี่ยนผ่าน Admin dialog ไม่แก้ Directory JSON เพื่อ retarget Teams
- Worker ใช้ delegated auth แยก Graph/SharePoint audience, encrypted OS credential store เท่านั้น. ห้าม commit config.local.json/cache/node_modules/token หรือพิมพ์ token. ปกติ CLI read-only; --apply เป็นคำสั่งเขียน. การตั้ง Entra/device login/scheduler ผู้ดูแลทำเอง
- ชุด mock `tests/sync-fixture.js` เรียก Core+M365 adapter จริงแต่ไม่มี network; ห้ามใช้ fixture/hook clientId ปลอมบนเว็บ production. `node --test tests/*.test.cjs` และ preview `node tests/serve-workspace.cjs` ไม่มี Microsoft จริง
- UI `bo*` เป็นหลังบ้าน, `ws*` เป็นร่าง/เผยแพร่ UI เดิม. การอ่าน/บันทึก settings ใช้ fresh Admin+eTag+GET ยืนยัน แม้ PATCH คืน success. Poll ต้องคง form/cursor ไม่รื้อหน้าขณะพิมพ์
- ห้าม merge/deploy งาน v16.41 จนเจ้าของอนุมัติ PR นี้โดยตรง (คำสั่ง up ของรุ่นเก่าไม่ใช่การอนุมัติรุ่นนี้)

## ฟีเจอร์ v16.67–v16.76 (สรุปสำหรับ agent ที่มาทำต่อ)
- **v16.67–68 แจ้งเตือนแท็ก (@mention)**: โมดูล `MENT` / `mentPaint` / `mentPop` (กระดิ่ง + popover + toast) · สถานะอ่านแล้วซิงค์ผ่าน Tracking แถว `ProjectItemId -9.6e9` · เช็ก Channel ที่มีความเคลื่อนไหวทุก 90 วินาที · ใบยืมใกล้/เกินกำหนดคืนขึ้นในกระดิ่ง (`MENT.loans`, `MENT.lack`) · สำรอง List อัตโนมัติรายสัปดาห์ไป Documents › 9D Backups/<YYYY-Www>/
- **v16.70 สแกน**: `scanCodes` (ZXing-C++ wasm) → `stkBarcodes` ใช้ก่อน ตัวเก่าเป็นสำรอง · `scanGuess` เดาประเภทรหัส (mac/sn/pn/model/barcode) · `scanOcrWorker` (Tesseract โฮสต์เอง) · `stkScanOnce(label)` สแกนเข้าช่องเดียว · สต็อกแบ่งแบรนด์ `stkBrandN`/`stkBrandsOf`/`dvStkBrand`/`dvStkView` · ฟอนต์ IBM Plex Sans Thai (Mono สำหรับรหัส)
- **v16.71–72 หน้าตา**: สเกลตัวอักษร 12/13/14/16/20/26 (KPI 34) ห้ามต่ำกว่า 12px · ปุ่ม 3 แบบ · มือถือแตะแถวโครงการ = เปิดแผง (`dvStatusWire` li.onclick) · กล่อง "วันนี้ต้องทำอะไร" `dvTodayData`/`dvTodayBox` · เมนู `details.qt-menu` ในใบเสนอราคา · เลิกใช้ธีมพาสเทลแล้ว (อย่าใส่กลับ)
- **v16.73 คำ**: `mLblUp` แปลงคำเดิมที่ Admin บันทึกไว้ (quote → "ส่งราคาแล้ว · รอลูกค้าตัดสินใจ", cust → "รอลูกค้าให้ข้อมูล")
- **v16.74 "ส่งงานแล้ว" เป็นขั้นตอน**: ไม่มีโหมดสถานะ delivered แยกแล้ว → ขั้นตอน `SUBST.sent` ("ส่งงานแล้ว · ทีมขายรับต่อ", z:"S") ท้าย `SUBORD` · `mPStat` อ่าน delivered เดิมเป็น active · `mSubOf` แสดงงาน delivered/Finish เดิมเป็นขั้น sent (`legacy:1`) · `mSetPStat(...,"delivered")` = `mSetSub(...,"sent")` · Latest Status ใน List ยัง In Progress จนปิด · นับรอบแก้ `track[k].subRev` (sent → ขั้นตอนโซน E) แสดง `dvRevB` "แก้ R1/R2"
- **v16.74 สี**: `STEPCOL` โทนกลาง ผ่าน validator CVD (ฟ้า #2B5FB4 / เขียว #3E9B5A / ม่วง #7A35BD / เขียวน้ำทะเล #2E9A78 / ชมพูเข้ม #B03A72 / คราม #4B4FC2 / ทอง #B8860B / ฟ้าอ่อน #3A8FD0 / ทองแดง #A85A28 / เทา #4A5263) · สีค้าง = #C0392B · `M_COL_UP`/`mColUp` แปลงสีสดเดิม
- **v16.75 พักงานไว้**: `HOLD_WHY`, `mHoldOf(p,sb)`, `mSetHold` (action `phold` ผ่าน `dvPost`) · แถว Tracking `ProjectItemId=-ID` Payload `{hold:1,why,note,until,at,by,step,code}` / `{hold:0,...}` → `holdlog` → `track[k].hold/holdN` · พักอยู่เมื่อแถวพักใหม่กว่าการเปลี่ยนขั้นตอนล่าสุด (เปลี่ยนขั้นตอน = เลิกพักอัตโนมัติ) · ระหว่างพัก `sb.over=false`, `sb.held` · ถึงวัน `until` → กระดิ่ง (`mentHolds`, `MENT.hack`) + กล่องวันนี้ (`hdue`) · หน้าต่าง `dvHold(pid)`, `dvHoldOff`, ป้าย `dvHoldChip`, ตัวกรอง `DV.sf="held"` · **โพสต์ลง Teams Channel จริงทุกครั้ง**
- **v16.76 ชุดสี**: `STEP_PALS` (muted/soft/deep/vivid) + `uiConfig.theme.palette` / `theme.stepColors` · `mStepColApply(theme)` ลำดับ: สีที่ปรับเองในตั้งค่า › สีที่ตั้งเองในหน้า Workflow (`STEPCOL_WF`, ถ้าไม่ใช่สีมาตรฐาน) › ชุดสี · แผง `wsPalPanel` ในศูนย์ผู้ดูแล › ธีม · ลิงก์ `wsColorSettings()` ใต้แถบสรุปขั้นตอน (Admin)

- **v16.77 แผนภาพ Flow**: `flwCanvas(nodes,edges,W,H)` วาดโหนด (HTML) + เส้น (SVG bezier) บนผืนผ้าใบมืด · `flwMain(steps,st)` เส้นทางหลัก, `flwRules(rules,steps)` กฎ, `flwStats` นับงาน, `flwWire(root,onGo)` ซูม/ลาก/แตะโหนด · แท็บ `map` ในหน้า Workflow (ใช้ `WFD.steps/rules` ที่เป็นร่าง)
- **v16.78 ศูนย์ข้อมูลงาน**: `dvRkFlow(D)` สร้างโหนด/เส้นรวมจำนวนงานจาก `dvRackData` แล้ววาดด้วย `flwCanvas(...,{cls:"plain rkf"})` · มุมมอง `DV.rkv="flow"` เป็นค่าเริ่มต้น (localStorage `9d-rkv2`) · ไฮไลต์ `fh(pids)` ใช้ `F.map` (node id → ชุด pid)
- **v16.79 ไฟล์**: `fvTab(a,p,ch)` แท็บไฟล์ในแผง (`PNL.fv`) · `fvOpen(f)` หน้าต่างดูไฟล์ · `fvDownload(f)` (drive: `@microsoft.graph.downloadUrl`, ไฟล์แนบ SharePoint: blob) · `fvCard(f)` การ์ดไฟล์ (data-fv / data-fvdl + ตัวฟังคลิกกลางที่ document) · `fvShare(url)` แปลงลิงก์ไฟล์ในข้อความเป็น drive item · `fvHydrate(box)` รูป hostedContents · mock มีไฟล์/ข้อความตัวอย่างใน serve-workspace.cjs
- **v16.80 แอปบนมือถือ**: `mAppMode/mAuthStore/mAuthClear/mSaveAuth` (localStorage เมื่อเปิดแบบแอปหรือ 9d-keep=1) · `9d-hint` = บัญชีล่าสุด (login_hint) · `9d-auto` กันเข้าสู่ระบบอัตโนมัติวนซ้ำ · `pwaSheet()` หน้าต่างแอป · `pwaNotify()` แจ้งเตือนผ่าน SW (sw.js มี notificationclick → postMessage {ment|go}) · `pwaBadge(n)` · `pwaGo(k)` ทางลัด `?go=` · `pwaPull()` ดึงลงเพื่อรีเฟรช · ห้ามเรียก `sessionStorage.removeItem("9d-auth")` ตรง ๆ ให้ใช้ `mAuthClear()`

## วิธีทำงานที่ใช้ใน v16.6x–v16.7x (แนะนำให้ทำแบบเดียวกัน)
- แก้ `index.html` ด้วยสคริปต์ Python ที่ `replace` ทีละจุดพร้อม `assert s.count(old)==1` — ไฟล์ใหญ่และมีบรรทัดยาวมาก การแก้ด้วยมือ/regex กว้าง ๆ เสี่ยงพัง
- เทสต์หลายไฟล์ดึงโค้ดออกมาเป็นช่วงตาม marker (เช่น `'/* ===== v16.67 แจ้งเตือนเมื่อมีคนแท็กเรา'`) แล้วรันใน `vm` — helper ใหม่ที่ถูกเรียกในช่วงนั้นต้องอยู่ในช่วงเดียวกัน, ใส่ stub ใน test (`tests/ui-stability.test.cjs` มี stub `dvRevB`, `dvHoldChip`, `HOLD_IC`, `mHoldWhy`) หรือกันด้วย `typeof x==="function"`
- ตอนนี้ `node --test tests/*.test.cjs` ผ่านทั้งหมด 290 ข้อ (v16.76) — ต้องผ่านครบก่อน push
- Mock UI: `node tests/serve-workspace.cjs` → http://127.0.0.1:8771/?role=admin · CSP มี `'wasm-unsafe-eval'` สำหรับตัวสแกน · Playwright ใช้ `bypass_csp=True` และ `window.__uiEval("...")` เพื่อรันโค้ดฝั่ง mock · mock รองรับ POST/PATCH `mock-tracking/items` แล้ว (v16.75)
- Release: `M_VER` + `version.json` + หัวข้อ README (แทรกก่อน `## v16.xx ·` ก่อนหน้า) + เทสต์ใหม่ `tests/v16xx-*.test.cjs` → commit → `git pull --rebase` → push → รอ 1–2 นาทีแล้วเช็ก version.json บนเว็บ
- เว็บจริงต้องล็อกอิน Microsoft ของบริษัท agent ดูหน้าจริงเองไม่ได้ — ตรวจหน้าตาด้วย mock + Playwright screenshot (เดสก์ท็อป 1440×900 และมือถือ 390×844)
- เจ้าของ (Kendo) สื่อสารภาษาไทย ตอบเป็นภาษาไทยเสมอ

## งานค้าง ณ v16.76
- ปิด Power Automate flow ทดสอบ "ECC Initialize approval state" และ "Approval gate TEST" — ต้องให้เจ้าของล็อกอิน Power Automate เอง และต้องได้คำยืนยันก่อนปิด
- ออกแบบหน้าล็อกอินใหม่ — เสนอไว้ ยังไม่ได้สั่งทำ
- ยังไม่ได้ทดสอบ v16.74–76 กับข้อมูลจริง (พักงาน/เลิกพักโพสต์ลง Teams จริง)

### v16.81 — mChanWhy / dvChanWhyFill / dvMakeChan
- `mChanWhy(p)` (วางก่อนบล็อก "Channel ที่เว็บสร้างแต่ยังไม่ได้โพสต์ข้อความเปิดงาน") คืน `{k:"wait"|"err"|"nobody"|"old"|"gone", t, me, apv}` สำหรับงานที่ `listApproval==="approved"` และยังไม่มี `channelId`
- `dvChanWhyFill(root)` เติมข้อความลงใน `[data-nochan]` (แถวงานผ่าน dvStatusWire, แผงผ่าน PNL.tab==="info"); ปุ่มสร้างโชว์เฉพาะเมื่อ `mIsMe(ผู้อนุมัติ)` — ห้ามเปิดให้คนอื่นสร้างแทน

### v16.82 — หน้าภาพรวม Bento (BD / dvBento)
- โมดูลอยู่ก่อน `async function dvRender(){` · `BD={view,wk,day,nt,ev,nts}` · `bdData(st,keys,staff)` คำนวณทุกตัวเลขจาก st.projects (ขอบเขตเดียวกับ dvTodayData: Engineer เห็นทั้งหมด, เซลส์เห็นของตัวเอง)
- `dvBento(st,keys,rl,staff,head)` ยืม `.dv-ctrl` และฟอร์มเลือกช่วงจาก head เดิม (ตัดปุ่ม dv-new ออก) · ปฏิทิน/แท็บแจ้งเตือนวาดซ้ำเฉพาะส่วน (`bdWk`, `bdDay`, `bdNt`) ไม่เรียก dvRender
- CSS `<style id="v1682">` ใช้ได้เฉพาะ `#dashv.bd-on` (คลาสถูกสลับต้น dvRender เฉพาะหน้า home)

### v16.83 — ธีมกระจกทั้งแอป (body.ui-glass)
- `bdGlass()` สลับ `body.ui-glass` ตาม `BD.view` (เรียกตอนโหลด, ใน bdView และต้น dvRender) · `#dashv.bd-on` เปิดทุกหน้าแล้ว (ไม่ใช่แค่ home) · `bd-anim` ใส่ 1.4 วินาทีเมื่อเปลี่ยนหน้า
- CSS ทั้งหมดอยู่ใน `<style id="v1683">` และขึ้นต้นด้วย `body.ui-glass` — หน้าใหม่ที่ใช้ .dv-head/.dv-sec/.dv-card/.dv-kpi จะได้ธีมเอง · หน้าเดิมของแอปจับด้วย .page-heading/.panel/.approval-card/.engineer-card/.integration-card
- สีห้ามฮาร์ดโค้ดเขียว — ใช้ --g-acc (ตาม --ws-accent) / --g-ind / #00ADEF

### v16.91 — จัดหน้า (LY)
- `LY_PAGES` กำหนดกรอบต่อหน้า: [คีย์, ชื่อ, ตัวเลือก (selector / regex หัวข้อ / รายการ selector = กลุ่ม), 1 = ซ่อนไม่ได้] แยกกลุ่มตาม container (null = #dashv)
- `lyApply(host)` ถูกเรียกใน setter innerHTML ของ #dashv (dvKeepScroll) และท้าย dvStatusPage — เรียงกรอบตาม `uiConfig.layout[page].order` (ใช้ comment marker สลับตำแหน่ง ไม่วาดใหม่) และใส่คลาส `.ly-hid`
- ค่าถูกตรวจใน wsValidateUi (layout: home/projects เท่านั้น, คีย์ ^[a-z0-9-]{1,24}$, ≤30) · theme.radius 4–32 → CSS var `--g-r`
- เพิ่มกรอบใหม่ในหน้าเหล่านี้: เพิ่มรายการใน LY_PAGES ไม่เช่นนั้นกรอบจะอยู่ตำแหน่งเดิมและซ่อนไม่ได้

