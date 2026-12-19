'use strict';
(() => {
const M=globalThis.MJ,{ico:I,esc:E,range}=M;
const $=s=>document.querySelector(s);
const main=$('#main'),dialog=$('#dialog');
const service=location.protocol.startsWith('http');
let status={pdf:false,model:false},backup=null,busy=false,toastTimer;
let lang='zh-CN';
try { lang=M.locale(new URL(location.href).searchParams.get('lang')||localStorage.getItem('mingjing-language')); } catch {}
let S=fresh();
const t=(key,...args)=>M.tr(lang,key,...args), L=(cn,en,ja)=>M.say(lang,cn,en,ja);
const present=r=>M.present(r,lang), money=v=>lang==='en'||lang==='ja'?'CNY '+M.number(v):M.yuan(v);
const yuan=money,cash=pair=>lang==='en'||lang==='ja'?'CNY '+M.range(pair):M.cash(pair);
const fname=k=>M.fieldName(k,lang), fv=(k,v)=>M.viewField(k,v,lang), alias=n=>M.viewName(n,lang);
const localizedSamples=()=>M.samples.map((s,i)=>M.sampleAt(i,lang));
function langControl(){
 return `<label class="language" title="${t('切换语言')}"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/></svg><select id="language" aria-label="${t('语言')}">${Object.entries(M.languages).map(([k,v])=>`<option lang="${k}" value="${k}" ${lang===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
}
function sayMessage(m){
 if(m.sampleId!=null)return M.sampleAt(m.sampleId,lang).text;
 if(m.changed)return t('已修改 {0}',m.changed.length?m.changed.map(fname).join(lang==='en'?', ':'、'):t('企业简称'));
 return m.type==='user'&&!m.preset?m.text:t(m.text);
}
document.addEventListener('change',ev=>{
 if(ev.target.id!=='language')return;
 if(busy){ev.target.value=lang;return}
 const scroll=window.scrollY,old=lang;
 lang=M.locale(ev.target.value);try{localStorage.setItem('mingjing-language',lang)}catch{}
 if(old!==lang){if(lang!=='zh-CN')S.privateSession=true;$('#notice').hidden=true;render();window.scrollTo(0,scroll);}
});
function fresh(){return {stage:1,tab:0,cost:0,privateSession:lang!=='zh-CN',started:0,fields:{},name:'',messages:[],skipped:[],count:1,q:null,sample:false,draft:'',custom:null,result:null,previous:null,payload:null,reason:'',version:0};}
function button(act,label,icon='',cls='btn',attr=''){
  return `<button type="button" class="${cls}" data-a="${act}" ${attr}>${icon?I(icon):''}${label}</button>`;
}
function toast(text,error=false){
  const el=$('#notice');clearTimeout(toastTimer);el.hidden=false;el.textContent=t(text);el.className=error?'error':'';
  toastTimer=setTimeout(()=>{el.hidden=true;},error?6200:3300);
}
function close(){if(dialog.open)dialog.close();dialog.innerHTML='';dialog.className='';}
function modal(title,content,cls=''){
  close();dialog.className=cls;dialog.innerHTML=`<div class="modalhead"><h2 id="dialog-title">${E(title)}</h2>${button('close','','close','iconbtn','aria-label="'+t('关闭')+'"')}</div>${content}`;
  dialog.showModal();
}
function begin(){if(!S.started)S.started=Date.now();}
function timer(){
  const el=$('#time');if(!el)return;
  el.textContent=S.stage===3?t(S.result.elapsed):S.started?M.elapsed(Date.now()-S.started):'00:00';
}
setInterval(timer,500);
function go(stage){
  if(busy)return;
  if(stage===2&&!S.messages.length&&!Object.keys(S.fields).length){toast(t('先输入业务描述，或选择一个虚构样例。'));$('#answer')?.focus();return;}
  if(stage===3&&!S.result)return;
  S.stage=stage;render();window.scrollTo({top:0,behavior:'instant'});
}
function top(){
  document.documentElement.lang=lang;
  document.title=t('明径')+' · '+t('企业 AI 转型诊断');
  $('.brand strong').textContent=t('明径');$('.brand span').textContent=t('企业 AI 转型诊断');
  $('#steps').setAttribute('aria-label',t('诊断步骤'));
  $('#steps').innerHTML=[t('业务访谈'),t('核对信息'),t('诊断报告')].map((label,i)=>`<button data-a="go:${i+1}" ${i===2&&!S.result||i===1&&!S.messages.length&&!Object.keys(S.fields).length?'disabled':''} ${S.stage===i+1?'aria-current="step"':''} class="step ${S.stage===i+1?'active':S.stage>i+1?'done':''}"><span>${S.stage>i+1?I('check',14):i+1}</span>${label}</button>`).join('<i></i>');
  $('#tools').innerHTML=langControl()+button('samples',t('样例报告'),'folder','link')+button('new',t('新建诊断'),'add','btn small');
  $('#foot').innerHTML=`<span>${I('shield',15)} ${t('访谈保留在本页内存，关闭或刷新后清除。请勿输入个人信息和商业秘密。')}</span>
  <span>${!service?t('离线文件版'):status.model?t('模型可选 · 默认关闭'):t('本地规则诊断')}　·　${t('估价仅供讨论')}</span>`;
}
function heading(title,sub){
  return `<div class="heading"><div><h1>${title}</h1><p>${sub}</p></div><div class="timing">${I('clock',17)} <span>${S.stage===3?t('出报告用时'):t('访谈用时')}</span><b id="time">00:00</b></div></div>`;
}
function avatar(){return `<img class="avatar" src="brand.svg" width="30" height="30" alt="${t('明径')}">`;}
function profile(){
  const used=M.orderedKeys.filter(k=>S.fields[k]).length;
  return `<aside class="panel profile"><div class="section-head"><h2>${I('doc',20)} ${t('企业画像')}</h2>${button('edit',t('编辑'),'pen','link')}</div>
    <div class="meterline"><span>${used===10?t('信息已补齐'):used?t('已提取信息'):t('随访谈自动更新')}</span><b>${used} <em>${t('/ 10 项')}</em></b></div>
    <div class="meter" aria-label="${t('已填写 {0} 项',used)}">${M.orderedKeys.map((k,i)=>`<i class="${i<used?'on':''}"></i>`).join('')}</div>
    <div class="fields">${M.orderedKeys.map(k=>`<button class="field" data-a="edit:${k}" title="${E(fname(k)+' · '+(fv(k,S.fields[k])||t('点击补充')))}"><span>${fname(k)}</span><b class="${S.fields[k]?'':'empty'}">${E(fv(k,S.fields[k])||(S.skipped.includes(k)?t('待确认'):t('待补充')))}</b>${I('pen',14)}</button>`).join('')}</div>
    <div class="profilefoot">${button('go:2',t('核对企业信息')+' '+I('arrow'),'','btn primary full',!S.messages.length&&!used?'disabled':'')}
    <p>${used===10?t('核对后即可生成 3 项建议及报价。'):t('可随时核对，缺失信息会标为待确认。')}</p></div></aside>`;
}
function welcome(){
  return `<div class="welcome">${M.contours}<div><div class="eyebrow">${I('spark',17)} ${t('明径诊断助手')}</div>
    <h3>${t('从一件费时的工作开始')}</h3><p>${t('请简单介绍你的业务，说说最想改进哪项工作。知道多少就说多少，我会接着问。')}</p>
    </div>${M.figure}</div>
    <div class="try"><div class="tryhead">${t('试用虚构企业')} <span>${t('选择后可继续修改')}</span></div><div class="samplegrid">${localizedSamples().map((s,i)=>`<button data-a="use:${i}" class="sample" title="${E(s.text)}"><span class="sico c${i}">${I(s.icon,20)}</span>${I('right',15)}<strong>${s.title}</strong><small>${s.tag}</small></button>`).join('')}</div></div>
    ${backup?button('restore',t('恢复上一份访谈'),'refresh','link restore'):''}`;
}
function chat(){
  const q=S.q;
  return `<div class="thread" id="thread" aria-live="polite">
    <div class="bot">${avatar()}<div><strong>${t('明径诊断助手')}</strong><p>${t('请介绍一下你的业务和最想改进的工作。')}</p></div></div>
    ${S.messages.map(m=>m.type==='user'?`<div class="human"><p>${E(sayMessage(m))}</p></div>`:
      `<div class="bot">${avatar()}<div><strong>${m.no?t('第 {0} 问',m.no):t('信息更新')}</strong><p>${E(sayMessage(m))}</p></div></div>`).join('')}
    ${q?`<div class="bot"><div>${avatar()}</div><div><strong>${t('第 {0} 问',S.count)}</strong><p>${E(t(q.q))}</p>
      ${q.choices.length?`<div class="chips">${q.choices.map((v,i)=>button('reply:'+i,E(t(v)),'','chip')).join('')}</div>`:''}</div></div>`:
    `<div class="bot">${avatar()}<div><strong>${t('访谈摘要已就绪')}</strong><p>${Object.keys(S.fields).length===10?t('关键信息已经齐全。'):t('其余信息会标为待确认。')}${t('可继续补充，也可先核对企业信息。')}</p>${button('go:2',t('核对企业信息')+' '+I('arrow',16),'','link continue')}</div></div>`}
    </div>`;
}
function interview(){
  const active=S.messages.length>0;
  const hint=(S.q?t(S.q.hint):'')||(active?t('补充或更正条件，例如，预算改为 2 万元'):t('例如，12 人五金批发商，每天核对 40 份询价，本地 Excel 查价，预算 8000 元，客户资料不能上云。'));
  main.innerHTML=heading(t('企业 AI 转型快速诊断'),t('最多 10 问，生成 3 项智能体建议、落地工期与费用区间。'))+`
  <div class="work"><section class="panel talk"><div class="section-head"><h2>${I('chat',20)} ${t('业务访谈')}</h2><div class="qcount"><span class="dot"></span> ${t('第')} <b>${S.count}</b> ${t('/ 10 问')}</div></div>
    ${active?chat():welcome()}
    <div class="editorarea">
      <div class="compose"><textarea id="answer" aria-label="${t('业务描述或回答')}" placeholder="${E(hint)}" rows="3" maxlength="1200">${E(S.draft)}</textarea>
      <div class="composebar"><span class="shortcut">${t('Enter 发送　Shift + Enter 换行')}</span>
      ${S.q?button('skip',t('跳过此问'),'','link muted'):''}${button('send',t('发送')+' '+I('send',16),'','btn primary send',S.draft.trim()?'':'disabled')}</div></div>
      <div class="editorhint"><span>${I('lock',14)} ${t('本地处理，请使用脱敏信息')}</span>${active?button('go:2',t('直接核对')+' '+I('right',14),'','link mini'):`<span class="smallnote">${t('输入后开始计时')}</span>`}</div>
    </div></section>${profile()}</div>`;
  const thread=$('#thread');if(thread)thread.scrollTop=thread.scrollHeight;
}
function invalidate(){
  if(S.result)S.previous={report:S.result,payload:S.payload};
  S.result=null;S.payload=null;S.custom=null;S.reason='';
}
function addQuestion(){
  const next=M.nextQuestion(S.fields,S.skipped,S.count);
  S.q=next;
  if(next)S.count++;
}
function send(answer,skip=false,preset=false,sampleId=null){
  const s=String(answer||'').trim().slice(0,1200);if(!s&&!skip){toast(t('请先输入一段业务描述。'));return;}
  begin();invalidate();
  const q=S.q;
  if(q)S.messages.push({type:'bot',text:q.q,no:S.count});
  S.messages.push({type:'user',preset:preset||skip,sampleId,text:skip?'先跳过，标为待确认':s});
  if(lang!=='zh-CN'||/[ぁ-ヿ]|\b[a-z]{5,}\b/i.test(s))S.privateSession=true;
  const parsed=skip?{}:sampleId!==null||preset?M.updates(S.fields,s,q?.keys||[]):(M.intake||M.updates)(S.fields,s,q?.keys||[],lang);
  if(q)for(const key of q.keys)if(!parsed[key]&&!S.skipped.includes(key))S.skipped.push(key);
  if(parsed.system&&/只|改|离线|禁|目前|取消|不能|不用|移除|换成/.test(parsed.system)&&!parsed.data&&S.fields.data&&/ERP|CRM|WMS|MES|接口|平台|系统/i.test(S.fields.data))delete S.fields.data;
  Object.assign(S.fields,parsed);
  S.skipped=S.skipped.filter(k=>!S.fields[k]);S.draft='';
  if(!Object.keys(parsed).length&&!skip&&!q)S.messages.push({type:'bot',text:'还没有识别到确定条件。可逐项回答，或点「编辑」直接填写。'});
  addQuestion();render();
  if(innerWidth>800)$('#answer').focus({preventScroll:true});
}
function startSample(index){
  if(S.started||S.messages.length||Object.keys(S.fields).length)backup=S;
  S=fresh();const sample=M.samples[index];S.sample=true;S.name=sample.name;
  send(sample.text,false,false,index);window.scrollTo(0,0);
}
function edit(key=''){
  modal(t('编辑企业信息'),`<form id="profileform"><div class="modalbody"><p class="helper">${t('可直接修改提取结果。清空字段后将标为待确认，修改不增加提问次数。')}</p>
    <div class="formgrid"><label class="span2">${t('企业简称（选填）')}<input name="name" maxlength="32" value="${E(alias(S.name))}" placeholder="${t('请用代号或虚构名称')}"></label>
    ${M.orderedKeys.map(k=>`<label class="${['steps','job'].includes(k)?'span2':''}">${fname(k)}<input name="${k}" maxlength="${k==='steps'?100:64}" placeholder="${M.fieldName(k,lang,1)}" value="${E(fv(k,S.fields[k]))}"></label>`).join('')}</div>
    <p id="formerror" role="alert"></p></div><div class="modalfoot">${button('close',t('取消'))}<button class="btn primary" type="submit">${t('保存修改')}</button></div></form>`,'large');
  const form=$('#profileform');
  if(key){form.elements[key].focus();form.elements[key].select();}
  form.onsubmit=ev=>{
    ev.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    if(data.name===alias(S.name))data.name=S.name;
    for(const k of M.orderedKeys)if(data[k]===fv(k,S.fields[k]))data[k]=S.fields[k]||'';
    const f=M.normalize(data);
    if(!Object.keys(f).length&&!S.messages.length){$('#formerror').textContent=t('请至少补充一项信息。');return;}
    if(data.budget&&/^\s*[-−负]/.test(data.budget)){$('#formerror').textContent=t('预算不能为负数。');return;}
    const changed=M.orderedKeys.filter(k=>S.fields[k]!==f[k]);
    const name=M.safe(data.name,32);
    if(changed.length||S.name!==name){
      begin();invalidate();S.fields=f;S.name=name;
      const keepQuestion=S.stage===1&&S.q&&S.q.keys.every(k=>!f[k]);if(S.q&&!keepQuestion){S.messages.push({type:'bot',text:S.q.q,no:S.count});}
      S.messages.push({type:'bot',changed,text:''});
      S.skipped=S.skipped.filter(k=>!f[k]);S.skipped.push(...changed.filter(k=>!f[k]));
      if(!keepQuestion) {S.q=null;if(S.stage===1)addQuestion();}
    }
    close();if(S.stage===3)go(2);else render();toast(t('企业信息已更新'));
  };
}
function allowModel(){
  return lang==='zh-CN'&&!S.privateSession&&status.model&&!M.localOnly.test(JSON.stringify(S.fields))&&/(?:允许|同意|可|可以).{0,4}(?:上云|云端|云服务)/.test(S.fields.privacy||'');
}
function review(){
  const d=present(M.diagnose(S.fields));
  main.innerHTML=heading(t('核对企业现状'),t('核对自动提取的条件。未确认的信息将在报告中单独标注。'))+`
    <div class="work review"><section class="panel"><div class="section-head"><h2>${I('building',20)} ${E(alias(S.name)||d.f.industry||t('企业信息'))}${S.sample?`<span class="badge">${t('虚构样例')}</span>`:''}</h2>${button('edit',t('编辑信息'),'pen','link')}</div>
    <div class="reviewlist">${M.orderedKeys.map(k=>`<button data-a="edit:${k}" class="reviewrow"><span>${fname(k)}</span><b class="${d.f[k]?'':'empty'}">${E(d.f[k]||t('待确认'))}</b>${I('pen',15)}</button>`).join('')}</div>
    </section><aside><section class="panel boundaries"><div class="section-head"><h2>${I('shield',20)} ${t('实施边界')}</h2></div>
    <div class="boundarybody"><h3>${E(d.route.path)}</h3><p>${E(d.route.source)}${L("。","","")}</p>
      <span class="label">${t('数据限制')}</span><p class="green">${E(d.route.policy)}</p>
      <div class="twocol"><div><span class="label">${t('预算上限')}</span><b>${d.budget==null?t('待确认'):yuan(d.budget)}</b></div><div><span class="label">${t('目标日历天数')}</span><b>${d.limit==null?t('待确认'):t('{0} 天',d.limit)}</b></div></div>
      ${d.warnings.length?`<div class="caution">${d.warnings.map(w=>`<p>${E(w)}</p>`).join('')}</div>`:''}
      <p class="modelnote">${I('lock',15)} ${allowModel()?t('可选模型辅助，仅提交预设分类及约束标签。'):status.model?t('本地限制生效，模型未调用。'):t('当前使用规则诊断，未连接外部模型。')}</p>
      ${allowModel()?`<label class="opt"><input id="authorize" type="checkbox">${t('本次授权 SAIG 辅助排序')}</label>`:''}
      ${button('generate',t('确认并生成报告')+' '+I('arrow'),'','btn primary full')}
      ${button('go:1',t('返回访谈'),'back','link return')}
    </div></section></aside></div>`;
}
function payload(fields=S.fields,name=S.name,sample=S.sample,pick='',custom=S.custom){
  return {f:fields,name,sample,pick,custom,date:new Date().toLocaleDateString('zh-CN').replaceAll('/','.'),ms:S.started?Date.now()-S.started:0,version:S.version+1,questions:S.count};
}
async function generate(){
  const btn=$('[data-a="generate"]');if(busy)return;
  busy=true;btn.disabled=true;btn.textContent=t('正在核对条件…');
  let pick='';
  S.reason='';
  try{
    if($('#authorize')?.checked&&allowModel()){
      btn.textContent=t('正在请求候选排序…');
      try{
        const res=await fetch('/api/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({f:S.fields,lang,consent:true}),signal:AbortSignal.timeout(17000)});
        const obj=await res.json();pick=obj.pick||'';S.reason=obj.reason||t('模型不可用，使用规则诊断');
      }catch{S.reason=t('模型响应异常，使用规则诊断');}
    }
    const data=payload(S.fields,S.name,S.sample,pick),report=M.report(data);
    if(S.result)S.previous={report:S.result,payload:S.payload};
    S.result=report;S.payload=data;S.version=data.version;S.tab=0;S.cost=0;busy=false;go(3);
    toast(S.reason||t('诊断报告已生成，可下载或调整估价。'));
  }catch(e){busy=false;btn.disabled=false;btn.textContent=t('重新生成报告');toast(e.message,true);}
}

function assessment(r){
  const p=r.plans[0];
  const metric=(label,value,state,max,ceiling)=>{
    const flag=max==null?'pending':ceiling>max?'risk':'fit';
    return `<div class="metric"><span>${label}</span><strong>${value}</strong><small class="${flag}">${I(flag==='fit'?'check':'info',15)} ${E(state)}</small></div>`;
  };
  return `<section class="insight">
    ${M.contours}
    <div class="verdict">
      <div class="eyebrow">${I('target',17)} P${p.no}　${t('优先试点')}<i></i>${E(r.route.path)}</div>
      <h2>${E(p.name)}</h2><p aria-label="${t('核心判断')}">${E(r.summary)}</p>
    </div>
    <div class="indicators">
      ${metric(t('一次性费用'),cash(p.total),p.costState,r.budget,p.total[1])}
      ${metric(t('日历工期'),t('{0} 天',range(p.calendar)),p.timeState,r.limit,p.calendar[1])}
    </div>
  </section>`;
}
// All three intervals share a zero baseline and the same maximum.
function estimateBand(p,scale){
  const [lo,hi]=p.total.map(n=>100*n/scale);
  return `<div class="band" aria-hidden="true"><i style="left:min(${lo}%,100% - 3px);width:${hi-lo}%"></i></div>`;
}
function recommendation(r){
  const p=r.plans[0],risk=(r.budget!=null&&p.total[1]>r.budget)||(r.limit!=null&&p.calendar[1]>r.limit);
  return `<div class="advice ${risk?'attention':''}"><h3>${I(risk?'info':'flag',18)} ${t('实施建议')}</h3><p>${E(r.action)}</p></div>`;
}
function cards(r){
  const scale=Math.max(...r.plans.map(p=>p.total[1]));
  return `<div class="proposals">
    <section class="panel planlist">
      <div class="section-head"><h2>${I('grid',19)} ${L('方案对比','Compare proposals','提案の比較')}</h2>
        <span class="legend">${L('横条表示一次性费用区间','Bars show one-time fee ranges','バーは初期費用の範囲を表示')}</span>
      </div>
      ${r.plans.map((p,i)=>`<article class="plan">
        <div class="overview">
          <div class="planhead"><span class="priority p${i}">P${p.no}</span><div><h3>${E(p.name)}</h3>
            <p class="because">${[t('优先试点'),t('后续衔接'),t('按需扩展')][i]} · ${E(p.reason)}</p>
          </div></div>
          <div class="planprice"><strong>${cash(p.total)}</strong>${estimateBand(p,scale)}</div>
          <div class="duration">${I('calendar',16)} ${t('{0} 天',range(p.calendar))}</div>
        </div>
        <div class="execution">
          <span>${I('file',15)} ${E(p.output)}</span>
          ${button('detail:'+i,t('查看执行步骤与验收')+' '+I('right',15),'','link','aria-label="'+E(p.name+' · '+t('查看执行步骤与验收'))+'"')}
        </div>
      </article>`).join('')}
    </section>
    <aside class="panel decisions">
      ${recommendation(r)}
      <div class="tomorrow"><h3>${I('calendar',18)} ${t('明天先做什么')}</h3><p>${E(r.tomorrow)}</p></div>
      <div class="reviewer"><h3>${I('usercheck',18)} P1 · ${t('人工复核')}</h3><p>${E(r.plans[0].review)}</p></div>
      ${button('showcost:0',t('查看估价依据')+' '+I('arrow',17),'','btn full')}
    </aside>
  </div>`;
}
function localPriceTable(p,spec){
  const rows=p.modules.map(m=>[m.name,range(m.pd),yuan(spec.rate),cash(m.amount)]);
  rows.push([t('部署与初始配置'),t('一次性'),'—',yuan(p.cfg.fee)]);
  const row=(cells,k)=>'<tr>'+cells.map(c=>'<' +k+'>'+E(c)+'</'+k+'>').join('')+'</tr>';
  return `<table class="costs"><thead>${row(['工作模块','投入 / 人日','日单价','费用区间'].map(k=>t(k)),'th')}</thead><tbody>${rows.map(c=>row(c,'td')).join('')}</tbody><tfoot>${row([t('一次性合计'),range(p.pd),'',cash(p.total)],'th')}</tfoot></table>`;
}
function costView(r,index=0){
  const p=r.plans[index],scale=Math.max(...r.plans.map(item=>item.total[1]));
  return `<div class="costlayout"><div class="panel estimatecard"><div class="section-head"><h2>${I('chart',20)} ${t('分项工作量与费用')}</h2>${button('custom',t('调整估价'),'settings','link')}</div>
    <div class="estimatebody"><div class="segmented">${r.plans.map((v,i)=>button('cost:'+i,'P'+v.no+' '+E(v.name),'','seg '+(i===index?'active':''),'aria-pressed="'+(i===index)+'"')).join('')}</div>
    <div class="scroller">${localPriceTable(p,r.spec)}</div>
    <div class="formula">${range(p.pd)} ${t('人日')} × ${yuan(r.spec.rate)} + ${yuan(p.cfg.fee)} = <strong>${cash(p.total)}</strong></div>
    <p class="fine">${t('本项预留 {0} 天，合计 {1} 个日历天。',range(p.cfg.reserve),range(p.calendar))} ${t('可选维护费 {0} / 月。',yuan(p.cfg.support))}</p>
    <details class="basis-section" open><summary>${t('本项价格依据')}<span>${I('down',16)}</span></summary>${M.priceBasis(S.result,S.result.plans[index],lang,false)}</details></div></div>
    <aside class="panel ledger"><div class="section-head"><h2>${I('doc',19)} ${t('预算核对')}</h2></div><div class="ledbody">
    <span class="label">${t('一次性预算上限')}</span><h3>${r.budget==null?t('待确认'):yuan(r.budget)}</h3>
    ${r.plans.map((v,i)=>`<button data-a="cost:${i}" class="ledgerrow" aria-pressed="${index===i}"><b>P${v.no}　${E(v.name)}</b><strong>${cash(v.total)}</strong>${estimateBand(v,scale)}<span>${E(v.costState)} · ${E(v.timeState)}</span></button>`).join('')}
    <div class="ledsum"><span>${t('三项一次性合计')}</span><b>${cash(r.all)}</b><p>${t('依次约 {0} 天 · 可选维护 {1} / 月',range(r.allDays),yuan(r.monthly))}</p><p>${r.delta}</p></div><div class="price-method">${M.priceMethod(S.result,lang,false)}</div></div></aside></div>`;
}
function sampleList(){
  return `<div class="sampleList">${localizedSamples().map((s,i)=>`<div class="samplerow"><span class="sico c${i}">${I(s.icon,21)}</span><div><h3>${s.name}</h3><p>${s.title} · ${s.tag}</p></div><div class="rowtools">
    ${button('use:'+i,t('载入访谈'),'','link')}
    ${button('samplefile:'+i,status.pdf?t('下载 PDF'):t('下载网页'),'download','btn small')}</div></div>`).join('')}</div>`;
}
function compare(r){
  if(!S.previous)return '';
  const old=present(S.previous.report);
  const changed=M.orderedKeys.filter(k=>r.f[k]!==old.f[k]);
  const diff=changed.map(k=>[fname(k),old.f[k]||t('待确认'),r.f[k]||t('待确认')]);
  diff.push([t('接入方式'),old.route.path,r.route.path],[t('优先试点'),old.plans[0].name,r.plans[0].name],[t('首项工期'),t('{0} 天',range(old.plans[0].calendar)),t('{0} 天',range(r.plans[0].calendar))],[t('三项估价'),cash(old.all),cash(r.all)]);
  return `<section class="panel compare"><div class="section-head"><h2>${I('refresh',19)} ${t('版本对比')}</h2>${button('old',t('下载上一版网页'),'download','link')}</div><div class="diffrows"><div><b>${t('对比项')}</b><b>V${old.version} ${t('调整前')}</b><b>V${r.version} ${t('当前')}</b></div>${diff.map(row=>`<div class="${row[1]!==row[2]?'changed':''}">${row.map(cell=>`<span>${E(cell)}</span>`).join('')}</div>`).join('')}</div></section>`;
}
function downloadView(r){
  return `<div class="downloadgrid"><section class="panel current"><div class="section-head"><h2>${I('file',20)} ${t('当前报告')}</h2><span class="badge">V${r.version} · ${t('可下载')}</span></div>
    <div class="currentbody"><div class="cover"><div class="fakepage"><span>${t('明径　/　诊断报告')}</span><b>${E(M.cut(r.name,14))}</b><p>${E(r.plans[0].name)} · ${t('优先试点')}</p><div></div><div></div><div></div></div></div>
    <div><h3>${E(r.name)} · ${t('AI 转型诊断')}</h3><p>${t('现状与约束、3 个智能体、分项估价及实施建议。网页报告可离线打开并打印。')}</p>
    <div class="downloadbuttons">${status.pdf?button('pdf',t('下载 PDF'),'download','btn primary'):''}${button('html',t('下载网页版'),'file','btn')}</div></div></div></section>
    <section class="panel"><div class="section-head"><h2>${I('folder',20)} ${t('虚构样例报告')}</h2><span class="muted">${t('3 份')}</span></div>${sampleList()}</section></div>
    ${compare(r)}
    <p class="fine">${L(M.ruleHelp,'Drafts require human approval. No return is guaranteed. Estimates in CNY.','すべて担当者の承認が必要です。成果は保証しません。金額は人民元です。')} ${status.pdf?'':t('离线版请下载网页，在浏览器中按 Ctrl + P 选择另存为 PDF。')}</p>`;
}
function result(){
  const r=present(S.result);
  main.innerHTML=`<div class="reporthead"><div><div class="breadcrumbs">${E(r.model)}　 /　V${r.version}　 /　${r.sample&&r.questions===0?L('样例测算','Sample estimate','見積例'):(lang==='en'&&r.questions===1?'1 question':t('{0} 问',r.questions))+'　 /　'+t('用时')+' <span id="time"></span>'}　${r.sample?' · '+t('虚构样例'):''}</div><h1>${E(r.name)}<em> · </em>${t('AI 转型建议')}</h1></div>
    <div class="resulttools">${button('go:2',t('调整条件'),'pen')}${button(status.pdf?'pdf':'html',status.pdf?t('下载 PDF'):t('下载网页报告'),'download','btn primary')}</div></div>
    ${assessment(r)}
    <div class="tabs" role="navigation" aria-label="${t('报告内容')}">${[t('三项方案'),t('工期与估价'),t('下载与样例')].map((v,i)=>button('tab:'+i,v,['grid','chart','folder'][i],'tab '+(S.tab===i?'active':''),S.tab===i?'aria-current="page"':'')).join('')}
    <span class="mode">${I('shield',15)} ${E(r.route.policy)}</span></div>
    <section id="tabbody">${[cards,costView,downloadView][S.tab](r,S.cost)}</section>
    ${S.tab?recommendation(r):''}
    ${r.warnings.length?`<details class="warnings"><summary>${I('info',16)} ${t('待核事项与假设（{0}）',r.warnings.length)} ${I('down',16)}</summary>${r.warnings.map(w=>`<p>${E(w)}</p>`).join('')}</details>`:''}`;
}
function render(){top();[interview,review,result][S.stage-1]();timer();}
function detail(i){
  const r=present(S.result),p=r.plans[i];
  modal('P'+p.no+' · '+t('{0}智能体',p.name),`<div class="modalbody"><div class="explain">${E(p.reason)} · ${E(r.route.source)}</div><div class="detailgrid">${M.planFacts(p).map(([k,v])=>`<div><b>${E(t(k))}</b><p>${E(v)}</p></div>`).join('')}</div>
    <div class="explain">${range(p.pd)} ${t('人日')} · ${t("{0} 天",range(p.calendar))} · ${t('一次性')} ${cash(p.total)} · ${t('可选维护')} ${yuan(p.cfg.support)} ${t('/月')}</div></div><div class="modalfoot">${button('close',t('返回'))}${button('showcost:'+i,t('查看估价依据'),'chart','btn primary')}</div>`,'large');
}
function custom(reset=false){
  const r=S.result,s=reset?M.defaults(r):r.spec,V=present(r);
  const num=(key,value,label,max=365,min=1)=>`<input type="number" name="${key}" aria-label="${E(label)}" min="${min}" max="${max}" step="1" required value="${value}">`;
  modal(t('调整估价依据'),`<form id="costform"><div class="modalbody"><div class="rate"><label>${t('示例日单价（元 / 人日）')}</label>${num('rate',s.rate,t('人日单价'),99999)}</div>
    <p class="helper">${t('输入整数，系统将重新计算所有方案。调整访谈条件后会重新匹配默认估价。')}</p>
    ${V.plans.map(p=>{
      const o=s.items[p.id];return `<fieldset class="pricerows"><legend>P${p.no}　${E(p.name)}</legend><div><span>${t('工作模块')}</span><span>${t('下限')}</span><span>${t('上限')}</span></div>
      ${[['input',V.route.basis],['logic',t('规则与异常处理')],['check',t('复核交接')],['reserve',t('沟通预留（日历天）')]].map(([k,v])=>`<div><label>${v}${k==='reserve'?'':t('（人日）')}</label>${[0,1].map(i=>num(p.id+'_'+k+i,o[k][i],p.name+v+(i?t('上限'):t('下限')),365,k==='reserve'?0:1)).join('')}</div>`).join('')}
      <div class="extras"><label>${t('一次性配置（元）')}${num(p.id+'_fee',o.fee,p.name+t('配置费'),9999999,0)}</label><label>${t('月维护（元）')}${num(p.id+'_support',o.support,p.name+t('月维护'),9999999,0)}</label></div></fieldset>`;
    }).join('')}</div><div class="modalfoot pricefoot"><span id="formerror" role="alert"></span>${button('resetcost',t('恢复默认值'),'','link')}<button class="btn primary" type="submit">${t('重算并更新报告')}</button></div></form>`,'large');
  const form=$('#costform');
  form.onsubmit=ev=>{
    ev.preventDefault();const values=Object.fromEntries(new FormData(form)),spec=M.defaults(r);
    spec.rate=values.rate;
    for(const p of r.plans){
      const o=spec.items[p.id];
      for(const k of ['input','logic','check','reserve'])o[k]=[values[p.id+'_'+k+0],values[p.id+'_'+k+1]];
      o.fee=values[p.id+'_fee'];o.support=values[p.id+'_support'];
    }
    try{
      const clean=M.validated(r,spec),data=payload(S.fields,S.name,S.sample,S.payload.pick,clean);
      const updated=M.report(data);S.previous={report:r,payload:S.payload};S.version=data.version;S.payload=data;S.result=updated;S.custom=clean;close();render();toast(t('估价与下载文件已同步更新。'));
    }catch(e){$('#formerror').textContent=L(e.message,/下限/.test(e.message)?'The minimum cannot exceed the maximum.':'Check the ranges and enter whole numbers.',/下限/.test(e.message)?'下限は上限以下にしてください。':'範囲内の整数を入力してください。');}
  };
}
function save(blob,filename){
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename.replace(/[\\/:*?"<>|]/g,'_');
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
async function download(data,pdf,btn){
  data={...data,lang:data.lang||lang};
  const r=M.report(data),file=M.viewName(r.name,data.lang)+'_'+M.tr(data.lang,t('AI 转型诊断')).replaceAll(' ','')+'_V'+r.version;
  if(!pdf){save(new Blob([M.html(r,data.lang)],{type:'text/html;charset=utf-8'}),file+'.html');toast(t('已生成网页报告，可离线阅读或打印。'));return;}
  const prev=btn.innerHTML;
  btn.disabled=true;btn.textContent=t('正在排版…');
  try{
    const response=await fetch('/api/pdf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(23000)});
    if(!response.ok)throw Error((await response.json()).error);
    const blob=await response.blob();
    if(blob.type!=='application/pdf')throw Error(t('文件格式错误'));
    save(blob,file+'.pdf');toast(t('PDF 已生成，请在浏览器下载记录中查看。'));
  }catch{
    modal(t('PDF 暂时无法生成'),`<div class="modalbody"><p>${t('内容已保留。请检查本机服务及 Chrome 或 Edge，重试或下载网页，再按 Ctrl + P 另存为 PDF。')}</p></div><div class="modalfoot">${button('fallback',t('下载网页版'),'file')}${button('retry',t('重试 PDF'),'refresh','btn primary')}</div>`);
    dialog.querySelector('[data-a="fallback"]').onclick=ev=>{ev.stopPropagation();close();download(data,false);};
    dialog.querySelector('[data-a="retry"]').onclick=ev=>{ev.stopPropagation();download(data,true,ev.currentTarget);};
  }finally{btn.disabled=false;btn.innerHTML=prev;}
}
function showSamples(){
  modal(t('三份虚构样例报告'),`<div class="modalbody samplebody"><p class="helper">${t('样例为模拟数据，可独立下载。载入访谈会保留上一份诊断供恢复。')}</p>${sampleList()}</div><div class="modalfoot">${backup?button('restore',t('恢复上一份访谈'),'refresh','link'):''}${button('close',t('关闭'))}</div>`,'large');
}
document.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-a]');if(!btn||busy||btn.disabled)return;
  const [a,v]=btn.dataset.a.split(':'),i=Number(v);
  switch(a){
    case 'close':close();break;
    case 'new':
      if(!S.started&&!S.messages.length&&!S.draft){$('#answer')?.focus();toast(t('当前已是空白访谈。'));break;}
      modal(t('从空白开始'),`<div class="modalbody"><p>${t('本页暂存当前访谈，可随时恢复。之前暂存的访谈将被替换，重要报告请先下载。')}</p></div><div class="modalfoot">${button('close',t('取消'))}${button('reset',t('新建诊断'),'add','btn primary')}</div>`);break;
    case 'reset':backup=S;S=fresh();close();go(1);break;
    case 'restore':if(backup){[S,backup]=[backup,S];close();go(S.stage);}break;
    case 'samples':showSamples();break;
    case 'use':close();startSample(i);break;
    case 'samplefile':{
      const sample=M.samples[i],data={...payload(M.parse(sample.text),sample.name,true,'',null),questions:0,version:1,ms:0};
      download(data,status.pdf,btn);break;
    }
    case 'send':send($('#answer').value);break;
    case 'reply':send(S.q.choices[i],false,true);break;
    case 'skip':send('',true);break;
    case 'edit':edit(v);break;
    case 'go':go(i);break;
    case 'generate':generate();break;
    case 'tab':S.tab=i;result();timer();$('[data-a="tab:'+i+'"]').focus({preventScroll:true});break;
    case 'cost':S.cost=i;$('#tabbody').innerHTML=costView(present(S.result),i);$('.seg.active').focus({preventScroll:true});if(btn.classList.contains('ledgerrow'))$('.estimatecard').scrollIntoView({block:'start'});break;
    case 'detail':detail(i);break;
    case 'showcost':close();S.tab=1;S.cost=i;result();timer();$('.tabs').scrollIntoView({block:'nearest'});$('.seg.active').focus({preventScroll:true});break;
    case 'custom':custom();break;
    case 'resetcost':custom(true);break;
    case 'old':download(S.previous.payload,false,btn);break;
    case 'html':case 'pdf':download(S.payload,a==='pdf',btn);break;
  }
});
document.addEventListener('input',ev=>{
  if(ev.target.id==='answer'){S.draft=ev.target.value;if(S.draft.trim())begin();$('[data-a="send"]').disabled=!S.draft.trim();}
  if(ev.target.closest('#profileform'))begin();
});
document.addEventListener('keydown',ev=>{
  if(ev.target.id==='answer'&&ev.key==='Enter'&&!ev.shiftKey&&!ev.isComposing&&ev.keyCode!==229){ev.preventDefault();send(ev.target.value);}
});
render();
// A shareable local link opens a computed fictional example. It never submits live interview data.
if(new URL(location.href).searchParams.get('demo')==='pricing'){
  startSample(0);
  const data={...payload(S.fields,S.name,true,'',null),version:1,questions:0,ms:0};
  S.payload=data;S.result=M.report(data);S.stage=3;S.tab=1;S.version=1;
  render();
}
if(service)fetch('/api/status',{cache:'no-store'}).then(v=>v.json()).then(data=>{status=data;top();if(S.stage!==1)render();if(dialog.open&&dialog.querySelector('.samplebody'))showSamples();}).catch(()=>toast(t('已切换至本地网页模式，可下载 HTML 并打印。'),true));
})();
