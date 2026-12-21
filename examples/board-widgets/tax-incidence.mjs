// An opt-in lesson example, never injected into the tutor's generic capabilities.
export const taxIncidence = {
  kind:'jsxgraph',blockId:'tax-incidence',title:'税负归宿与无谓损失',
  instruction:'调整单位税与供需斜率，比较买卖双方价格、税收和社会剩余。线性竞争市场，不含外部性；税率过高时停止交易。',
  boundingBox:[-15,230,165,-10],axes:true,equalUnits:false,
  xLabel:'数量 Q',yLabel:'单价 P',
  formula:String.raw`Q_0=\frac{80}{b+d},\quad Q_t=\max\left(0,\frac{80-t}{b+d}\right),\quad DWL=\frac{b+d}{2}(Q_0-Q_t)^2`,
  scene:`const b=parameter('demand','需求斜率 b',{min:0.25,max:3,value:1,step:0.25});
const d=parameter('supply','供给斜率 d',{min:0.25,max:3,value:1,step:0.25});
const t=parameter('tax','单位税 t',{min:0,max:120,value:20,step:1});
const q0=()=>80/(b()+d());
const qt=()=>Math.max(0,(80-t())/(b()+d()));
const pd=q=>100-b()*q, ps=q=>20+d()*q;
const pc=()=>pd(qt()), pp=()=>ps(qt());
curve('需求',pd,[0,160]);
curve('供给',ps,[0,160]);
curve('含税供给',q=>ps(q)+t(),[0,160]);
const shade=(vertices,color)=>board.create('polygon',vertices,{fillColor:color,fillOpacity:0.18,borders:{visible:false},vertices:{visible:false},highlight:false});
shade([[0,100],[0,pc],[qt,pc]],'#4c5baa');
shade([[0,20],[0,pp],[qt,pp]],'#27796d');
shade([[qt,pc],[q0,()=>pd(q0())],[qt,pp]],'#b45e2e');
board.create('segment',[[qt,pp],[qt,pc]],{strokeColor:'#865090',strokeWidth:4,highlight:false,fixed:true});
const fixed=value=>value.toFixed(2);
readout('无税数量',()=>fixed(q0()));
readout('成交数量',()=>fixed(qt()));
readout('买方价格',()=>qt()>0?fixed(pc()):'无成交');
readout('卖方价格',()=>qt()>0?fixed(pp()):'无成交');
readout('消费者税负',()=>qt()>0?fixed(pc()-pd(q0())):'无成交');
readout('生产者税负',()=>qt()>0?fixed(ps(q0())-pp()):'无成交');
readout('消费者剩余',()=>fixed(b()*qt()*qt()/2));
readout('生产者剩余',()=>fixed(d()*qt()*qt()/2));
readout('税收',()=>fixed(t()*qt()));
readout('无谓损失',()=>fixed((b()+d())*(q0()-qt())**2/2));
readout('市场状态',()=>qt()>0?'正常成交':'税额达到或超过 80，停止交易',{note:true});`
};
