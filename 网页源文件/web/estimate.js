'use strict';
(() => {
const M=globalThis.MJ;
const number=n=>n.toLocaleString('zh-CN');
const yuan=n=>'¥'+number(n);
const range=(pair,unit='')=>pair[0]===pair[1]?number(pair[0])+unit:number(pair[0])+'–'+number(pair[1])+unit;
const cash=pair=>yuan(pair[0])+(pair[0]===pair[1]?'':'–'+number(pair[1]));
const plus=(a,b)=>a.map((n,i)=>n+b[i]);
const sum=arr=>arr.reduce(plus,[0,0]);
const elapsed=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
function defaults(d){
  const r=d.route;
  return {rate:1100,items:Object.fromEntries(d.picks.map(p=>[p.id,{
    input:[...r.cost],logic:[2+p.complexity,3+p.complexity*2],check:[1,2],
    fee:r.fee+p.complexity*180,support:r.monthly+p.complexity*80,
    reserve:[...r.days]
  }]))};
}
function validated(d,raw){
  const spec=defaults(d);
  if(raw==null)return spec;
  function read(value,min,max,label){
    if(value==null||String(value).trim()===''||!/^\d+$/.test(String(value))||+value<min||+value>max)throw Error(label+'须为 '+min+' 至 '+max+' 之间的整数');
    return Number(value);
  }
  spec.rate=read(raw.rate,1,99999,'人日单价');
  for(const p of d.picks){
    const item=raw.items?.[p.id];
    if(!item)throw Error('方案发生变化，请先恢复估价参数');
    const to=spec.items[p.id];
    for(const k of ['input','logic','check','reserve']){
      const pair=[0,1].map(i=>read(item[k]?.[i],k==='reserve'?0:1,365,p.name+'的天数'));
      if(pair[0]>pair[1])throw Error(p.name+'的下限不得高于上限');
      to[k]=pair;
    }
    to.fee=read(item.fee,0,9999999,'一次性杂费');
    to.support=read(item.support,0,9999999,'每月支持费');
  }
  return spec;
}
function estimate(d,custom){
  const spec=validated(d,custom), {rate}=spec;
  const plans=d.picks.map((p,i)=>{
    const cfg=spec.items[p.id];
    const modules=[[d.route.basis,cfg.input],['规则实现与异常处理',cfg.logic],['复核测试与交接',cfg.check]].map(([name,pd])=>({name,pd,amount:pd.map(x=>x*rate)}));
    const pd=sum(modules.map(m=>m.pd)), labour=sum(modules.map(m=>m.amount));
    const total=labour.map(x=>x+cfg.fee), calendar=pd.map((x,j)=>Math.ceil(7*x/5)+cfg.reserve[j]);
    const costState=d.budget==null?'预算待核':d.budget<total[0]?'至少差 '+yuan(total[0]-d.budget):d.budget<total[1]?'上限差 '+yuan(total[1]-d.budget):'预算可覆盖';
    const timeState=d.limit==null?'期限待核':d.limit<calendar[0]?'至少需延长 '+(calendar[0]-d.limit)+' 天':d.limit<calendar[1]?'需预留 '+(calendar[1]-d.limit)+' 天':'工期可覆盖';
    return {...p,no:i+1,cfg,modules,pd,labour,total,calendar,costState,timeState};
  });
  const all=sum(plans.map(p=>p.total)), monthly=plans.reduce((n,p)=>n+p.cfg.support,0);
  const allDays=sum(plans.map(p=>p.calendar));
  const P=plans[0], b=d.budget, l=d.limit, warnings=[...d.warnings];
  const failsBudget=b!==null&&b<P.total[1], failsTime=l!==null&&l<P.calendar[1];
  const scope='只试「'+P.name+'」的一个模板、一个规则和一轮人工复核，使用 10 份已录入的本地样本，不含部署、接口及持续支持。';
  const trial=[rate*2,rate*3], trialDays=[3,5];
  let action;
  if(failsBudget||failsTime){
    const why=[];
    if(failsBudget)why.push('首项'+(b<P.total[0]?'最低价仍差 '+yuan(P.total[0]-b):'上限超出 '+yuan(P.total[1]-b)));
    if(failsTime)why.push('首项'+P.timeState);
    if((b!==null&&b<trial[0])||(l!==null&&l<trialDays[0])){
      action=why.join('，')+'。缩小验证也需 '+cash(trial)+'、3–5 天'+(b!=null&&b<trial[0]?'，最低还差 '+yuan(trial[0]-b):'')+'。先由内部整理样表，暂缓外包。';
    }else{
      action=why.join('，')+'。'+scope+'按 2–3 人日估 '+cash(trial)+'、3–5 天。'+((b!=null&&b<trial[1])||(l!=null&&l<5)?'需先锁定固定范围与上限。':'');
    }
  }else{
    action='首期先做「'+P.name+'」，'+cash(P.total)+'，约 '+range(P.calendar,' 个日历天')+'。'+(b==null?'预算未定，先确认上限再立项。':'该项一次性估价在预算内，月费另计。')+(l==null?'交付期限待核。':'');
  }
  const delta=b==null?'未指定一次性预算。':b<all[0]?'如三项全做，最低仍差 '+yuan(all[0]-b)+'。':b<all[1]?'如三项全做，上限超出 '+yuan(all[1]-b)+'。':'三项一次性估价可由预算覆盖。';
  if(l!==null&&l<allDays[0])warnings.push('若依次完成三项，最少约 '+allDays[0]+' 天，超过当前期限，建议分期验收。');
  return {...d,spec,plans,all,monthly,allDays,action,delta,warnings,trial,trialDays};
}
function report(payload){
  const d=M.diagnose(payload.f,payload.pick);
  const result=estimate(d,payload.custom);
  return {...result,name:M.safe(payload.name,32)||d.f.industry||'未命名企业',sample:Boolean(payload.sample),
    model:d.picks.some(p=>p.id===payload.pick)?'模型辅助排序 · 规则估价':'规则诊断',
    elapsed:Number(payload.ms)<1000?'不足 1 秒':elapsed(Math.max(0,Math.min(31536000000,Number(payload.ms)||0))),
    version:Math.max(1,Math.min(100000,Math.floor(+payload.version||1))),
    questions:Math.max(0,Math.min(10,Math.floor(+payload.questions||0))),date:M.tidy(payload.date,20)};
}
Object.assign(M,{number,yuan,range,cash,sum,elapsed,defaults,validated,estimate,report});
})();
