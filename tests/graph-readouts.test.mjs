import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {parseHTML} from 'linkedom';

test('奇点和异常读数不阻断其他读数、参数回传及恢复',async()=>{
  const {document}=parseHTML('<html><body><div id="graph"></div><p id="graph-error"></p><dl id="readouts"></dl><button id="graph-reset"></button></body></html>');
  const state={};let capture;
  const board={objectsList:[],on(){},update(){}};
  const window={Mentory:{getState:()=>({}),setState:value=>state.value=value},
    addEventListener(name,fn){if(name==='mindalong:before-capture')capture=fn;}};
  const context={window,document,JXG:{Options:{jc:{}},JSXGraph:{initBoard:()=>board}},requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
  vm.runInNewContext(await fs.readFile(new URL('../public/graph-widget.js',import.meta.url),'utf8'),context);
  let x=2;
  window.MentoryGraph.mount({},({remember,readout,board})=>{
    board.objectsList.push({});
    remember('x',{elType:'slider',Value:()=>x,setValue:value=>x=value});
    readout('倒数',()=>1/x);
    readout('未定式',()=>x/x);
    readout('会抛错',()=>{if(!x)throw Error('奇点');return x+1;});
    readout('正常值',()=>x*2);
  });
  assert.equal(state.value.readouts['倒数'],0.5);
  x=0;capture();
  assert.equal(state.value.elements.x,0);
  assert.equal(state.value.readouts['倒数'],'未定义');
  assert.equal(state.value.readouts['未定式'],'未定义');
  assert.equal(state.value.readouts['会抛错'],'计算失败');
  assert.equal(state.value.readouts['正常值'],0);
  assert.doesNotMatch(JSON.stringify(state.value),/NaN|Infinity/);
  x=-4;capture();
  assert.equal(state.value.readouts['倒数'],-0.25);
  assert.equal(state.value.readouts['会抛错'],-3);
  assert.equal(state.value.readouts['正常值'],-8);
  document.querySelector('#graph-reset').onclick();
  assert.equal(state.value.elements.x,2);
  assert.equal(state.value.readouts['倒数'],0.5);
  assert.equal(document.querySelector('#graph').dataset.ready,'true');
});
