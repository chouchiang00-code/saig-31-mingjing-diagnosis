'use strict';
(() => {
const M=globalThis.MJ;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {range,cash,yuan}=M;
const priceHelp='按单一业务模板、一个工作组、每周 5 个工作日测算。日历天数 = 人日 × 7 ÷ 5 向上取整 + 沟通与验收预留。';
const costHelp='人日单价为自拟含税估值。一次性费用含部署与初始配置，月费为可选巡检与规则维护。硬件、第三方许可、大批量历史补录及新增接口另评。';
const ruleHelp='所有方案只产出草稿和提示。由有权限的员工核准后再执行，遇到问题停用规则并回退到原流程。方案和工期供试点讨论，不作收益承诺。';
function priceTable(p,spec){
return `<table class="costs"><thead><tr><th>工作模块</th><th>投入 / 人日</th><th>日单价</th><th>费用区间</th></tr></thead><tbody>
${p.modules.map(m=>`<tr><td>${m.name}</td><td>${range(m.pd)}</td><td>${yuan(spec.rate)}</td><td>${cash(m.amount)}</td></tr>`).join('')}
<tr><td>部署与初始配置</td><td>一次性</td><td>—</td><td>${yuan(p.cfg.fee)}</td></tr></tbody>
<tfoot><tr><th>一次性合计</th><th>${range(p.pd)}</th><th></th><th>${cash(p.total)}</th></tr></tfoot></table>`;
}
function planFacts(p){
  return [['适用岗位',p.role],['触发条件',p.trigger],['输入材料',p.input],['执行步骤',p.flow],['人工复核',p.review],['交付结果',p.output],['异常处理',p.exception],['验收方法',p.accept]];
}
const css=`
*{box-sizing:border-box}
@page{size:A4;margin:0}
:root{--ink:#172f31;--accent:#086655;--soft:#ecf6f0;--muted:#556e6b;--line:#d7e4df;--gold:#9a531e}
body{font:10.3pt/1.6 "Microsoft YaHei","Noto Sans SC","PingFang SC",sans-serif;color:var(--ink);margin:0;background:#e9eeed;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.page{position:relative;width:210mm;min-height:296.5mm;margin:20px auto;background:#fff;padding:13mm 16mm 22mm;box-shadow:0 2px 12px #001c1617;border-top:2mm solid var(--accent);break-after:page}
.page:last-child{break-after:auto}
header,footer,.line,.stats,.mast{display:flex;justify-content:space-between;align-items:center;gap:12px}
header{font-size:9pt;padding-bottom:3.5mm;margin-bottom:5mm;border-bottom:1px solid var(--line)}
header b{display:inline-flex;align-items:center;gap:8px;font-size:12pt;letter-spacing:1px}
header b:before{content:"";width:18px;height:18px;display:inline-block;border-radius:4px 4px 4px 10px;background:linear-gradient(120deg,#07584c 0 48%,transparent 48% 54%,#439b7c 54%)}
header span,footer,small,.soft{color:var(--muted)}
footer{position:absolute;bottom:11mm;left:16mm;right:16mm;border-top:1px solid var(--line);padding-top:3mm;font-size:8.5pt}
h1,h2,p,h3{margin:0}h1{font-size:22pt;line-height:1.35;letter-spacing:.2px;margin:2.5mm 0}
h2{font-size:13pt;margin:5mm 0 2mm;display:flex;align-items:center;gap:8px}
h2:before{content:"";width:4px;height:16px;background:var(--accent);border-radius:4px}
.tag{font-size:9pt;font-weight:700;color:var(--accent);letter-spacing:.8px}
.lead{padding:4mm 5mm;border-radius:2.5mm;background:var(--soft);color:#144e44;line-height:1.75;margin:4mm 0}
.lead b{display:block;margin-bottom:3px;color:#0b5c50}
.stats{display:grid;grid-template-columns:1.4fr 1fr 1fr;margin:4mm 0;background:#f3f6f5;padding:4mm 5mm;border-radius:2.5mm;gap:5mm}
.stats b{display:block;font-size:13pt;line-height:1.4;color:var(--accent);margin-top:3px}
.stats small{font-size:9pt}
table{width:100%;border-collapse:collapse;font-size:9.7pt}
th,td{text-align:right;padding:2.1mm 2mm;border-bottom:1px solid var(--line)}
th:first-child,td:first-child{text-align:left}
th{background:#f2f6f4;color:#375e54;font-weight:600}
tfoot th{background:var(--soft);color:var(--accent)}
.overview td:first-child{max-width:75mm}
.overview b{color:var(--accent);margin-right:5px}
.overview small{display:block;font-size:8.5pt}
.notes{font-size:9pt;line-height:1.65;color:var(--muted);margin-top:2.8mm}
.notes p+p{margin-top:1.3mm}
.warn{color:#805022;border-left:3px solid #d3984e;padding:2mm 3mm;background:#fcf7ec}
.facts{margin:0}
.facts>div{display:grid;grid-template-columns:27mm 1fr;gap:3mm;padding:2mm 2mm;border-bottom:1px solid var(--line);break-inside:avoid}
dt{font-weight:bold;color:var(--muted)}dd{margin:0}
.important{background:#eff7f1;color:#145c50;font-weight:600}
.scheme .facts>div{padding:1.7mm 2mm}
.scheme h1{font-size:20pt}
.scheme .notes{margin-top:2mm}
.small{font-size:9.2pt}
.decision{font-size:10pt;line-height:1.51}
.decision .lead{margin:3.1mm 0;padding:3.3mm 4.5mm;line-height:1.6}
.decision h2{margin-top:4mm}
.decision .overview td,.decision .overview th{padding-block:1.9mm}
.decision .overview td:not(:first-child),.decision .overview th:not(:first-child),.costs td:not(:first-child),.costs th:not(:first-child){white-space:nowrap}
.decision.long{font-size:9.6pt;line-height:1.5}
.decision.long .overview{font-size:9pt}
.decision.long h1{font-size:18pt}
.decision.long .lead{margin:2.5mm 0;padding:2.7mm 4.5mm}
.decision.long h2{margin:3mm 0 1.7mm}
.scheme .stats{margin:3.5mm 0}
.scheme .facts>div{padding-block:1.5mm}
.scheme .notes{line-height:1.5}
.scheme.large-price .stats b{font-size:11pt}
.scheme.large-price table{font-size:9pt}
.compact{font-size:9pt;line-height:1.44}
.compact .facts>div{padding:1mm 1.5mm;grid-template-columns:24mm 1fr}
.compact .notes{line-height:1.45;font-size:8.7pt}
.compact .notes p+p{margin-top:.8mm}
.compact .facts dd{word-break:break-all}
.compact h2{margin-top:3mm}
@media print{body{background:#fff}.page{margin:0;box-shadow:none}}
@media screen and (max-width:820px){.page{width:100%;padding:24px 16px 70px;min-height:0;margin:0 auto 12px}footer{left:16px;right:16px;bottom:18px}th,td{padding:5px 3px;font-size:11px}header b{font-size:15px}.stats{grid-template-columns:1fr 1fr}.facts>div{grid-template-columns:74px 1fr;gap:8px}.stats b{font-size:14px}h1{font-size:23px}h2{font-size:17px}}
`;
function html(r){
  const long=r.name.length>20||r.action.length>97||r.all[1]>999999||r.monthly>99999||r.questions>9;
  const page=(n,body,cls='')=>`<section class="page ${cls}"><header><b>明径 · 企业 AI 诊断</b><span>${esc(r.date)}　/　V${r.version}　/　${r.sample?'虚构样例':'访谈记录'}</span></header>
${body}<footer><span>${esc(M.cut(r.name,18))}　·　${esc(r.model)}　·　仅供试点讨论</span><b>0${n} / 05</b></footer></section>`;
  const summary=page(1,`<div class="tag">诊断报告　/　决策摘要</div>
    <h1>${esc(r.name)}</h1>
    <p class="soft">${esc(M.cut(r.f.industry||'行业待确认',13))}　·　${esc(M.cut(r.f.team||'规模待确认',16))}　·　${esc(r.route.path)}　·　${r.sample&&!r.questions?'预设样报':'访谈 '+r.questions+' 问　·　用时 '+esc(r.elapsed)}</p>
    <div class="lead"><b>核心问题与首选方案</b>${esc(r.summary)}</div>
    <h2>三项智能体建议</h2>
    <table class="overview"><thead><tr><th>优先级与项目</th><th>日历天数</th><th>一次性估价</th><th>月费</th></tr></thead><tbody>
    ${r.plans.map(p=>`<tr><td><b>P${p.no}</b>${esc(p.name)}<small>复核 • ${esc(p.review)}</small></td><td>${range(p.calendar)}</td><td>${cash(p.total)}</td><td>${yuan(p.cfg.support)}</td></tr>`).join('')}
    </tbody><tfoot><tr><th>三项分别实施</th><th>${range(r.allDays)}</th><th>${cash(r.all)}</th><th>${yuan(r.monthly)}</th></tr></tfoot></table>
    <p class="notes">上表按顺序独立实施相加，未抵减共用工作量。按单项也可启动，月费可选，不计入一次性预算。</p>
    <h2>预算与工期判断</h2>
    <p>${esc(r.action)}${esc(r.delta)}</p>
    <h2>明天先准备什么</h2>
    <p>${esc(r.tomorrow)}</p>
    <div class="lead small"><b>${esc(r.route.policy)}</b>${esc(r.route.note)}${esc(r.route.source)}。</div>
    <p class="notes">${ruleHelp} 访谈明细及待核事项见第 5 页。用时按首次输入至可下载网页报告计算，格式为分、秒。</p>`,long?'decision long':'decision');
  const sheets=r.plans.map(p=>page(p.no+1,`<div class="tag">方案 0${p.no}　/　优先级 P${p.no}　·　${esc(p.reason)}</div>
    <h1>${esc(p.name)}智能体</h1>
    <p class="soft">${esc(r.route.path)}　·　${esc(p.costState)}　·　${esc(p.timeState)}</p>
    <div class="stats"><div><small>一次性估价</small><b>${cash(p.total)}</b></div><div><small>预计交付</small><b>${range(p.calendar)} 日历天</b></div><div><small>可选维护</small><b>${yuan(p.cfg.support)} / 月</b></div></div>
    <h2>岗位与执行流程</h2>
    <dl class="facts">${planFacts(p).map(([k,v])=>`<div class="${k==='人工复核'?'important':''}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <h2>工作量与费用依据</h2>
    ${priceTable(p,r.spec)}
    <div class="notes"><p>${range(p.pd)} 人日 × ${yuan(r.spec.rate)} + ${yuan(p.cfg.fee)} = ${cash(p.total)}。另预留 ${range(p.cfg.reserve)} 天用于沟通与验收。</p><p>${priceHelp}</p><p>${costHelp}</p></div>`,p.total[1]>999999||p.cfg.support>99999?'scheme large-price':'scheme')).join('');
  const details=page(5,`<div class="tag">诊断依据　/　企业现状</div>
    <h1>访谈记录与约束</h1><p class="soft">以下为确认后的摘要。标为待确认的条件未作为已知事实。</p>
    <h2>本次输入</h2>
    <dl class="facts">${M.orderedKeys.map(k=>`<div><dt>${M.fields[k][0]}</dt><dd>${esc(r.f[k]||'待确认')}</dd></div>`).join('')}</dl>
    <h2>试点前提</h2>
    <p>${esc(r.route.source)}。${esc(r.route.note)} 按单一团队、已备测试环境和授权样本估价。业务量与人员配置仅用于理解场景，规模化接入需另做容量测试。</p>
    <h2>待核事项</h2><div class="notes warn">${(r.warnings.length?r.warnings:['未发现明显冲突。仍需确认样本授权、资料版本、接口权限及验收人。']).map(t=>`<p>${esc(t)}</p>`).join('')}</div>
    <p class="notes">${r.sample?'本报告基于虚构企业与模拟数据生成。':'本报告根据本次输入生成，实际条件须与企业复核。'} 验收样本数量为建议测试口径。价格为自拟项目拆分示例，不代表成交价。</p>`,Object.values(r.f).join('').length>300||r.warnings.length>4?'compact':'');
  return `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${esc(r.name)} · AI 转型诊断报告</title><style>${css}</style></head><body>${summary}${sheets}${details}</body></html>`;
}
Object.assign(M,{esc,priceTable,planFacts,priceHelp,costHelp,ruleHelp,html});
})();
