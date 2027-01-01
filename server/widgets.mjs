import { graphDocument } from './graph-widget.mjs';
import { functionPlot, relationMap } from './visual-widgets.mjs';
import { postProcessInteractiveHtml } from '@openmaic/generation';
import {parse} from 'parse5';
import {isolateMath} from '../public/markdown.js';

// OpenMAIC rewrites dollar pairs before the sandbox sees them. Encode only
// literal prices in prose, preserving the original bytes of scripts and attributes.
function protectPrices(html) {
  if(!/\$\d/.test(html))return html;
  const chunks=[];
  let cursor=0;
  const opaque=new Set(['script','style','code','pre','textarea','noscript','title','template']);
  const stack=[parse(html,{sourceCodeLocationInfo:true})];
  const ranges=[];
  while(stack.length){
    const node=stack.pop();
    if(opaque.has(node.tagName))continue;
    if(node.nodeName==='#text' && node.sourceCodeLocation && /\$\d/.test(node.value))ranges.push(node.sourceCodeLocation);
    for(const child of node.childNodes||[])stack.push(child);
  }
  for(const {startOffset,endOffset} of ranges.sort((a,b)=>a.startOffset-b.startOffset)){
    const {text,formulas}=isolateMath(html.slice(startOffset,endOffset));
    if(!/\$\d/.test(text))continue;
    let protectedText=text.replace(/(?<!\\)\$(?=\d)/g,'&#36;');
    for(const {token,raw} of formulas)protectedText=protectedText.replace(token,()=>raw);
    chunks.push(html.slice(cursor,startOffset),protectedText);
    cursor=endOffset;
  }
  return chunks.join('')+html.slice(cursor);
}

export function processWidget(html) {
  if (typeof html !== 'string' || !html.trim() || html.length > 180000) throw new Error('教具 HTML 不能为空或超过180KB。');
  return postProcessInteractiveHtml(protectPrices(html));
}
function stepsWidget(steps) {
  if(!Array.isArray(steps) || !steps.length)throw Error('请提供这张教具要展示的步骤。');
  return {kind:'steps',state:{step:0},steps};
}

export function teachingWidget(args) {
  switch (args.kind) {
    case 'steps': return stepsWidget(args.steps);
    case 'jsxgraph': return {kind:'jsxgraph',html:processWidget(graphDocument(args)),state:{}};
    case 'plot': return { kind: 'plot', html: processWidget(functionPlot(args)), state: {} };
    case 'relations': return { kind: 'relations', html: processWidget(relationMap(args)), state: {} };
    case 'html': return { kind: 'html', html: processWidget(args.html), state: {} };
    default: throw Error('未知教具类型。');
  }
}
