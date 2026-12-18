'use strict';
(() => {
const M=globalThis.MJ;
const fields={
 industry:['Industry','業種','Hardware wholesaler','金物卸売業'],team:['Team size','従業員数','12 employees','12 人'],job:['Recurring task','反復作業','Check quote specifications and prices','見積の仕様と単価の確認'],volume:['Volume','業務量','40 orders daily','毎日 40 件'],steps:['Workflow','処理手順','Sales intake → Price check → Approval','受注 → 価格確認 → 承認'],data:['Data source','資料の形式と場所','Local Excel price list','社内の Excel 価格表'],system:['Systems','既存システム','Offline Excel only, no API','オフライン Excel のみ、API 不可'],privacy:['Data limits','データの制約','No cloud','クラウド利用不可'],budget:['Budget (CNY)','予算（人民元）','CNY 8,000','8,000 元'],deadline:['Target time','希望納期','Within 3 weeks','3 週間以内']
};
const fieldName=(k,l,i=0)=>M.say(l,M.fields[k][i],fields[k][i*2],fields[k][i*2+1]);
const routeText={
 paper:['Paper transcription','紙の転記','Enter a small batch twice independently, verify each entry, then import the checked local sheet.','少量の紙伝票を 2 人で照合してから、確認済みの表を取り込みます。','Dual-entry template','紙の二重入力設定'],
 sheet:['Local spreadsheet','ローカル表計算','Import a validated copy manually. Keep versions and leave the original untouched.','確認済みの複製を手動で取り込み、原本に書き戻さず版を管理します。','Column mapping','列の対応付け'],
 file:['File preparation','ファイル整理','Index redacted files, check the transcribed fields and load a local register.','匿名化した資料の索引を作り、転記内容を確認して台帳に取り込みます。','Transcription and checks','転記と照合'],
 api:['Read-only API','読み取り専用 API','Read only approved fields, check timestamps and fall back to a redacted snapshot if needed.','許可された項目と更新日時のみを確認し、障害時は匿名化した控えに戻します。','Read-only API integration','読み取り専用 API 接続'],
 export:['Batch export','一括出力','Manually export a redacted snapshot and check IDs before local import. No live API calls.','匿名化したデータを手動出力し、番号を確認してローカルに取り込みます。','Export and version check','出力項目と版の照合'],
 unknown:['Sample validation','サンプル検証','Create a local redacted sample. Confirm fields and access before pricing integration.','匿名サンプルを用意し、項目とアクセス方法を確認して接続費を見積もります。','Sample definition','見本と項目の整理']
};
const rawSamples=M.samples.map(s=>M.parse(s.text));
const terms=[
['接口描述与读取限制有冲突，暂按人工导入处理，待核实授权。','API access conflicts with the stated restrictions. Use manual import until approved.','接続権限と制約が矛盾するため、確認までは手動で取り込みます。'],
['现有系统可能依赖外网，先用获准的本地副本，不直接连接。','The system may need internet access. Use an approved local copy first.','外部接続が必要な可能性があります。まず承認済みのローカルコピーを使用します。'],
['资料使用边界不一致，先按更严格的本地限制执行。','Data rules conflict. Apply the stricter local restriction.','データ利用条件の矛盾があるため、厳しい方の制約を適用します。'],
['纸单先双人核录，未计入批量识别、扫描设备与历史补录。','Dual entry for paper. Bulk recognition, scanners and backfill are excluded.','紙の記録は 2 人で照合します。一括認識、機材、過去分の入力は対象外です。'],
['数据读取方式待核实，按单份样表估算，暂不含系统联调。','Access is unclear. Estimate covers one sample template without system integration.','読取方法が未確定です。見本 1 点を想定し、システム連携は含みません。'],
['数据边界未知，按仅限本机和脱敏样本处理。','Data policy unconfirmed. Use redacted, local samples only.','利用範囲が未確定です。匿名化した試料を端末内でのみ扱います。'],
['预算未提供可比较的人民币上限，暂不判断是否超支。','No comparable CNY cap is available for a budget check.','比較できる人民元の上限がないため、予算判定を保留します。'],
['未换算相对日期或工作日，请与负责人补充日历天数。','Confirm a deadline in calendar days. Relative dates and business days are not converted.','相対日付や営業日ではなく、暦日数を確認してください。'],
['业务重点仍需现场确认，以下为候选试点，未认定为已发生的问题。','Confirm business priorities. The proposals are candidates, not verified incidents.','重点業務を確認してください。提案は試行候補であり、事実認定ではありません。']
];
for(const [ch,en,ja] of terms)M.terms.set(ch,[en,ja]);
function sampleAt(i,l){
 const s=M.samples[i],v=M.langData?.[l]?.samples?.[i];
 return v?{...s,...v}:l==='zh-TW'?{...s,name:M.tw(s.name),title:M.tw(s.title),tag:M.tw(s.tag),text:M.tw(s.text)}:s;
}
function viewField(k,value,l){
 if(!value)return '';
 if(l==='zh-CN')return value;
 if(l==='zh-TW')return M.tw(value);
 const i=rawSamples.findIndex(f=>f[k]===value);
 if(i>=0)return M.langData[l].sampleFields[i][k]||value;
 if(k==='budget'){const z=M.money(M.semantic?M.semantic({budget:value}).budget:value);return z!=null?'CNY '+M.number(z):value;}
 if(k==='deadline'){const z=M.days(M.semantic?M.semantic({deadline:value}).deadline:value);return z!=null?M.tr(l,'{0} 天',z):value;}
 if(k==='team'&&/^\d+\s*人$/.test(value))return parseInt(value,10)+(l==='ja'?' 人':' staff');
 return M.tr(l,value);
}
function viewName(n,l){
 const i=M.samples.findIndex(s=>s.name===n);
 if(i>=0)return sampleAt(i,l).name;
 return n==='未命名企业'?M.tr(l,n):n||'';
}
function present(raw,l='zh-CN'){
 const lang=M.locale(l);if(lang==='zh-CN')return raw;
 const tw=lang==='zh-TW',en=lang==='en',offset=en?0:1;
 const L=(a,b)=>en?a:b,T=s=>M.tr(lang,s),loc=M.langData?.[lang];
 const d=raw.route,r={...raw,route:{...d},f:{...raw.f}};
 const f=r.f,a=r.route;
 Object.keys(f).forEach(k=>f[k]=viewField(k,raw.f[k],lang));
 r.name=viewName(raw.name,lang);r.model=raw.model?T(raw.model):'';r.elapsed=raw.elapsed?T(raw.elapsed):'';
 const budget=r.budget,limit=r.limit,cur=n=>'CNY '+M.number(Math.abs(n)),cr=v=>'CNY '+M.range(v);
 if(tw){
  for(const k of ['title','basis','policy','source','path','note'])a[k]=M.tw(a[k]);
  r.warnings=raw.warnings.map(M.tw);
  for(const k of ['summary','action','delta','tomorrow','label'])if(raw[k])r[k]=M.tw(raw[k]);
  if(raw.plans)r.plans=raw.plans.map(p=>{
   const x={...p,modules:p.modules.map(m=>({...m,name:M.tw(m.name)}))};
   for(const k of ['name','role','trigger','input','flow','output','review','exception','accept','reason','costState','timeState'])x[k]=M.tw(p[k]);
   return x;
  });return r;
 }
 const terms=routeText[a.mode];
 a.title=terms[offset];a.source=terms[2+offset];a.basis=terms[4+offset];
 const sys=(d.path.match(/ERP|CRM|SAP|MES|WMS/i)||[''])[0];
 a.path=a.mode==='api'?(a.offline?L('Intranet ','社内 '):L('Approved ','認可済み '))+sys+' · '+a.title:a.title;
 a.policy=a.offline?L('Local only · No external transfer','ローカル処理・外部送信なし'):L('Local first · Consent required','ローカル優先・外部利用は要承認');
 a.note=a.mode==='api'?L('Check read-only access and approved fields before the pilot.','試行前に読み取り権限と対象項目を確認します。'):L('All processing stays local. No write-back.','端末内で処理し、原本には書き戻しません。');
 r.warnings=raw.warnings.map(s=>s.includes('若依次完成三项')?L('Sequential delivery takes at least '+r.allDays[0]+' days. Stage the rollout.','順次実施には最短 '+r.allDays[0]+' 日が必要です。段階的な導入を推奨します。'):T(s));
 if(!raw.plans)return r;
 r.label=loc.profiles[r.key].label;
 r.plans=raw.plans.map(p=>{
  const x={...p,...loc.catalog[p.id]};
  x.reason=p.reason.includes('直接对应')?L('Addresses the stated task','改善したい作業に直結'):p.reason.includes('只读')?L('Read-only access allows cross-checks','読み取り専用で複数表を照合'):p.reason.includes('本地价目')?L('Verify the local price list first','ローカル価格表の確認を優先'):p.reason.includes('模型')?L('Suggested for review by model ranking','モデルの順位付けに基づく確認候補'):p.complexity===0?L('Validate on a small sample','少量のサンプルで検証可能'):L('Adds a review step for '+r.label.toLowerCase(),r.label+'の確認工程を補完');
  x.costState=budget==null?L('Budget unconfirmed','予算要確認'):budget<p.total[0]?L('Short by at least ','最低不足額 ')+cur(p.total[0]-budget):budget<p.total[1]?L('High estimate exceeds cap by ','上限超過 ')+cur(p.total[1]-budget):L('Within budget','予算内');
  x.timeState=limit==null?L('Timing unconfirmed','納期要確認'):limit<p.calendar[0]?L('At least '+(p.calendar[0]-limit)+' more days','最低 '+(p.calendar[0]-limit)+' 日延長'):limit<p.calendar[1]?L('Allow '+(p.calendar[1]-limit)+' more days','さらに '+(p.calendar[1]-limit)+' 日確保'):L('Within deadline','納期内');
  x.modules=p.modules.map((m,i)=>({...m,name:[a.basis,L('Rules and exceptions','ルール・例外処理'),L('Tests and handover','検証・引き継ぎ')][i]}));return x;
 });
 const p=r.plans[0],prof=loc.profiles[r.key],columns=M.profile.find(z=>z[0]===r.key)[3].includes(p.id)?prof.columns:p.input;
 const risk=({
 paper:L('Compare each entry against the original with two reviewers.','2 人で転記内容と原本を照合します。'),
 sheet:L('Lock down IDs, column names and versions before use.','識別番号、列名、版を最初に固定します。'),
 api:L('Verify permissions, freshness and the fallback path.','接続権限・更新日時・障害時の代替手順を確認します。')
 })[a.mode]||L('Check record IDs and separate exceptions before release.','レコード番号を確認し、例外は別途処理します。');
 r.summary=L('Start with '+p.name+' for '+(f.job?M.cut(f.job,50).replace(/^(Handling|Updating|The project)\b/,m=>m.toLowerCase()):r.label.toLowerCase())+'. '+risk,'「'+M.cut(f.job||r.label,30)+'」には、まず「'+p.name+'」を提案します。'+risk);
 r.tomorrow=L(p.role+' — gather 10 redacted samples, including 2 exceptions. List '+columns+'. Document the reviewer’s criteria and compare one run to the manual result.',p.role+'が例外 2 件を含む匿名サンプル 10 件を用意し、'+columns+'を整理します。担当者の判定基準を記録し、手作業と照合してください。');
 const b=budget,z=limit,over=(b!=null&&b<p.total[1]),late=z!=null&&z<p.calendar[1];
 if(over||late){
  const why=[over?p.costState:'',late?p.timeState:''].filter(Boolean).join(' · ');
  const stop=(b!=null&&b<r.trial[0])||(z!=null&&z<3);
  r.action=why+L('. Trial: one rule, one template and a manual check of 10 samples. 2–3 person-days, '+cr(r.trial)+', 3–5 days. No deployment or support.','。まず見本 10 件、書式 1 種、ルール 1 件を手動確認。2〜3 人日、'+cr(r.trial)+'、3〜5 日。導入・保守は別です。')+(stop?L(' Defer external work.','外注は保留してください。'):(b!=null&&b<r.trial[1])||(z!=null&&z<5)?L(' Agree a fixed cap first.','先に上限をご確認ください。'):'');
 }else r.action=L('Pilot '+p.name+' first. '+cr(p.total)+' over '+M.range(p.calendar)+' calendar days. '+(b==null?'Confirm the budget cap.':'Within the one-time budget. Support is extra.'),'「'+p.name+'」から試行。'+cr(p.total)+'、'+M.range(p.calendar)+' 暦日。'+(b==null?'予算上限を確認してください。':'初期費用は予算内です。保守費は別です。'))+(z==null?L(' Confirm timing.','納期は要確認です。'):'');
 r.delta=b==null?L('No confirmed one-time budget.','初期予算は未確定です。'):b<r.all[0]?L('All three exceed the cap by at least '+cur(r.all[0]-b)+'.','3 案合計で最低 '+cur(r.all[0]-b)+' の不足です。'):b<r.all[1]?L('All three exceed the cap by up to '+cur(r.all[1]-b)+'.','3 案合計で最大 '+cur(r.all[1]-b)+' 超過します。'):L('The one-time budget covers all three.','3 案とも初期予算内です。');
 return r;
}
Object.assign(M,{present,viewName,viewField,sampleAt,fieldName});
})();

