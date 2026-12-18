'use strict';
(() => {
const M=globalThis.MJ;
const cut=(s,n=30)=>String(s||'').length>n?String(s).slice(0,n)+'…':String(s||'');
const modes={
  paper:{title:'纸单转录',source:'先按模板双人校录小批纸单，再导入经核实的本地表格',basis:'纸单字段与双录模板',cost:[2,3],fee:300,monthly:120,days:[2,4]},
  sheet:{title:'本地表格',source:'用校验过的表格副本手动导入，按版本保存，不回写原表',basis:'表格字段映射',cost:[1,1],fee:200,monthly:100,days:[1,2]},
  file:{title:'文件整理',source:'先提取脱敏文件索引，人工核对转录字段，再导入本地台账',basis:'文件转录与校对模板',cost:[2,3],fee:360,monthly:150,days:[2,4]},
  api:{title:'只读接口',source:'仅对获准字段进行只读同步，校验更新时间，失败退至脱敏快照',basis:'只读接口联调',cost:[3,5],fee:800,monthly:350,days:[3,6]},
  export:{title:'批量导出',source:'人工导出脱敏快照，按编号校验后批量导入，不调用在线接口',basis:'导出列与版本校验',cost:[1,2],fee:260,monthly:130,days:[1,3]},
  unknown:{title:'样本验证',source:'先在本机建立脱敏样本表，确认字段与读取方式后再评估接入',basis:'样本表与口径梳理',cost:[1,2],fee:200,monthly:100,days:[2,4]}
};
function constraints(f){
  const data=f.data||'', sys=f.system||'', privacy=f.privacy||'';
  const all=[sys,privacy,data].join('。');
  const offline=M.localOnly.test(Object.values(f).join('。'))||!privacy||!/可上云|可联网|允许.{0,6}云|可以上云|同意.{0,6}云/.test(privacy);
  const paper=/纸质|纸单|纸本|手写|纸制|纸张|纸档/.test(data+'。'+sys);
  const spreadsheet=/excel|xls|csv|表格|电子表|价目表|台账/i.test(all);
  const sheetOnly=/(?:仅|只能|只有|只许|只允|只用|只可|只接|限用|只剩|仅可|仅能|只支持|只能用|只在|只做|全靠|只让|只要|只留|只导入).{0,10}(?:excel|表格|CSV|纸质|离线文件|单机)|(?:离线|单机).{0,6}excel/i.test(all);
  const noApi=/无.{0,8}(?:接口|对接|系统|API)|没有.{0,10}(?:接口|API|系统|权限)|(?:不可|不能|禁止|没|未|无法|不|拒绝|不许|不得|关闭|暂不|不支持|不允许|无权).{0,8}(?:接|API|系统|ERP|读取|同步|联调)|只.{0,8}导出|仅.{0,8}导出|导出为主|接口.{0,6}(?:禁用|不可|不开放|关闭|无权)|不联[机网]|断网|只允许离线|只能离线|完全离线/i.test(all);
  const positiveSys=sys.replace(/(?:没有|无|不提供|没有开放|没开|未开放|不支持|不可|禁止|不能|无法|没法|不允许|未授权|不接|不提供).{0,6}(?:API|接口|ERP|CRM|联调|对接)/gi,"");
  const explicitApi=/(?:可以|允许|可|能|有|支持|提供|开放|具备|授权|已经|已|对接|接入|接).{0,12}(?:接口|API|接.{0,5}ERP|接.{0,5}CRM|读.{0,5}系统)|(?:ERP|CRM|WMS|MES|API|接口|系统).{0,6}(?:可用|只读|开放|可接|可读|能接)|只读接口/i.test(positiveSys);
  const needsOnline=/公有云|云端|互联网|在线|外网|SaaS|公网/i.test(sys)&&!/不用|不接|禁止|不使用|拒绝|不可/.test(sys);
  const coveredOffline=/离线|断网|单机|不联网|不能联网|不连接|仅本地|纯本地/.test(privacy);
  const conflicts=[];
  if(explicitApi&&(sheetOnly||noApi||coveredOffline))conflicts.push('接口描述与读取限制有冲突，暂按人工导入处理，待核实授权。');
  if(needsOnline&&offline)conflicts.push('现有系统可能依赖外网，先用获准的本地副本，不直接连接。');
  if(/可上云|允许上云|同意上云/.test(privacy)&&/(?:禁止|不能|不出|离线|不得|不允许|内网|只[用能]|仅限|不可)/.test(privacy))conflicts.push('资料使用边界不一致，先按更严格的本地限制执行。');
  const permitApi=explicitApi&&!sheetOnly&&!noApi&&!(needsOnline&&offline)&&!coveredOffline&&!paper;
  const mode=paper?'paper':permitApi?'api':(/导出|导入|快照/.test(sys)&&!/不可导出|没法导出|不能导出|禁止导出/.test(sys)&&!sheetOnly)?'export':spreadsheet?'sheet':/照片|扫描|PDF|图片|邮件|语音|文档|Word|聊天|文本|群聊|微信/i.test(data)?'file':'unknown';
  const connection=mode==='api'?(sys.match(/ERP|CRM|WMS|MES|SAP|金蝶|用友|进销存/i)?.[0]?.toUpperCase()||'业务系统'):'';
  const policy=offline?'本地处理 · 不向外部传送数据':'本地优先 · 外部服务须另行授权';
  const details=modes[mode];
  const path=(mode==='api'?(offline?'内网':'授权范围内')+connection+' · ':'')+details.title;
  const note=mode==='api'?(offline?'限内网可达、获批的只读接口，授权不明时先导出脱敏样本。':'只调用书面授权的只读接口，核对最小字段清单。'):'不写回业务系统，导入、复核与导出均在本机完成。';
  return {mode,...details,policy,path,note,conflicts,offline};
}
function diagnose(input,modelPick=''){
  const original=M.normalize(input),f=M.semantic?M.semantic(original):original,route=constraints(f);
  const budget=M.money(f.budget), limit=M.days(f.deadline);
  const domain=M.profile.find(p=>p[0]!=='general'&&p[1].test(f.industry||''))||
    M.profile.find(p=>p[0]!=='general'&&p[1].test([f.job,f.steps,f.data].join(' ')))||M.profile.at(-1);
  const [key,,label,base,columns]=domain;
  const allCandidates=[...base];
  const job=f.job||'', work=[job,f.steps].join(' ');
  const cross=[
    [/对账|应收|核销|账款|结算/,'reconcile'],[/报销|发票|票据/,'invoice'],[/库存|盘点|补货|缺货/,'stock'],
    [/询价|查价|报价|比价/,'quote'],[/客服|答疑|回复|解答|常见问题/,'faq'],[/采购订单|跟单|发货/,'order'],
    [/排期|排班|排产|进度表/,'schedule'],[/合同|条款/,'clause'],[/文档|归档|档案/,'archive'],
    [/回单|签收/,'receipt'],[/工单|报修|维修/,'ticket'],[/录入|抄写|抄录|汇总|转录|登记/,'collect'],
    [/日报|周报|统计|跟踪|催办/,'follow']
  ];
  const linked=cross.find(([cue])=>cue.test(job))?.[1];
  if(linked&&!allCandidates.includes(linked)&&(!base.some(c=>M.catalog[c].cue.test(job))||['reconcile','invoice'].includes(linked))&&!['care'].includes(key))allCandidates.splice(2,1,linked);
  const picks=allCandidates.map((id,index)=>{
    const c=M.catalog[id];
    const exact=job&&c.cue.test(job), context=work.trim()&&c.cue.test(work);
    let score=(3-index)*2+(exact?9:context?3:0);
    if(id===linked&&exact)score+=7;
    if(id===modelPick)score+=5;
    if(route.mode==='api'&&c.complexity===2)score+=6;
    if(['paper','unknown'].includes(route.mode)&&c.complexity===0)score+=5;
    if(route.mode==='sheet'&&id==='price')score+=4;
    if(budget!==null&&budget<10000&&c.complexity===0)score+=3;
    if(limit!==null&&limit<=10&&c.complexity===0)score+=2;
    const a=exact?'直接对应「'+cut(job,20)+'」':id===modelPick?'模型在本地候选中建议优先复核':route.mode==='api'&&c.complexity===2?'只读数据可支持跨表核查':route.mode==='sheet'&&id==='price'?'先保证本地价目数据可用':c.complexity===0?'可先用小批样本核实字段':context?'与现有处理步骤相关':'补齐'+(key==='general'?'业务':label)+'流程的复核环节';
    return {...c,id,score,reason:a,columns:base.includes(id)?columns:c.input};
  }).sort((a,b)=>b.score-a.score);
  const missing=M.orderedKeys.filter(k=>!f[k]).map(k=>M.fields[k][0]);
  const warnings=[...route.conflicts];
  if(route.mode==='paper')warnings.push('纸单先双人核录，未计入批量识别、扫描设备与历史补录。');
  if(route.mode==='unknown')warnings.push('数据读取方式待核实，按单份样表估算，暂不含系统联调。');
  if(!f.privacy)warnings.push('数据边界未知，按仅限本机和脱敏样本处理。');
  if(f.budget&&budget===null)warnings.push('预算未提供可比较的人民币上限，暂不判断是否超支。');
  if(f.deadline&&limit===null)warnings.push('未换算相对日期或工作日，请与负责人补充日历天数。');
  if(!f.job||key==='general')warnings.push('业务重点仍需现场确认，以下为候选试点，未认定为已发生的问题。');
  const focus=f.job?('围绕「'+cut(f.job,30)+'」'):'暂按'+cut(f.industry||'一般业务',15)+'的常见场景';
  const risk=route.mode==='paper'?'原件与录入结果可能不一致，需逐项保留出处和双人校核。':
    route.mode==='api'?'数据时间戳与授权范围可能不一致，需先验证接口权限及回退路径。':
    route.mode==='sheet'?'表格版本与列名可能变化，需先固定编号、版本和必填规则。':
    '需先验证材料能否按统一编号关联，避免异常记录混入正式结果。';
  const tomorrow='明天由'+picks[0].role+'准备 10 份脱敏样本，含 2 份异常，列出'+picks[0].columns+'。请'+(picks[0].review.match(/^.*?(?:主管|经理|负责人|店长|主任|经纪人|授权法务|经办人|店员|会计|协调员)/)?.[0]||'业务负责人')+'写下人工判定依据，先跑一次对照。';
  const summary=focus+'，建议从「'+picks[0].name+'」开始。'+risk;
  return {f:original,route,budget,limit,key,label,picks,missing,warnings,tomorrow,summary};
}
Object.assign(M,{modes,cut,constraints,diagnose});
})();
