import {chromium,webkit} from 'playwright';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=new URL(process.env.SHIPSITE_URL).origin;
const engine=process.env.SHIPSITE_BROWSER||'chromium';
const browser=await ({chromium,webkit})[engine].launch();
const report={controls:[],downloads:[],overflow:[],consoleErrors:[],failedRequests:[]};
const passed=(name,detail)=>report.controls.push({name,detail,ok:true});
async function visit(phone){
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone,acceptDownloads:true});
 if(phone)await page.addInitScript(()=>{delete Navigator.prototype.gpu});
 page.setDefaultTimeout(12000);
 page.on('console',m=>{if(m.type()==='error'&&!/\[Report Only\]|delivered in report-only mode/i.test(m.text()))report.consoleErrors.push(m.text())});
 page.on('pageerror',e=>report.consoleErrors.push(e.message));
 page.on('requestfailed',r=>{if(r.url().startsWith(origin+'/'))report.failedRequests.push(r.url()+': '+r.failure()?.errorText)});
 page.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400)report.failedRequests.push(r.url()+': '+r.status())});
 async function size(path){const dims=await page.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);if(dims[0]>dims[1])report.overflow.push({path,dims})}
 // Finish outstanding event writes before unloading the page, especially in WebKit.
 const pending=new Set();
 page.on('request',r=>{if(r.url().startsWith(origin+'/api/'))pending.add(r)});
 for(const event of ['requestfinished','requestfailed'])page.on(event,r=>pending.delete(r));
 async function settle(){
  await page.waitForTimeout(300);
  const until=Date.now()+10000;
  while(pending.size&&Date.now()<until)await page.waitForTimeout(80);
  assert.equal(pending.size,0,'unfinished API requests');
 }
 const go=async path=>{await settle();await page.goto(origin+path,{waitUntil:'networkidle'});await size(path)};
 const loc=s=>page.locator(s);
 await go('/');
 const run=async()=>{await loc('[data-tool-run]').click();await loc('.answer').waitFor();await page.waitForTimeout(400);await size('result')};
 const values=()=>loc('.figures dd').allTextContents();
 const fill=async (m,data)=>{for(const [key,v] of Object.entries(data))await loc(`#${key}-${m}`).fill(v)};
 await loc('[data-tool-run]').evaluate(el=>el.click());
 await loc('#gross-1[aria-invalid=true]').waitFor();
 await fill(1,{gross:'18,000.00',social:'2000',extra:'1000',paid:'305'});
 await run();
 assert.deepEqual((await values()).slice(0,3),['300.00','15,700.00','305.00']);
 assert.match((await values())[3],/5\.00/);
 passed(phone?'phone entry':'entry','missing field, then net 15,700 and 5 excess');
 if(!phone){
 const clipped=await loc('.period select,.slip input,[data-tool-run],.answer,.answer summary,[data-tool-download],.answer>button').evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect();return r.bottom>innerHeight+1||r.top<0}).map(n=>[n.tagName,n.id,n.getBoundingClientRect().bottom]));
 assert.deepEqual(clipped,[]);
 passed('desktop viewport','all main fields and output in view');
 }
 async function downloadCSV(count){
  const download=page.waitForEvent('download');await loc('[data-tool-download]').click();
  const file=await download;const bytes=await readFile(await file.path());
  assert.match(file.suggestedFilename(),/\.csv$/);assert.equal(bytes.subarray(0,4).toString('hex'),'efbbbf22');
  const lines=bytes.toString().split('\r\n');assert.equal(lines.length,count+1);
  report.downloads.push({name:file.suggestedFilename(),ok:true,type:'UTF-8 BOM CSV',bytes:bytes.length});
  return lines.at(-1);
 }
 assert.ok((await downloadCSV(1)).includes('"15,700.00"'));
 await loc('.answer summary').click();assert.match(await loc('.breakdown').innerText(),/3%/);
 await loc('.breakdown button').click();await loc('#gross-1:focus').waitFor();
 await loc('.answer>button').click();await loc('.answer').waitFor({state:'hidden'});assert.equal(await loc('#gross-1').inputValue(),'');
 passed('detail, edit, clear','3% tax, focus, reset');
 if(!phone){
 await loc('[data-tool-input=start]').selectOption('3');await loc('[data-tool-input=end]').selectOption('4');
 await fill(3,{gross:'16000',social:'1500',extra:'1000'});await loc('.slip button').click();
 assert.equal(await loc('#gross-4').inputValue(),'16000');await run();assert.doesNotMatch((await values())[0],/\d/);
 assert.match(await downloadCSV(2),/"缺项","缺项","缺项","缺项"/);
 await loc('.answer p button').first().click();await loc('#paid-3:focus').waitFor();
 await loc('fieldset summary').click();
 await fill(4,{exempt:'100',special:'1600',other:'300',relief:'10',adjust:'-20',expense:'10000',paid:'220'});
 await loc('[data-tool-input=estimate]').selectOption('estimate');await run();
 // March imputed 255; April cumulative 16500 * .03 - 10 = 485.
 assert.deepEqual((await values()).slice(0,3),['230.00','14,250.00','220.00']);
 await loc('[data-tool-input=estimate]').selectOption('keep');await fill(3,{paid:'250'});await run();
 assert.deepEqual((await values()).slice(0,3),['235.00','14,245.00','470.00']);
 passed('months, copy, gaps and overrides','March–April estimated 230; actual prior changes due to 235');
 await loc('.answer>button').click();await loc('[data-tool-input=end]').selectOption('12');
 await fill(1,{gross:'18000',social:'2000',extra:'1000',paid:'300'});
 for(let i=0;i<11;i++)await loc('.slip button').nth(i).click();
 await run();assert.deepEqual((await values()).slice(0,3),['6,180.00','9,820.00','3,600.00']);
 assert.ok((await downloadCSV(12)).includes('"9,820.00"'));
 passed('year','12 monthly payslips, cumulative tax 9480');
 }
 for(const route of ['about','terms','cookies','privacy','refund','pricing','contact']){
 await go('/'+route+'/');
 if(route==='pricing'){
 for(const period of ['year','month']){await loc(`label:has(input[value=${period}])`).click();assert.ok(await loc(`input[value=${period}]`).isChecked());assert.ok(await loc(`[data-billing=${period}]`).isVisible());assert.equal(await loc('.ss-plan:visible').count(),2);await size(period)}
 for(const summary of await loc('.ss-faq summary').all()){await summary.click();await summary.click()}
 passed('pricing','two plans in both periods');
 }
 if(route==='contact'&&!phone){
 await loc('#message').fill('测试反馈：核对两个月的工资预扣，结果正常，无需回复。');await loc('#email').fill('payroll-test@example.com');
 const response=page.waitForResponse(r=>r.url()===origin+'/api/_site/contact');await loc('form[data-shipsite-contact] button').click();
 assert.ok((await (await response).json()).id);await page.waitForFunction(()=>document.querySelector('#message').value==='');assert.ok(await loc('[data-shipsite-status]').innerText());passed('contact','stored, acknowledged and cleared');
 }
 }
 await settle();await page.close();
}
try{await visit(false);if(engine==='chromium')await visit(true)}catch(e){report.controls.push({name:'flow',ok:false,detail:String(e).slice(0,500)});console.error(e);process.exitCode=1}finally{await browser.close()}
if(report.consoleErrors.length||report.failedRequests.length||report.overflow.length)process.exitCode=1;
console.log('VERIFY_LIVE '+JSON.stringify(report));
