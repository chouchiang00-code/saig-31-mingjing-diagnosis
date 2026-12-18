'use strict';
(()=>{
 const M=globalThis.MJ;
 const qs=[
 ['What do you do, and how large is your team?','業種とおおよその人数を教えてください。','A hardware wholesaler with 12 staff','12 人の金物卸売業'],
 ['Which industry are you in?','どのような業種ですか。','Auto parts, online retail or logistics','自動車部品、通販、物流など'],
 ['How many people are on this team?','チームは何人ですか。','15 sales and support staff','営業・事務 15 人'],
 ['Which task takes the most effort, and how often?','一番手間がかかる作業と処理件数を教えてください。','Checking 40 quotes per day','毎日 40 件の見積確認'],
 ['Which recurring task would you change?','改善したい反復作業を教えてください。','Checking specifications and prices','仕様確認と見積作成'],
 ['How much work do you process?','通常の処理量を教えてください。','40 orders daily or 80 forms weekly','毎日 40 件、毎週 80 件など'],
 ['How do you handle it today, from start to finish?','現在の処理手順を教えてください。','Sales intake → Price lookup → Manager approval','受注 → 価格照合 → 上長確認'],
 ['Where do you keep the data, and in what format?','どんな形式の資料をどこに保管していますか。','Local Excel files or paper records','ローカルの Excel または紙の記録'],
 ['How can you access the existing systems?','既存システムからのデータ取得方法は何ですか。','Excel only or a read-only ERP API','Excel のみ、または ERP の読み取り専用 API'],
 ['What restrictions apply to the data?','データの利用制限を教えてください。','Offline only, no external transfer','オフラインのみ、外部送信禁止'],
 ['What is the one-time budget in CNY?','初期予算の上限は何元ですか。','CNY 8,000 or CNY 20,000','8,000 元または 2 万元'],
 ['When do you need the first pilot?','いつまでに試行版が必要ですか。','Within 2 weeks or 30 days','2 週間以内、30 日以内など']
 ];
 Object.values(M.questions).forEach(([q,h],i)=>{M.terms.set(q,qs[i].slice(0,2));M.terms.set(h,qs[i].slice(2));});
 const choices=[
 ['5 staff','5 人'],['15 staff','15 人'],['50 staff','50 人'],['20 daily','毎日 20 件'],['50 weekly','毎週 50 件'],['200 monthly','毎月 200 件'],
 ['Intake → Manual entry → Review','受付 → 手入力 → 上長確認'],['Collect, check, then send to lead','資料収集 → 目視照合 → 担当者に送付'],
 ['Local Excel','ローカル Excel'],['Paper records','紙の記録'],['CSV on shared drive','共有ドライブの CSV'],
 ['Offline Excel only','オフライン Excel のみ'],['Read-only ERP API','ERP 読み取り専用 API'],['No business system','システムなし'],
 ['Local only','端末内のみ'],['Intranet only','社内ネットワーク限定'],['Redacted data permitted','匿名データの使用可'],
 ['CNY 8,000','8,000 元'],['CNY 20,000','20,000 元'],['CNY 50,000','50,000 元'],['Within 2 weeks','2 週間以内'],['1 month','1 か月'],['No deadline','期限なし']];
 Object.values(M.presets).flat().forEach((s,i)=>M.terms.set(s,choices[i]));
 M.addTerms(`
投入 / 人日|Person-days|工数 / 人日
日单价|Day rate|日単価
费用区间|Cost range|金額範囲
部署与初始配置|Deployment and setup|導入と初期設定
一次性合计|One-time total|初期費用合計
适用岗位|Owner|担当
触发条件|Trigger|開始条件
输入材料|Inputs|入力
执行步骤|Steps|作業手順
异常处理|Exceptions|例外処理
验收方法|Acceptance test|検収方法
本地 Excel 价目表|Local Excel price list|ローカルの Excel 価格表
五金批发商|Hardware wholesaler|金物卸売業
只有本地 Excel 价目表|Local Excel price list only|ローカルの Excel 価格表のみ
客户数据不能上云|Client data must stay off the cloud|顧客データのクラウド保存不可
客户资料不能上云|Client data must stay off the cloud|顧客データのクラウド保存不可
只有离线 Excel|Offline Excel only|オフライン Excel のみ
可以接 ERP 只读接口|Read-only ERP API available|ERP の読み取り専用 API 利用可
规则实现与异常处理|Rules and exceptions|ルールと例外処理
复核测试与交接|Review and handover|確認・引き継ぎ
`);
})();

