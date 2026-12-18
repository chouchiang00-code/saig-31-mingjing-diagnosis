'use strict';
// One offline HTML document serves both the browser download and the local PDF printer.
(() => {
  const M = globalThis.MJ;
  const css = `
*{box-sizing:border-box}
@page{size:A4 portrait;margin:0}
:root{--ink:#172f31;--accent:#086655;--soft:#ecf6f0;--muted:#526d67;--line:#d7e4df;--gold:#90511c}
body{font:10pt/1.53 "Microsoft YaHei","Noto Sans SC","PingFang SC",sans-serif;color:var(--ink);margin:0;background:#e9eeed;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;print-color-adjust:exact;-webkit-print-color-adjust:exact}
html[lang="en"] body{font-family:"Segoe UI",Arial,"Microsoft YaHei",sans-serif}
html[lang="ja"] body{font-family:"Yu Gothic","Meiryo","Noto Sans JP","Microsoft YaHei",sans-serif}
html[lang="zh-TW"] body{font-family:"Microsoft JhengHei","Noto Sans TC","Microsoft YaHei",sans-serif}
.page{position:relative;width:210mm;min-height:296.5mm;margin:20px auto;padding:12mm 15mm 21mm;background:#fff;box-shadow:0 2px 12px #001c1617;border-top:2mm solid var(--accent);break-after:page}
.page:last-child{break-after:auto}
header,footer,.mast{display:flex;justify-content:space-between;align-items:center;gap:12px}
header{font-size:9pt;padding-bottom:3.4mm;margin-bottom:4.6mm;border-bottom:1px solid var(--line)}
header b{display:inline-flex;align-items:center;gap:8px;font-size:11.5pt}
header b:before{content:"";width:18px;height:18px;display:inline-block;flex:none;border-radius:4px 4px 4px 10px;background:linear-gradient(120deg,#07584c 0 48%,transparent 48% 54%,#439b7c 54%)}
header span{color:var(--muted);text-align:right}
footer{position:absolute;bottom:10mm;left:15mm;right:15mm;border-top:1px solid var(--line);padding-top:3mm;font-size:8.5pt;color:var(--muted)}
footer b{white-space:nowrap;color:var(--accent)}
h1,h2,p,h3,dl,dd{margin:0}
h1{font-size:21pt;line-height:1.3;margin:2.2mm 0}
h2{font-size:12.8pt;line-height:1.4;margin:4.8mm 0 2.1mm;display:flex;align-items:center;gap:8px}
h2:before{content:"";width:4px;height:16px;background:var(--accent);border-radius:4px;flex:none}
.tag{font-size:9pt;font-weight:650;color:var(--accent);letter-spacing:.25px}
.soft{font-size:9.6pt;color:var(--muted);line-height:1.48}
.lead{padding:3.6mm 4.5mm;border-radius:2.5mm;background:var(--soft);color:#144e44;line-height:1.57;margin:3.7mm 0}
.lead b{display:block;margin-bottom:3px;color:#0b5c50}
.stats{display:grid;grid-template-columns:1.47fr 1fr 1fr;margin:3.5mm 0;background:#f3f6f5;padding:3.8mm 4.5mm;border-radius:2.5mm;gap:4mm}
.stats b{display:block;font-size:12.6pt;line-height:1.35;color:var(--accent);margin-top:4px}
.stats small{font-size:9pt;color:var(--muted)}
table{width:100%;border-collapse:collapse;font-size:9.6pt;line-height:1.42}
th,td{text-align:right;padding:2mm 1.9mm;border-bottom:1px solid var(--line)}
th:first-child,td:first-child{text-align:left}
td:not(:first-child){white-space:nowrap}
th{background:#f2f6f4;color:#375e54;font-weight:600}
tfoot th,tfoot td{background:var(--soft);color:var(--accent);font-weight:650}
.overview td:first-child{width:49%}
.overview b{color:var(--accent);margin-right:6px}
.overview small{display:block;color:var(--muted);font-size:8.6pt;line-height:1.36;margin-top:3px}
.notes{font-size:9pt;line-height:1.54;color:var(--muted);margin-top:2.5mm}
.notes p+p{margin-top:1.2mm}
.warn{color:#805022;border-left:3px solid #d3984e;padding:2.3mm 3mm;background:#fcf7ec}
.facts>div{display:grid;grid-template-columns:32mm 1fr;gap:3mm;padding:1.95mm 2mm;border-bottom:1px solid var(--line);break-inside:avoid}
dt{font-weight:600;color:var(--muted)}
.important,.important dt{color:#125b4e;font-weight:600}
.important{background:#eff7f1}
.scheme h1{font-size:19.5pt}
.scheme .facts>div{padding-block:1.6mm}
.scheme .notes{line-height:1.45;margin-top:2.1mm}
.scheme .notes p:first-child{font-weight:600;color:#295e54}
.small{font-size:9.3pt}
.decision .overview th{font-size:9.2pt}
.decision .overview td,.decision .overview th{padding-block:1.75mm}
.decision .lead:last-of-type{margin-bottom:2.5mm}
.decision.long{font-size:9.5pt;line-height:1.45}
.decision.long .overview{font-size:9.1pt}
.decision.long h1{font-size:18pt}
.decision.long .lead{margin:2.6mm 0;padding:2.8mm 4.4mm;line-height:1.47}
.decision.long h2{margin:3.2mm 0 1.6mm}
.decision.long .notes{font-size:8.8pt;line-height:1.44;margin-top:2mm}
.scheme.large-price .stats b{font-size:10pt}
.scheme.large-price table,.decision.large-price .overview{font-size:8.8pt}
.scheme.large-price th,.scheme.large-price td,.decision.large-price .overview td,.decision.large-price .overview th{padding-inline:1.3mm}
.decision.large-price .overview td:first-child{width:40%}
.scheme.large-price .stats{grid-template-columns:1.75fr 1fr 1.15fr}
.compact{font-size:9.1pt;line-height:1.44}
.compact .facts>div{padding:1.15mm 1.5mm;grid-template-columns:29mm 1fr}
.compact .notes{line-height:1.42;font-size:8.7pt}
.compact .notes p+p{margin-top:.85mm}
.compact h2{margin-top:3mm}
html[lang="en"] .scheme .facts>div{grid-template-columns:31mm 1fr}
html[lang="en"] .scheme .facts{line-height:1.41}
html[lang="en"] .scheme h2{margin-top:3.9mm}
html[lang="en"] .scheme .stats b{font-size:11.5pt}
html[lang="en"] .scheme.large-price .stats b{font-size:10pt}
html[lang="en"] .scheme .facts>div{padding-block:1.45mm}
html[lang="en"] .overview td:first-child{width:47%}
html[lang="en"] .overview td,html[lang="en"] .overview th{padding-inline:1.55mm}
html[lang="en"] .overview small{font-size:8.4pt}
html[lang="en"] .decision.large-price .overview td:first-child{width:39%}
html[lang="en"] .decision.long .lead{line-height:1.4}
html[lang="ja"] .scheme .stats b{font-size:11.1pt}
html[lang="ja"] .scheme.large-price .stats b{font-size:9.8pt}
html[lang="ja"] .scheme .facts>div{padding-block:1.4mm}
html[lang="ja"] .decision .overview td:first-child{width:44%}
html[lang="ja"] .compact .facts>div{grid-template-columns:33mm 1fr}
.appendix h1{font-size:18.5pt;margin:0}
.appendix .mast{margin-bottom:3mm}
.appendix .mast span{text-align:right;color:var(--muted);font-size:8.7pt}
.basis-item{margin-top:3.35mm;break-inside:avoid}
.basis-item h2{margin:0 0 1.15mm;font-size:11.5pt;line-height:1.32;color:#18483f}
.basis-item h2 b{color:var(--accent);font-size:10.4pt}
@media print{body{background:white}.page{margin:0;box-shadow:none}}
`;
  const tail = `
.appendix .pb-print{font-size:9.3pt;line-height:1.43}
.appendix .pb-print[lang="en"]{font-size:9pt;line-height:1.4}
.appendix .pb-print .pb-pnote{padding-top:.4mm}
.appendix .pb-pbasis .pb-table{margin:1.6mm 0}
.appendix .pb-pbasis .pb-ptotal{margin-top:1mm}
.appendix .pb-pbasis .pb-pintro{margin-top:1.7mm}
.appendix .pb-pmethod>div+div{margin-top:1.1mm}
.appendix .pb-pbasis .pb-table .pb-tr>*,.appendix .pb-pbasis .pb-table .pb-thead>*{padding-block:.72mm}
.appendix.tight .pb-print{font-size:8.8pt;line-height:1.39}
.appendix.tight .pb-pbasis .pb-table{margin:1.3mm 0}
.appendix.tight .pb-pmethod>div+div{margin-top:.85mm}
.appendix.tight .basis-item{margin-top:3.2mm}
.appendix.tight .pb-pbasis .pb-table .pb-tr>*,.appendix.tight .pb-pbasis .pb-table .pb-thead>*{padding-block:.65mm}
@media screen and (max-width:820px){
 body{font-size:14px}
 .page{width:100%;padding:23px 19px 20px;min-height:0;margin:0 auto 12px;box-shadow:none}
 footer{position:static;margin-top:24px;font-size:11.5px}
 header{font-size:12px;gap:13px;flex-wrap:wrap;margin-bottom:18px}
 header b{font-size:16px}
 header span{text-align:left}
 .stats{grid-template-columns:1.35fr 1fr 1fr;gap:15px}
 .stats b{font-size:15px}
 .facts>div{grid-template-columns:100px 1fr;gap:10px}
 h1,.scheme h1,.decision.long h1,.appendix h1{font-size:24px}
 h2{font-size:17px}
 .notes,.small,.decision.long .notes,.compact .notes{font-size:13px}
 .appendix .pb-print,.appendix.tight .pb-print{font-size:12.5px}
 .basis-item,.appendix.tight .basis-item{margin-top:20px}
 .appendix .mast{flex-wrap:wrap;gap:6px}
 .appendix .mast span{text-align:left}
}
@media screen and (max-width:600px){
 .page{padding:18px 15px 19px}
 .page.decision,.page.profile,.page.scheme{font-size:14px}
 .page .facts>div,.page.scheme .facts>div,.page.profile .facts>div{grid-template-columns:1fr!important;gap:3px;padding:9px 5px!important}
 .facts dt{font-size:12px}
 .page .stats,.page.scheme.large-price .stats{grid-template-columns:1fr 1fr;gap:11px 16px;padding:14px}
 .stats>div:first-child{grid-column:1/-1}
 .page .stats b{font-size:15px!important}
 .stats>div:first-child b{font-size:19px!important}
 .page table,.page thead,.page tbody,.page tfoot{display:block}
 .page thead tr{display:block;border:0;padding:0}
 .page thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .page tr{display:grid;grid-template-columns:1fr 1.05fr 1.25fr;column-gap:8px;border-bottom:1px solid var(--line);padding:10px 6px}
 .page tfoot tr{background:var(--soft);padding:10px}
 .page tr>td,.page tr>th{width:auto!important;max-width:none!important;font-size:13px!important;white-space:normal;word-break:normal;border:none;padding:0!important;background:transparent;text-align:left}
 .page tr>:first-child{grid-column:1/-1;font-size:14px!important;font-weight:600;margin-bottom:9px}
 .page .overview small{font-weight:400;font-size:12px!important}
 .page tr>[data-label]:before{content:attr(data-label);display:block;color:var(--muted);font-size:11px;font-weight:500;line-height:1.3;margin-bottom:4px}
 .page .overview tr{grid-template-columns: .82fr 1.4fr 1fr}
 .page .costs tr{grid-template-columns:.9fr 1fr 1.35fr}
 .appendix .pb-pbasis .pb-table .pb-thead{display:none}
 .appendix .pb-pbasis .pb-table .pb-tr{grid-template-columns:1fr auto;gap:3px 8px;padding:8px 1px}
 .appendix .pb-pbasis .pb-table .pb-tr>*{padding:0}
 .pb-pbasis .pb-tr>span:nth-child(n+3){grid-column:1/-1}
 .pb-pbasis .pb-tr>span:nth-child(n+3):before{font-weight:600;color:var(--muted)}
 .pb-pbasis .pb-pfees{display:grid;gap:4px;margin:8px 0}
 .pb-pbasis .pb-tr>span:nth-child(2){text-align:right}
 .pb-pbasis .pb-tr>span:nth-child(3):before{content:var(--min)}
 .pb-pbasis .pb-tr>span:nth-child(4):before{content:var(--max)}
 .appendix .pb-print,.appendix.tight .pb-print{font-size:13px;line-height:1.46}
}
`;


  function html(raw, lang = 'zh-CN') {
    if (!['zh-CN', 'zh-TW', 'en', 'ja'].includes(lang)) lang = 'zh-CN';
    const r = M.present(raw, lang);
    const L = (ch, en, ja) => M.say(lang, ch, en, ja);
    const T = (k, ...args) => M.tr(lang, k, ...args);
    const numeric = new Intl.NumberFormat('en-US', {maximumFractionDigits: 2});
    const exc = lang === 'en' || lang === 'ja';
    const currency = exc ? 'CNY ' : '¥';
    const money = x => currency + (Array.isArray(x) ? M.range(x) : numeric.format(Number(x)));
    const cny = s => exc ? String(s ?? '').replace(/[¥￥]\s*(?=[\d.,])/g,'CNY ') : String(s ?? '');
    const E = value => M.esc(cny(value));
    const sentence = s => {
      const str = String(s ?? '').trim();
      return !str || /[。！？.!?]$/.test(str) ? str : str+(lang==='en'?'.':'。');
    };
    const prose = (...parts) => parts.map(sentence).filter(Boolean).map(E).join(lang==='en'?' ':'');
    const strip = (...parts) => parts.filter(Boolean).map(E).join('　·　');
    const count = n => String(n).padStart(2,'0');
    const width = s => [...String(s ?? '')].reduce((n,c)=>n+(c.charCodeAt(0)>255?2:1),0);
    const short = (s,limit) => {
      const letters = [...String(s ?? '')];
      return letters.length<=limit ? letters.join('') : letters.slice(0,limit-1).join('')+'…';
    };
    const heading = (ch,en,ja) => `<h2>${E(L(ch,en,ja))}</h2>`;
    const label = L('明径 · 企业 AI 诊断','Mingjing · AI readiness review','明径・企業の AI 導入診断');
    const sample = r.sample ? T('虚构样例') : L('访谈记录','Interview','ヒアリング記録');
    const page = (no, cls, content) => `<section class="page ${cls}">
      <header><b>${E(label)}</b><span>${E(r.date)}　/　V${E(r.version)}　/　${E(sample)}</span></header>
      <main>${content}</main>
      <footer><span>${strip(short(r.name,lang==='en'?34:18),r.model,L('仅供试点讨论','For pilot planning only','試行計画の検討用'))}</span><b>${count(no)} / 06</b></footer>
    </section>`;
    const th = cells => `<thead><tr>${cells.map(c=>`<th scope="col">${E(c)}</th>`).join('')}</tr></thead>`;
    const values = (cells,titles) => cells.map((c,i)=>`<td data-label="${E(titles[i+1])}">${E(c)}</td>`).join('');
    const dl = rows => `<dl class="facts">${rows.map(([title,value,emphasis])=>`<div${emphasis?' class="important"':''}><dt>${E(title)}</dt><dd>${E(value)}</dd></div>`).join('')}</dl>`;
    const large = r.all[1] > 999999 || r.monthly > 99999 || r.allDays[1] >= 1000;
    const long = exc || large || width(r.name)>40 || width(r.action)>190 || r.questions>9;
    const overview = [
      L('优先级与项目','Priority and proposal','優先度と提案'),
      L('日历天数','Calendar days','暦日数'),
      L('一次性估价','Upfront cost','初期費用'),
      L('月费','Monthly','月額保守費')
    ];
    const elapsed = r.elapsed === '不足 1 秒' ? T('不足 1 秒') : r.elapsed;
    const timing = r.sample && !r.questions
      ? L('预设样报','Sample report','サンプルレポート')
      : L('访谈 '+r.questions+' 问 · 用时 '+elapsed,
          r.questions+(r.questions===1?' question':' questions')+' · '+elapsed,
          '質問 '+r.questions+' 件・所要時間 '+elapsed);
    const decision = page(1,'decision'+(long?' long':'')+(large?' large-price':''),`
      <div class="tag">${E(L('诊断报告　/　决策摘要','AI assessment　/　Executive summary','診断レポート　/　経営判断の要点'))}</div>
      <h1>${E(r.name)}</h1>
      <p class="soft">${strip(short(r.f.industry || L('行业待确认','Industry to confirm','業種未確認'),lang==='en'?38:18),short(r.f.team || L('规模待确认','Team size to confirm','規模未確認'),lang==='en'?25:16),r.route.path,timing)}</p>
      <div class="lead"><b>${E(L('核心问题与首选方案','Key issue and recommended pilot','主な課題と優先する試行案'))}</b>${E(r.summary)}</div>
      ${heading('三项智能体建议','Three AI agent proposals','AI エージェントの提案 3 件')}
      <table class="overview">${th(overview)}<tbody>
      ${r.plans.map(p=>`<tr><td><b>P${E(p.no)}</b>${E(p.name)}<small>${E(L('复核','Review','確認'))} · ${E(p.review)}</small></td>${values([M.range(p.calendar),money(p.total),money(p.cfg.support)],overview)}</tr>`).join('')}
      </tbody><tfoot><tr><th scope="row">${E(L('三项分别实施','All three in sequence','3 案を順に実施'))}</th>${values([M.range(r.allDays),money(r.all),money(r.monthly)],overview)}</tr></tfoot></table>
      <p class="notes">${E(L('各项可单独启动。上表按顺序实施相加，未抵减共用工作量。月费可选，不计入一次性预算。',
        'Each pilot can start separately. Totals assume sequential delivery with no discount for shared work. Optional support is outside the upfront budget.',
        '各案は単独で開始できます。合計は順次実施を想定し、共通作業の重複を差し引いていません。任意の月額保守費は初期予算に含めません。'))}</p>
      ${heading('预算与工期判断','Budget and timeline','予算と日程の見通し')}
      <p>${prose(r.action,r.delta)}</p>
      ${heading('明天先准备什么','What to prepare tomorrow','明日からの準備')}
      <p>${E(r.tomorrow)}</p>
      <div class="lead small"><b>${E(r.route.policy)}</b>${prose(r.route.note,r.route.source)}</div>
      <p class="notes">${E(L('智能体只出草稿和提示。授权人员核准后再执行，异常时停用规则并恢复原流程。不承诺收益。访谈依据见第 5 页，计价方法见第 6 页。用时从首次输入到网页报告可下载，按分、秒记录。',
        'Agents draft and flag items for approval. Authorized staff act only after review. If a rule fails, revert to the original workflow. No financial gains are guaranteed. See pp. 5–6 for inputs and pricing. Time runs from first input to a downloadable HTML report (min:sec).',
        '出力は下書きと注意事項のみです。権限者の承認後に実行し、異常時はルールを停止して元の手順に戻します。収益は保証しません。入力は5ページ、算定根拠は6ページに記載。初回入力からHTML保存可能までを分・秒で計測します。'))}</p>`);

    const priceHeaders = [
      T('工作模块'),L('投入 / 人日','Person-days','工数（人日）'),T('人日单价'),L('费用区间','Cost range','費用の範囲')
    ];
    function priceTable(p) {
      const setup = L('部署与初始配置','Deployment and setup','導入・初期設定');
      return `<table class="costs">${th(priceHeaders)}
      <tbody>${p.modules.map(m=>`<tr><td>${E(m.name)}</td>${values([M.range(m.pd),money(r.spec.rate),money(m.amount)],priceHeaders)}</tr>`).join('')}
      <tr><td>${E(setup)}</td>${values([T('一次性'),'—',money(p.cfg.fee)],priceHeaders)}</tr></tbody>
      <tfoot><tr><th scope="row">${E(L('一次性合计','Upfront total','初期費用合計'))}</th>${values([M.range(p.pd),'—',money(p.total)],priceHeaders)}</tr></tfoot></table>`;
    }
    const schemes = r.plans.map((p,i)=>{
      const largePrice = p.total[1]>999999 || p.cfg.support>99999 || p.calendar[1]>=1000;
      const lead = M.range(p.calendar);
      const buffer = M.range(p.cfg.reserve);
      const stats = [
        [L('一次性估价','Upfront estimate','初期費用の概算'),money(p.total)],
        [L('预计交付','Lead time','納期の目安'),L(lead+' 日历天',lead+' calendar days',lead+' 暦日')],
        [T('可选维护'),money(p.cfg.support)+L(' / 月',' / month',' / 月')]
      ];
      const rows = [
        [L('适用岗位','Primary user','担当者'),p.role],
        [L('触发条件','Trigger','開始条件'),p.trigger],
        [L('输入材料','Inputs','必要な資料'),p.input],
        [L('执行步骤','Workflow','処理手順'),p.flow],
        [T('人工复核'),p.review,true],
        [T('交付结果'),p.output],
        [L('异常处理','Exceptions','例外対応'),p.exception],
        [L('验收方法','Acceptance test','検収方法'),p.accept]
      ];
      const title = L('方案 '+count(i+1)+'　/　优先级 P'+p.no,'Proposal '+count(i+1)+'　/　Priority P'+p.no,'提案 '+count(i+1)+'　/　優先度 P'+p.no);
      return page(i+2,'scheme'+(largePrice?' large-price':''),`
        <div class="tag">${strip(title,p.reason)}</div>
        <h1>${E(T('{0}智能体',p.name))}</h1>
        <p class="soft">${strip(r.route.path,p.costState,p.timeState)}</p>
        <div class="stats">${stats.map(([title,value])=>`<div><small>${E(title)}</small><b>${E(value)}</b></div>`).join('')}</div>
        ${heading('岗位与执行流程','Roles and workflow','担当者と処理の流れ')}
        ${dl(rows)}
        ${heading('工作量与费用依据','Effort and cost breakdown','工数と費用の内訳')}
        ${priceTable(p)}
        <div class="notes"><p>${E(M.range(p.pd)+' '+T('人日')+' × '+money(r.spec.rate)+' + '+money(p.cfg.fee)+' = '+money(p.total))}${E(L('。另预留 '+buffer+' 天用于沟通与验收。','. Allow '+buffer+' extra days for review and acceptance.','。調整と検収に別途 '+buffer+' 日を見込みます。'))}</p>
        <p>${E(L('按一个团队、一套模板、每周 5 个工作日测算。日历天数为人日 × 7 ÷ 5 向上取整，再加预留天数。',
          'One team, one template, five workdays a week. Round person-days × 7 ÷ 5 up to the next whole day, then add the review buffer.',
          '1 チーム・1 様式・週 5 日稼働で試算。人日 × 7 ÷ 5 を切り上げ、予備日を加えた日数が暦日数です。'))}</p>
        <p>${E(L('人日单价为自拟含税估值。初始费用含部署和配置，月费含可选巡检与规则维护。硬件、第三方许可、历史补录与新增接口另评。',
          'Rates are illustrative, tax-inclusive amounts in CNY. Setup covers deployment. Optional support covers checks and rule updates. Hardware, licences, historical data entry and extra integrations are priced separately.',
          '人日単価は税込みの試算額（CNY）です。初期費用は導入と設定、任意の月額保守費は点検と規則の更新を含みます。機器、外部ライセンス、過去データ入力、追加連携は別途見積もります。'))}</p></div>`);
    }).join('');


    const needsCheck = r.warnings?.length ? r.warnings : [
      L('未发现明显冲突。仍需确认样本授权、资料版本、接口权限及验收人。',
        'No obvious conflicts. Verify sample permissions, document versions, API access and who will approve the pilot.',
        '目立った矛盾はありません。試験資料の使用許可、資料の版、接続権限、検収担当者は別途確認してください。')
    ];
    const compact = width(Object.values(r.f).join(''))>510 || needsCheck.length>4;
    const profile = page(5,'profile'+(compact?' compact':''),`
      <div class="tag">${E(L('诊断依据　/　企业现状','Assessment inputs　/　Company profile','診断の根拠　/　企業の現状'))}</div>
      <h1>${E(L('访谈记录与约束','Interview and constraints','ヒアリング内容と制約'))}</h1>
      <p class="soft">${E(L('下表为确认后的摘要。待确认项未作为已知事实。','This summary reflects the interview. Unconfirmed items remain open.','確認済みの概要です。要確認の項目は事実として扱いません。'))}</p>
      ${heading('本次输入','Information supplied','入力内容')}
      ${dl(M.orderedKeys.map(k=>[M.fieldName(k,lang),r.f[k]||T('待确认')]))}
      ${heading('试点前提','Pilot assumptions','試行の前提')}
      <p>${prose(r.route.source,r.route.note,L('本次按单一团队、已备测试环境及授权样本估价。业务量与人员配置只用于理解场景，规模化接入需另做容量测试。',
        'Estimates assume one team, a ready test environment and approved samples. Volume and staffing provide context. A wider rollout requires separate capacity tests.',
        '見積は 1 チーム、試験環境の準備済み、利用許可のあるサンプルが前提です。処理件数と人員は状況把握にのみ使用し、拡大時は別途負荷試験を行います。'))}</p>
      ${heading('待核事项','Open questions','確認事項')}
      <div class="notes warn">${needsCheck.map(v=>`<p>${E(v)}</p>`).join('')}</div>
      <p class="notes">${prose(r.sample?L('本报告基于虚构企业及模拟数据。','This example uses a fictional company and simulated data.','架空の企業と模擬データを使用しています。')
        :L('报告依据本次输入生成，实际条件须与企业核实。','Confirm the information supplied here with the company.','今回の入力に基づくため、実際の条件は企業に確認してください。'),
        L('验收样本数量为建议测试口径。价格按假定工作量拆分，仅供讨论。','Test sample sizes are suggestions. Prices are planning estimates based on assumed effort.','検収件数は試験用の目安です。費用は想定工数に基づく検討用の概算です。'))}</p>`);
    // These two helpers produce trusted markup from the estimator's numeric values and fixed copy.
    const method = cny(M.priceMethod(raw,lang,true));
    const bases = raw.plans.map((p,i)=>`<div class="basis-item">
      <h2><b>P${i+1}</b>${E(r.plans[i].name)}</h2>
      ${cny(M.priceBasis(raw,p,lang,true))}
    </div>`).join('');
    const tight = large || (bases.match(/\*/g)||[]).length > 1;
    const appendix = page(6,'appendix'+(tight?' tight':''),`
      <div class="mast"><h1>${E(L('价格计算依据','Pricing rationale','見積金額の算定根拠'))}</h1>
      <span>${E(L('人民币（CNY） · 含税估算','CNY · Tax included','人民元（CNY）・税込み'))}</span></div>
      ${method}${bases}`);
    const mobileLabels = L(
      '--min:"下限 · ";--max:"上限 · ";',
      '--min:"Low · ";--max:"High · ";',
      '--min:"下限 · ";--max:"上限 · ";'
    );
    return `<!doctype html><html lang="${lang}"><head>
      <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
      <title>${E(r.name)} · ${E(T('AI 转型诊断'))}</title>
      <style>${css}${M.priceBasisPrintCSS}${tail}:root{${mobileLabels}}</style></head>
      <body>${decision}${schemes}${profile}${appendix}</body></html>`;
  }
  M.html = html;
})();

