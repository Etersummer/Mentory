import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateMath,renderMarkdown} from '../public/markdown.js';
import katex from 'katex';
import markdown from 'markdown-it';
import {parseFragment} from 'parse5';
import {processWidget} from '../server/widgets.mjs';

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
  assert.ok(isolateMath('市价 $25，$P_{市',{streaming:true}).formulas[0].pending);
  assert.deepEqual(isolateMath('市价 $25 到 $30，均衡价 $28').formulas,[]);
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

test('教具预处理只保护正文金额，不改脚本、属性和代码中的美元符号',()=>{
  assert.ok(processWidget('<p>$1,000$ 与 $1,2,3$</p>').includes('\\(1,000\\) 与 \\(1,2,3\\)'));
  const script='<script>window.price="$250，$x$"</script>';
  const code='<code data-price="$100">$250，$x$</code>';
  const output=processWidget(script+code+'<p>预算 $100 到 $250，$x$ 与 $100+x$</p>');
  assert.ok(output.includes(script) && output.includes(code));
  assert.ok(output.includes('预算 &#36;100 到 &#36;250，\\(x\\) 与 \\(100+x\\)'));
  assert.equal(processWidget(output),output);
});

// Each ◇ is a complete formula. Compare the surrounding prose as well as the TeX.
const tex=String.raw;
const examCases=[
  ['累进税率','起征额 $1,000，◇',tex`T(y)=\begin{cases}0&y\le1000\\0.2(y-1000)&y>1000\end{cases}`,'display'],
  ['加边海森矩阵','预算 $100 到 $250：◇',tex`\begin{bmatrix}0&-p_1&-p_2\\-p_1&U_{11}&U_{12}\\-p_2&U_{21}&U_{22}\end{bmatrix}`,'bare'],
  ['中文下标','市价 $25.50，◇',tex`P_{市场}-P_{均衡}=\Delta P`],
  ['多笔现金流','支出 $1,200、$250.60 和 $18，◇',tex`NPV=\sum_{t=0}^{n}\frac{C_t}{(1+r)^t}`],
  ['需求弹性','价格 $9.99→$12.50，◇',tex`\varepsilon=\frac{\partial Q}{\partial p}\frac{p}{Q}`],
  ['消费者剩余','成交价 $80，◇，上限 $200',tex`CS=\int_0^{Q^*}(P(q)-80)\,dq`],
  ['连续贴现','本金 $10,000.00，◇',tex`PV=\int_0^T c(t)e^{-rt}\,dt`,'bracket'],
  ['拉格朗日条件','支出 $150：◇',tex`\begin{aligned}\mathcal L&=U+\lambda(m-p^\top x)\\
\nabla_x\mathcal L&=\nabla U-\lambda p=0\end{aligned}`,'bare'],
  ['期权净收益','行权价 $100，权利金 $4.50，◇',tex`\max(S_T-K,0)-c_0`],
  ['投资组合方差','A 投入 $600，B 投入 $400，◇',tex`\sigma_p^2=w^\top\begin{pmatrix}a&c\\c&b\end{pmatrix}w`],
  ['行列式','成本 $300；◇',tex`\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc`,'display'],
  ['无穷级数','年金 $1,500，◇',tex`\sum_{k=1}^{\infty}\frac{A}{(1+r)^k}=\frac{A}{r}`],
  ['商品价格指数','基期 $100，本期 $125，◇',tex`I_{\text{价格}}=\frac{P_t}{P_0}\times100\%`],
  ['边际成本','固定成本 $100+◇，另付 $5',tex`\frac{q^2}{2}`],
  ['资本积累','初值 $20,000，◇',tex`\frac{dK}{dt}=sK^\alpha-\delta K`,'paren'],
];
for(const [name,pattern,formula,format='inline'] of examCases){
  test('金额混排 · '+name,()=>{
    const [open,close]={inline:['$','$'],display:['$$','$$'],bare:['',''],bracket:['\\[','\\]'],paren:['\\(','\\)']}[format];
    const source=pattern.replace('◇',()=>open+formula+close);
    const widget=processWidget('<p>'+source+'</p>');
    const paragraph=parseFragment(widget).childNodes.find(node=>node.tagName==='p');
    for(const text of [source,paragraph.childNodes.map(n=>n.value).join('')]){
      const result=isolateMath(text);
      assert.deepEqual(result.formulas.map(f=>f.tex),[formula],text);
      assert.equal(result.text.replace(result.formulas[0].token,'◇'),pattern);
      const html=renderMarkdown(text,{katex,factory:markdown});
      assert.equal(html.match(/class="katex"/g)?.length,1,text);
      assert.doesNotMatch(html,/math-invalid|math-pending|katex-error/);
    }
  });
}
