'use strict';
(() => {
const M=globalThis.MJ;
const languages={'zh-CN':'简体中文','zh-TW':'繁體中文',en:'English',ja:'日本語'};
const locale=v=>Object.hasOwn(languages,v)?v:'zh-CN';
const say=(l,cn,en,ja)=>l==='en'?en:l==='ja'?ja:l==='zh-TW'?M.tw(cn):cn;
// Keys are the simplified Chinese source. Values are interface copy, never supplied by the customer.
const strings=new Map();
const add=rows=>rows.trim().split(/\r?\n/).forEach(line=>{
 const [ch,en,ja]=line.split('|');
 if(!ch||!en||!ja)throw Error('Incomplete language row: '+line);
 strings.set(ch,[en,ja]);
});
add(`
明径|Mingjing|明径
企业 AI 转型诊断|AI readiness review|企業の AI 導入診断
语言|Language|言語
切换语言|Change language|表示言語の切り替え
诊断步骤|Assessment steps|診断の手順
业务访谈|Interview|ヒアリング
核对信息|Review|内容確認
诊断报告|Report|診断レポート
样例报告|Samples|レポート例
新建诊断|New|新規診断
访谈保留在本页内存，关闭或刷新后清除。请勿输入个人信息和商业秘密。|This session clears on refresh or close. Omit personal and confidential data.|入力内容は更新時またはページを閉じたときに消去されます。個人情報や機密情報は入力しないでください。
离线文件版|Offline edition|オフライン版
模型可选 · 默认关闭|Optional model · Off by default|モデルは任意・初期設定はオフ
本地规则诊断|Local rules|ローカルのルール診断
估价仅供讨论|Indicative prices in CNY|概算額は人民元建て
出报告用时|Time to report|レポート作成時間
访谈用时|Elapsed|経過時間
企业画像|Company profile|企業概要
编辑|Edit|編集
信息已补齐|Profile complete|入力完了
已提取信息|Fields identified|取得した項目
随访谈自动更新|Updates as you answer|回答に応じて更新
/ 10 项|/ 10 fields|/ 10 項目
已填写 {0} 项|{0} fields completed|{0} 項目入力済み
点击补充|Click to add|クリックして入力
待确认|To confirm|要確認
待补充|Not provided|未入力
核对企业信息|Review profile|企業情報を確認
核对后即可生成 3 项建议及报价。|Confirm to see three proposals and prices.|確認後に 3 件の提案と概算を作成します。
可随时核对，缺失信息会标为待确认。|Review any time. Gaps are marked for follow-up.|いつでも確認できます。空欄は要確認と表示します。
明径诊断助手|Mingjing assistant|明径アシスタント
从一件费时的工作开始|Which task takes the most time?|時間がかかる作業は何ですか
请简单介绍你的业务，说说最想改进哪项工作。知道多少就说多少，我会接着问。|Tell us what you do and what you want to improve. We’ll ask about anything missing.|業務内容と改善したい作業をお聞かせください。不足する項目を順番にお尋ねします。
试用虚构企业|Try a fictional company|架空企業で試す
选择后可继续修改|Edit any detail|選択後も編集できます
恢复上一份访谈|Restore last interview|前回のヒアリングを復元
请介绍一下你的业务和最想改进的工作。|What does your business do? Which task would you like to improve?|業務内容と最も改善したい作業を教えてください。
第 {0} 问|Question {0}|質問 {0}
信息更新|Profile update|情報更新
访谈摘要已就绪|Ready for review|内容を確認できます
关键信息已经齐全。|All key details are in. |必要な情報がそろいました。
其余信息会标为待确认。|Remaining gaps will be marked. |未入力の項目は要確認とします。
可继续补充，也可先核对企业信息。|Add more or review your profile now.|詳細を追加するか、企業情報をご確認ください。
补充或更正条件，例如，预算改为 2 万元|Add a detail, e.g. “Change the budget to CNY 20,000.”|例　予算を 2 万元に変更します。
例如，12 人五金批发商，每天核对 40 份询价，本地 Excel 查价，预算 8000 元，客户资料不能上云。|Example — We are a hardware wholesaler with 12 employees. We check 40 quotes daily in local Excel. Budget CNY 8,000. No cloud.|例　12 人の金物卸売業。毎日 40 件の見積依頼を社内の Excel で確認。予算は 8,000 元。クラウド利用不可。
企业 AI 转型快速诊断|AI readiness assessment|企業の AI 導入クイック診断
最多 10 问，生成 3 项智能体建议、落地工期与费用区间。|Answer up to 10 questions for three AI agent proposals, timelines and itemized estimates.|最大 10 問で 3 つの AI エージェント案、導入期間、費用の内訳を提示します。
第|Q|質問
/ 10 问|/ 10|/ 10
业务描述或回答|Business description or answer|業務内容または回答
Enter 发送　Shift + Enter 换行|Enter to send · Shift + Enter for a new line|Enter で送信　Shift + Enter で改行
跳过此问|Skip|スキップ
发送|Send|送信
本地处理，请使用脱敏信息|Processed locally. Remove sensitive details.|ローカル処理・匿名データを使用
直接核对|Review now|今すぐ確認
输入后开始计时|Timer starts as you type|入力開始から計測
请先输入一段业务描述。|Enter a business description first.|まず業務内容を入力してください。
先跳过，标为待确认|Skip and confirm later|スキップして後で確認
还没有识别到确定条件。可逐项回答，或点「编辑」直接填写。|No clear details yet. Answer one by one or choose Edit.|条件を特定できませんでした。順に回答するか「編集」から入力してください。
编辑企业信息|Edit company profile|企業情報を編集
可直接修改提取结果。清空字段后将标为待确认，修改不增加提问次数。|Correct any field. Blank fields stay unconfirmed. Edits do not count as questions.|抽出結果を修正できます。空欄は要確認となり、編集しても質問回数は増えません。
企业简称（选填）|Company alias (optional)|企業の略称（任意）
请用代号或虚构名称|Use a code or fictional name|仮名やコードを使用
取消|Cancel|キャンセル
保存修改|Save changes|変更を保存
请至少补充一项信息。|Complete at least one field.|少なくとも 1 項目を入力してください。
预算不能为负数。|Budget cannot be negative.|予算に負の値は指定できません。
企业简称|Company alias|企業の略称
已修改 {0}|Updated {0}|変更済み　{0}
企业信息已更新|Profile updated.|企業情報を更新しました。
核对企业现状|Review your business details|現状の確認
核对自动提取的条件。未确认的信息将在报告中单独标注。|Check the extracted details. Unconfirmed items are flagged in your report.|抽出した条件をご確認ください。未確認の項目はレポートに明記します。
企业信息|Company profile|企業情報
虚构样例|Fictional example|架空の事例
编辑信息|Edit profile|情報を編集
实施边界|Implementation limits|導入条件
数据限制|Data handling|データの扱い
预算上限|Budget cap|予算上限
目标日历天数|Target in days|目標日数（暦日）
{0} 天|{0} days|{0} 日
可选模型辅助，仅提交预设分类及约束标签。|Optional model ranking uses only predefined categories and constraint tags.|任意のモデルには所定の分類と制約タグのみを渡します。
本地限制生效，模型未调用。|Local-only restrictions apply. No model called.|ローカル限定のためモデルは呼び出しません。
当前使用规则诊断，未连接外部模型。|Rule-based review. No external model connected.|ルールに基づく診断です。外部モデルには接続していません。
本次授权 SAIG 辅助排序|Allow SAIG to rank this session’s options|今回のみ SAIG による順位付けを許可
确认并生成报告|Confirm and create report|確認してレポートを作成
返回访谈|Back to interview|ヒアリングに戻る
正在核对条件…|Checking details…|条件を確認中…
正在请求候选排序…|Ranking proposals…|候補の順位付け中…
模型不可用，使用规则诊断|Model unavailable. Using local rules.|モデルを利用できないためルールで診断します。
模型响应异常，使用规则诊断|Model error. Using local rules.|応答エラーのためルールで診断します。
诊断报告已生成，可下载或调整估价。|Report ready. Download it or edit the estimate.|レポートを作成しました。ダウンロードまたは見積調整ができます。
重新生成报告|Try again|再作成
优先试点|Pilot first|優先試行
后续衔接|Next step|次の段階
按需扩展|Optional extension|必要に応じて追加
交付结果|Deliverable|成果物
人工复核|Human review|担当者の確認
一次性费用|One-time fee|初期費用
日历工期|Calendar time|導入日数
查看执行步骤与验收|Workflow and acceptance tests|実施手順と検収条件
明天先做什么|How to start tomorrow|明日からの準備
分项工作量与费用|Effort and cost breakdown|工数と費用の内訳
调整估价|Edit estimate|見積を調整
人日|person-days|人日
元|CNY|元
/月|/month|/月
预算核对|Budget check|予算との照合
一次性预算上限|One-time budget cap|初期費用の上限
三项一次性合计|All three · One-time total|3 案の初期費用合計
依次约 {0} 天 · 可选维护 {1} / 月|{0} days in sequence · Optional support {1}/mo|順次実施で約 {0} 日・任意保守 {1} / 月
本项预留 {0} 天，合计 {1} 个日历天。|Allow {0} extra days, for {1} calendar days in total.|予備期間 {0} 日を含め、合計 {1} 暦日です。
可选维护费 {0} / 月。|Optional support costs {0}/month.|任意の保守費は月額 {0} です。
价格怎么算|How pricing works|価格の算出方法
查看详细价格依据|Detailed pricing rationale|見積の根拠を確認
查看费用口径和日单价来源|Scope and daily rate|見積条件と単価の根拠
本项价格依据|Why this price|この見積の根拠
估价口径|Pricing assumptions|見積の前提
载入访谈|Load interview|読込
下载 PDF|Download PDF|PDF を保存
下载网页|Get HTML|HTML を保存
接入方式|Data source|接続方式
首项工期|First timeline|第 1 案の期間
三项估价|Total estimate|3 案の概算
版本对比|Version comparison|バージョン比較
下载上一版网页|Download previous HTML|前の版を HTML で保存
对比项|Field|比較項目
调整前|Previous|変更前
当前|Current|現在
当前报告|Current report|今回のレポート
可下载|Ready|保存可能
明径　/　诊断报告|Mingjing · Assessment|明径・診断レポート
AI 转型诊断|AI readiness review|AI 導入診断
现状与约束、3 个智能体、分项估价及实施建议。网页报告可离线打开并打印。|Company profile, three agents, costs and assumptions. Open the HTML offline or print it.|企業の現状、3 つの提案、見積の内訳と算定根拠を収録。HTML はオフラインで閲覧・印刷できます。
下载网页版|Download HTML|HTML を保存
虚构样例报告|Sample reports|架空のレポート例
3 份|3 reports|3 件
离线版请下载网页，在浏览器中按 Ctrl + P 选择另存为 PDF。|Offline? Download the HTML and press Ctrl+P to save a PDF.|オフライン時は HTML を保存し、Ctrl+P から PDF に保存してください。
{0} 问|{0} questions|{0} 問
用时|Time|所要時間
AI 转型建议|AI adoption plan|AI 導入提案
调整条件|Edit details|条件変更
下载网页报告|Get HTML report|HTML レポートを保存
核心判断|Assessment|診断結果
实施建议|Recommendation|導入の提案
报告内容|Report sections|レポートの内容
三项方案|Proposals|3 つの提案
工期与估价|Timeline & costs|工期と見積
下载与样例|Downloads|ダウンロード
待核事项与假设（{0}）|Checks and assumptions ({0})|確認事項と前提（{0}）
{0}智能体|{0} agent|{0}エージェント
一次性|One-time|初期
可选维护|Optional support|任意保守
返回|Back|戻る
查看估价依据|See cost breakdown|見積の根拠
调整估价依据|Edit pricing assumptions|見積の前提を調整
示例日单价（元 / 人日）|Daily rate (CNY per person-day)|人日単価（人民元 / 人日）
人日单价|Daily rate|人日単価
输入整数，系统将重新计算所有方案。调整访谈条件后会重新匹配默认估价。|Enter whole numbers. All prices are recalculated. Changing the profile restores default estimates.|整数を入力すると全案を再計算します。企業の条件変更時は初期の見積に戻ります。
工作模块|Work item|作業項目
下限|Min.|下限
上限|Max.|上限
规则与异常处理|Rules and exceptions|ルールと例外処理
复核交接|Review and handover|検証・引き継ぎ
沟通预留（日历天）|Review buffer (days)|調整の予備期間（暦日）
（人日）| (person-days)|（人日）
一次性配置（元）|Setup (CNY)|初期設定（元）
配置费|Setup|設定費
月维护（元）|Monthly support (CNY)|月額保守（元）
月维护|Monthly support|月額保守
恢复默认值|Reset defaults|初期値に戻す
重算并更新报告|Recalculate and update|再計算して更新
估价与下载文件已同步更新。|Estimate and downloads updated.|見積とダウンロード内容を更新しました。
已生成网页报告，可离线阅读或打印。|HTML report ready to view or print offline.|オフラインで閲覧・印刷できる HTML を作成しました。
正在排版…|Preparing PDF…|PDF を作成中…
文件格式错误|Invalid file format|ファイル形式が不正です
PDF 已生成，请在浏览器下载记录中查看。|PDF ready. See your browser downloads.|PDF を作成しました。ブラウザーのダウンロード一覧をご確認ください。
PDF 暂时无法生成|PDF unavailable|PDF を作成できません
内容已保留。请检查本机服务及 Chrome 或 Edge，重试或下载网页，再按 Ctrl + P 另存为 PDF。|Your work is safe. Check the local service and Chrome or Edge. Retry, or download the HTML and use Ctrl+P to save as PDF.|内容は保持されています。ローカルサービスと Chrome または Edge を確認して再試行するか、HTML を保存して Ctrl+P から PDF にしてください。
重试 PDF|Retry PDF|再試行
三份虚构样例报告|Three fictional examples|架空のレポート例 3 件
样例为模拟数据，可独立下载。载入访谈会保留上一份诊断供恢复。|Download a sample directly or load the interview. You can restore your last session.|サンプルは個別に保存できます。読み込み後も前回の診断を復元できます。
关闭|Close|閉じる
当前已是空白访谈。|The interview is already blank.|現在は空のヒアリングです。
从空白开始|Start fresh|最初から始める
本页暂存当前访谈，可随时恢复。之前暂存的访谈将被替换，重要报告请先下载。|Your current interview will replace the previous backup in this tab. Download important reports first.|現在の内容をこのタブに一時保存し、前回の控えを置き換えます。必要なレポートを先に保存してください。
已切换至本地网页模式，可下载 HTML 并打印。|Local HTML mode. Download HTML to print.|ローカル HTML モードです。保存して印刷できます。
先输入业务描述，或选择一个虚构样例。|Describe your business or choose an example first.|業務内容を入力するか、架空の事例をお選びください。
规则诊断|Rule-based assessment|ルール診断
模型辅助排序 · 规则估价|Model-assisted ranking · Rule-based costs|モデルによる順位付け・ルール見積
不足 1 秒|Under 1 sec|1 秒未満
未命名企业|Untitled company|企業名未設定
`);
function tr(l,key,...args){
  const pair=strings.get(key);
  const pattern=say(l,key,pair?.[0]??key,pair?.[1]??key);
  return String(pattern).replace(/\{(\d+)\}/g,(_,i)=>args[i]??'');
}
Object.assign(M,{languages,locale,say,tr,addTerms:add,terms:strings});
})();

