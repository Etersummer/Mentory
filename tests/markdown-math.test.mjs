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

test('预算区间后的矩阵、偏导和独立公式环境各自闭合',()=>{
  for(const suffix of ['+v','^T']){
    const product='2\\begin{pmatrix}1\\\\2\\end{pmatrix}'+suffix;
    assert.deepEqual(isolateMath('$'+product+'$').formulas.map(f=>f.tex),[product]);
    assert.match(renderMarkdown('$'+product+'$',{katex,factory:markdown}),/class="katex"/);
  }
  const matrix=String.raw`\begin{aligned}H&=\begin{pmatrix}1&2\\2&1\end{pmatrix}\end{aligned}`;
  for(const prefix of ['预算 $100 到 $250，','预算 $100-$250: ','<p>$100 至 $250。</p><p>']){
    for(const formula of [matrix,'\\(x_1\\)','\\[x_1\\]']){
      const {formulas}=isolateMath(prefix+formula);
      assert.deepEqual(formulas.map(f=>f.raw),[formula]);
      assert.equal(formulas[0].invalid,false);
    }
  }
});

test('教具预处理只保护正文金额，不改脚本、属性和代码中的美元符号',async()=>{
  const {processWidget}=await import('../server/widgets.mjs');
  assert.ok(processWidget('<p>$1,000$ 与 $1,2,3$</p>').includes('\\(1,000\\) 与 \\(1,2,3\\)'));
  const script='<script>window.price="$250，$x$"</script>';
  const code='<code data-price="$100">$250，$x$</code>';
  const output=processWidget(script+code+'<p>预算 $100 到 $250，$x$ 与 $100+x$</p>');
  assert.ok(output.includes(script) && output.includes(code));
  assert.ok(output.includes('预算 &#36;100 到 &#36;250，\\(x\\) 与 \\(100+x\\)'));
  assert.equal(processWidget(output),output);
});
