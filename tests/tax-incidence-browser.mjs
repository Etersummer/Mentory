import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createApp} from '../server/app.mjs';
import {teachingTools} from '../server/teaching-tools.mjs';
import {SnapshotService} from '../server/snapshots.mjs';
import {taxIncidence} from '../examples/board-widgets/tax-incidence.mjs';

const root=path.resolve('.');
process.env.PLAYWRIGHT_BROWSERS_PATH=path.join(root,'.tools/browsers');
const {chromium}=createRequire(import.meta.url)('../.tools/node_modules/playwright');
const dataDir=await fs.mkdtemp(path.join(os.tmpdir(),'mentory-tax-'));
const app=await createApp({mock:true,dataDir,port:0});
let browser,preview;
async function until(fn,label){
  const deadline=Date.now()+15000;
  while(Date.now()<deadline){if(await fn())return;await new Promise(r=>setTimeout(r,60));}
  throw Error('未收到 '+label);
}
try {
  const base=await app.listen();browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1440,height:1050}});
  const errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    if(new URL(route.request().url()).origin===base)return route.continue();
    external.push(route.request().url());return route.abort();
  });
  await page.goto(base);
  await page.evaluate(()=>{
    window.taxMessages=[];
    addEventListener('message',event=>{if(event.data?.type==='mindalong:widget')window.taxMessages.push(event.data);});
  });
  await page.locator('#add-course').click();
  await page.getByRole('button',{name:'手动创建课程',exact:true}).click();
  await page.getByLabel('课程名称').fill('税负归宿离线验收');
  await page.locator('#course-form button[type=submit]').click();
  await page.locator('#header-title .classroom-course').getByText('税负归宿离线验收',{exact:true}).waitFor();
  const course=app.store.getState().courses[0],teacher=app.store.getState().teachers.find(t=>t.id===course.teacherId);
  preview=new SnapshotService({root,dataDir,baseUrl:base});
  const tools=teachingTools({store:app.store,teacher,course,run:{id:'tax-offline'},emit:app.emit,
    verifyWidget:preview.verifyWidget.bind(preview)});
  const receipt=await tools.find(t=>t.name==='board_widget').execute(taxIncidence);
  assert.equal(receipt.preview.rendered,true);
  const frame=page.frameLocator('[data-block-id="tax-incidence"] iframe');
  await frame.locator('#graph[data-ready="true"]').waitFor();
  await frame.locator('.graph-formula .katex').waitFor();
  await page.getByRole('button',{name:'操作教具',exact:true}).click();
  const state=()=>frame.locator('#graph').evaluate(()=>Mentory.getState());
  const stored=()=>app.store.getBoard(teacher.id).pages.flatMap(p=>p.blocks).find(b=>b.id==='tax-incidence').widget.state?.app;
  const start=await state();
  assert.deepEqual(start.elements,{demand:1,supply:1,tax:20});
  assert.deepEqual(['成交数量','买方价格','卖方价格','税收','无谓损失'].map(k=>start.readouts[k]),['30.00','70.00','50.00','600.00','100.00']);
  assert.equal(await frame.locator('#graph-legend .series').count(),3);
  // Exercise actual keyboard input on range controls, including both endpoints.
  const tax=frame.locator('#graph-param-tax');await tax.press('Home');
  await until(async()=>(await state()).elements.tax===0,'零税');
  assert.equal((await state()).readouts['无谓损失'],'0.00');
  await tax.press('End');
  await until(async()=>(await state()).elements.tax===120,'最高税');
  let value=await state();
  assert.equal(value.readouts['成交数量'],'0.00');assert.equal(value.readouts['税收'],'0.00');
  assert.equal(value.readouts['买方价格'],'无成交');assert.equal(value.readouts['无谓损失'],'1600.00');
  // A synchronous burst models input events faster than the bridge's deferred sample.
  await frame.locator('#graph').evaluate(()=>{
    for(const tax of [79,80,81,5,80]){
      const el=document.querySelector('#graph-param-tax');el.value=tax;el.dispatchEvent(new Event('input',{bubbles:true}));
    }
  });
  await until(()=>stored()?.elements?.tax===80,'临界停市及最后参数落盘');
  value=await state();assert.equal(value.readouts['成交数量'],'0.00');
  assert.equal(value.readouts['无谓损失'],'1600.00');
  await frame.locator('#graph-param-demand').press('Home');
  await frame.locator('#graph-param-supply').press('End');
  await tax.press('Home');await tax.press('ArrowRight');
  await until(()=>stored()?.elements?.tax===1&&stored()?.elements?.demand===0.25&&stored()?.elements?.supply===3,'连续多参数更新');
  value=await state();
  assert.ok(Math.abs(Number(value.readouts['成交数量'])-79/3.25)<0.0051);
  assert.ok(Math.abs(Number(value.readouts['无谓损失'])-1/(2*3.25))<0.0051);
  await until(async()=>{
    const all=await page.evaluate(()=>window.taxMessages);
    return all.some(m=>m.state?.app?.elements?.tax===1&&m.state.app.elements.demand===0.25&&m.state.app.elements.supply===3);
  },'mindalong:widget 回传');
  assert.deepEqual(stored(),value);
  await page.reload();await frame.locator('#graph[data-ready="true"]').waitFor();
  assert.deepEqual(await state(),value);
  await page.getByRole('button',{name:'操作教具',exact:true}).click();
  await frame.locator('#graph-reset').click();
  await until(()=>stored()?.elements?.tax===20&&stored()?.elements?.demand===1,'重置落盘');
  assert.deepEqual(await state(),start);
  await fs.mkdir(path.join(root,'test-results'),{recursive:true});
  await page.locator('#board-panel').screenshot({path:path.join(root,'test-results/tax-incidence.png')});
  assert.equal(await frame.locator('.math-invalid').count(),0);
  assert.doesNotMatch(JSON.stringify(await state()),/NaN|Infinity/);
  // Exercise the same bridge with singular numeric callbacks, on a generic graph.
  await tools.find(t=>t.name==='board_widget').execute({kind:'jsxgraph',blockId:'singularity',
    scene:`const x=parameter('x','位置',{min:-2,max:2,value:1,step:1});
curve('平方',q=>q*q,[-2,2]);
readout('倒数',()=>1/x());readout('未定式',()=>x()/x());
readout('异常',()=>{if(x()===0)throw Error('奇点');return x();});
readout('正常',()=>x()*2);`});
  const singular=page.frameLocator('[data-block-id="singularity"] iframe');
  await singular.locator('#graph[data-ready="true"]').waitFor();
  const input=singular.locator('#graph-param-x');
  await input.press('Home');await input.press('ArrowRight');await input.press('ArrowRight');
  const singularStored=()=>app.store.getBoard(teacher.id).pages.flatMap(p=>p.blocks).find(b=>b.id==='singularity').widget.state?.app;
  await until(()=>singularStored()?.elements?.x===0,'奇点参数落盘');
  assert.deepEqual(singularStored().readouts,{'倒数':'未定义','未定式':'未定义','异常':'计算失败','正常':0});
  await input.press('ArrowLeft');
  await until(()=>singularStored()?.readouts?.['倒数']===-1,'奇点恢复');
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS: tax model, 3 sliders, zero/critical/excess tax, burst input, message bridge, persistence, reload, reset, local assets, singular readout isolation and recovery');
} finally {
  await preview?.close();await browser?.close();await app.close();
  await fs.rm(dataDir,{recursive:true,force:true});
}
