import assert from 'node:assert/strict';
import {test} from 'node:test';
import katex from 'katex';
import factory from 'markdown-it';
import {isolateMath,renderMarkdown} from '../public/markdown.js';

const cases = [
  ['金额与偏导',String.raw`预算 $100 到 $250，条件 $\frac{\partial U}{\partial x_1}=\lambda p_1$。`,1],
  ['英语金额','Price $100 to $250; profit $R-C$.',1],
  ['纯金额','价格 $5 与 $10，范围 $5-$10。',0],
  ['中文下标','$x_{净利润}=R-C$',1],
  ['希腊字母','$α$',1],
  ['相邻公式','$x$$y$',2],
  ['多行推导',String.raw`\begin{aligned}TR&=pq\\\pi&=TR-TC\end{aligned}`,1],
  ['矩阵',String.raw`$$\begin{pmatrix}a&b\\c&d\end{pmatrix}$$`,1],
  ['积分',String.raw`$\int_0^1 x^2\,dx=\frac13$`,1],
  ['分段函数',String.raw`\[f(x)=\begin{cases}x^2&x\ge0\\-x&x<0\end{cases}\]`,1],
  ['拉格朗日',String.raw`$\mathcal{L}=U(x_1,x_2)+\lambda(m-p_1x_1-p_2x_2)$`,1],
  ['中文正文保持文字','$净利润与成本$，再看 $x^2$。',1],
  ['代码与转义','\\$100，代码 `$x$` 与 $x^2$。',1],
  ['围栏代码','```js\nconst price = "$100"; // $x^2$\n```\n\n$y^2$',1],
  ['数字比例','$1:1:1$ 与 $0.5$',2],
];
for (const [name,source,count] of cases) test(name,()=>{
  assert.equal(isolateMath(source).formulas.length,count);
  const html=renderMarkdown(source,{factory,katex});
  assert.equal((html.match(/class="mindalong-math(?: mindalong-math-display)?"/g)||[]).length,count);
  assert.doesNotMatch(html,/class="math-invalid|MENTORYMATH/);
  if(name==='金额与偏导')assert.match(html,/\$100 到 \$250/);
});

test('流式未闭合公式与金额保持不同状态',()=>{
  assert.equal(isolateMath('$x_{净利润}',{streaming:true}).formulas[0]?.pending,true);
  assert.equal(isolateMath('$100',{streaming:true}).formulas.length,0);
  assert.match(renderMarkdown('$$x^2',{factory,katex}),/math-invalid/);
  for(const source of ['$100_{含税} 与 $250','$x_{净利润}正文$'])assert.equal(isolateMath(source).formulas.length,0);
  const mixed=isolateMath('$α$$100 to $250');
  assert.deepEqual(mixed.formulas.map(f=>f.tex),['α']);
  assert.ok(mixed.text.endsWith('$100 to $250'));
});
