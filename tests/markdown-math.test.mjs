import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateMath,renderMarkdown} from '../public/markdown.js';
import katex from 'katex';
import markdown from 'markdown-it';

test('紧邻行内公式的金额和运算符保留原文',()=>{
  for(const [text,tex] of [['PV=$100+$x$','x'],['现价 $100.00($S_0$)','S_0'],['价格 $1,000/$P$','P']]){
    const result=isolateMath(text);
    assert.deepEqual(result.formulas.map(f=>f.tex),[tex]);
    assert.equal(result.text.replace(result.formulas[0].token,()=>'$'+tex+'$'),text);
  }
});
test('数字公式、转义、代码、流式输入和金额不串行',()=>{
  const text='价格 $5 和 $10。\\$20，`$code$`，$100$ 和 $100+x$';
  assert.deepEqual(isolateMath(text).formulas.map(f=>f.tex),['100','100+x']);
  assert.ok(isolateMath('PV=$100+$x',{streaming:true}).formulas[0].pending);
  assert.deepEqual(isolateMath('$2+$ 和 $1，2x$').formulas.map(f=>f.tex),['2+','1，2x']);
});
test('多行推导、矩阵、偏导和积分交给真实 KaTeX',()=>{
  const source=String.raw`$$\begin{aligned}
A&=\begin{bmatrix}1&2\\3&4\end{bmatrix}\\
\frac{\partial F}{\partial x}&=\int_0^1 t e^{xt}\,dt
\end{aligned}$$`;
  const html=renderMarkdown(source,{katex,factory:markdown});
  assert.match(html,/class="katex"/);
  assert.doesNotMatch(html,/math-invalid|math-pending/);
});
