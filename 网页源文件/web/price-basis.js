'use strict';
// Pure renderers shared by the local browser app and the server-side print template.
// Each row is ordered as Simplified Chinese, Traditional Chinese, English, Japanese.
(() => {
const M=globalThis.MJ ||= {};
const langIndex={'zh-CN':0,'zh-TW':1,en:2,ja:3};
const t=(lang,row)=>row[langIndex[lang]??0]||row[0];
const nums=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const n=v=>nums.format(Number(v));
const span=v=>Array.isArray(v)?(v[0]===v[1]?n(v[0]):n(v[0])+'–'+n(v[1])):n(v);
const diff=(a,b)=>Array.isArray(a)?a.some((v,i)=>v!==b[i]):a!==b;
const hours=8,capacity=20,staffBudget=20000,hourly=staffBudget/(hours*capacity),months=12,week=7,workweek=5;
const labels={
 method:['定价口径','估價方式','Pricing assumptions','見積もりの前提'],
 rate:['人日单价','每人日單價','Daily rate','人日単価'],
 example:['自拟含税示例，非市场报价','自訂含稅試算，非市場報價','Illustrative, tax-inclusive estimate in CNY','税込みの試算（人民元）。市場価格ではありません'],
 unit:['金额均为人民币，切换语言不换汇。','金額均為人民幣，切換語言不換匯。','All amounts are in Chinese yuan. Changing languages does not convert currencies.','金額はすべて人民元です。表示言語を変えても通貨換算は行いません。'],
 day:['人日','人日','person-days','人日'],
 days:['日历天','日曆天','calendar days','暦日'],
 perHour:['元/小时','元／小時','CNY/h','元/時間'],
 hr:['小时','小時','h','時間'],
 overhead:['间接成本','間接成本','overhead','間接費'],
 pool:['模拟每月 {days} 个计费日，人工预算 {direct} 元、共用成本 {shared} 元。按 {h} 小时/天分摊。','假設每月 {days} 個計費日，人力預算 {direct} 元、共用成本 {shared} 元。依每日 {h} 小時計算。','Assume {days} billable days at {h} hours each, with CNY {direct} for labour and CNY {shared} in shared costs per month.','月 {days} 日・1日 {h} 時間の稼働を仮定し、月間人件費 {direct} 元と共通費 {shared} 元を配賦します。'],
 installBasis:['配置与维护采用单独的示例定额。基础费随接入方式变化，复杂度越高，需维护的分支和回归样本越多。','設定與維護採獨立試算定額。基本費隨匯入方式調整，複雜度越高，需維護的分支與回歸測試樣本越多。','Setup and maintenance use illustrative fixed fees. The base depends on how data is imported. More complex rules require additional branches and regression samples.','設定費と保守費は例示の定額です。取込方式で基本額が決まり、複雑なルールほど保守する分岐や回帰試験のデータが増えます。'],
 rateScope:['每人日按有效工时计入直接人工，间接成本分摊通用工具、设备与项目管理。','每人日依有效工時計入直接人力成本，間接成本分攤共用工具、設備與專案管理。','A person-day covers direct labour. Overhead allocates shared tools, equipment and project management. This is a planning assumption, not a market quote.','実作業の時間に対する人件費に、共用ツール・機材・プロジェクト管理の配賦額を加えます。'],
 original:['默认','預設','Default','初期値'],
 applied:['本次采用','本次採用','Applied','適用単価'],
 custom:['已调整','已調整','Edited','変更済み'],
 before:['原值','原值','was','元の値'],
 customHint:['标有“已调整”的值替代默认项，费用与工期均按新值重算。','標有「已調整」的數值取代預設值，費用與工期皆依新值重算。','Edited values replace the defaults. All costs and lead times use the applied values.','変更済みの値は初期値に優先し、費用と日程を再計算します。'],
 scope:['试点范围','試行範圍','Pilot scope','試行範囲'],
 planning:['按一个工作组和一套业务模板分别估算。默认一名实施人员顺序交付，工期含沟通、审批与验收等待，等待不计人工。','按一個工作組與一套業務範本分別估算。預設由一人依序交付，工期含溝通、簽核與驗收等待，等待不計人力費。','Each pilot covers one team and one template. One implementer works sequentially. Approval and acceptance buffers add time, not labour charges.','各案は1チーム・1様式を想定し、担当者1名が順に実施します。調整・承認・検収の待ち日数に人件費は加算しません。'],
 calendarRule:['日历天数 = 人日 × {week} ÷ {work} 向上取整 + 预留天数。','日曆天數 = 人日 × {week} ÷ {work} 無條件進位 + 預留天數。','Calendar days = round up (person-days × {week} ÷ {work}) + buffer.','暦日数は人日 × {week} ÷ {work} の端数を切り上げ、予備日を加算します。'],
 excluded:['不含硬件、第三方许可、额外接口、历史数据批量补录及超出试点的扩容。','不含硬體、第三方授權、額外介面、歷史資料大量補登與試行範圍外的擴充。','Hardware, third-party licences, extra integrations, bulk data entry and scaling beyond the pilot are excluded.','機器、外部ライセンス、追加連携、過去データの一括入力、本番規模への拡張は対象外です。'],
 all:['三项合计','三案合計','All three pilots','3案の合計'],
 budget:['一次性预算','一次性預算','Upfront budget','初期予算'],
 noBudget:['未填写可比较的预算上限，暂不判断是否超支。','未填寫可比較的預算上限，暫不判斷是否超支。','No comparable budget cap was supplied.','比較できる予算上限は未確認です。'],
 overMin:['最低还差','最低仍差','Minimum shortfall','最低額に対する不足'],
 overMax:['上限超出','上限超出','High estimate exceeds budget by','上限額に対する不足'],
 enough:['按上限结余','按上限剩餘','Left at high estimate','上限額での予算残額'],
 independent:['逐项相加，不抵减共用工作量。预算仅对比一次性费用。','逐項加總，不扣除共用工時。預算僅與一次性費用比較。','Each pilot is costed separately. No shared-work discounts are applied. The budget covers upfront costs only.','各案を個別に積算し、共通作業の重複は差し引きません。予算は初期費用のみと比較します。'],
 month:['可选月费','選用月費','Optional monthly fee','任意の月額保守費'],
 setup:['一次性配置','一次性設定','Setup','初期設定費'],
 annual:['含 {months} 个月维护','含 {months} 個月維護','With {months} months of support','保守{months}か月込み'],
 annualOnly:['全年可选维护','全年選用維護','Annual support only','年間保守費のみ'],
 annualNote:['假设每个方案均从启用起购买完整维护期，不含额外开发。','假設每個方案皆自啟用起購買完整維護期，不含額外開發。','Assumes a full support term for each pilot from launch, with no extra development.','各案の利用開始から保守を通年契約する場合の試算です。追加開発は含みません。'],
 once:['一次性费用','一次性費用','Upfront cost','初期費用'],
 labour:['人工费','人力費','Labour','人件費'],
 lead:['交付工期','交付工期','Lead time','所要日数'],
 buffer:['预留','預留','buffer','予備日'],
 tier:['规则复杂度','規則複雜度','Rule complexity','ルールの複雑度'],
 tier0:['基础核查','基礎核對','Basic checks','基本照合'],
 tier1:['多条件匹配','多條件比對','Multiple conditions','複数条件の照合'],
 tier2:['跨来源约束','跨來源條件','Cross-source constraints','複数資料間の制約'],
 stage:['工作模块','工作模組','Workstream','作業項目'],
 input:['资料接入','資料匯入','Data intake','データ取込'],
 logic:['规则实现','規則實作','Rules','判定処理'],
 check:['复核交接','複核與交接','Review','検証・引継ぎ'],
 low:['下限包含','下限包含','Included at the low end','下限の作業'],
 high:['上限考虑','上限考量','Allowance at the high end','上限での考慮点'],
 dayShort:['人日','人日','Person-days','人日'],
 rateShort:['人工费率','人力費率','Labour rate','人日単価'],
 checkLow:['回放样本并交付操作说明','回放樣本並交付操作說明','Replay samples and hand over a guide','サンプルを再現し手順書を渡す'],
 checkHigh:['复测异常，修订交接清单','複測例外，修訂交接清單','Retest exceptions and revise the checklist','例外を再試験し引継ぎ表を更新'],
 subtotal:['金额复算','金額複算','Cost calculation','金額の計算'],
 lowTotal:['下限','下限','Low','下限'],
 highTotal:['上限','上限','High','上限'],
 defaultPrice:['默认算式','預設算式','Default formula','初期値の計算'],
 levelHelp:['配置费和月费均为接入方式的基础额加复杂度附加额。配置费只计一次，维护可不选。','設定費與月費皆為匯入方式的基礎額加上複雜度附加額。設定費只收一次，維護可不選。','Setup and support each use an intake-specific base plus a complexity allowance. Setup is charged once. Support is optional.','初期設定費と保守費は取込方式別の基本額に複雑度加算を上乗せします。設定費は一度のみ、保守契約は任意です。'],
 addOn:['附加额用于封装额外规则、配置异常分支及维护回归样本。','附加額用於封裝額外規則、設定例外分支並維護回歸測試樣本。','The allowance covers additional rule packages, exception settings and regression samples.','加算分は追加ルールの配布設定、例外分岐の設定、回帰試験用データの維持に充てます。'],
 setupNote:['交付环境的配置包与发布材料，不重复计开发人日。','交付環境的設定套件與發布文件，不重複計入開發人日。','Covers deployment materials, without rebilling development time.','配布用資材の費用であり、開発人日との二重計上はありません。'],
 supportNote:['仅含巡检和现有规则维护，新增功能单独估算。','僅含例行檢查與既有規則維護，新增功能另行估算。','Includes routine checks and maintenance of existing rules only. New features are priced separately.','定期点検と既存ルールの保守に限ります。機能追加は別途見積もります。'],
};
const routes={
  sheet:[
    ['本地表格','本機試算表','Local spreadsheet','ローカル表計算'],
    ['按固定表头映射字段，试导样表','依固定欄名對應欄位，試匯樣表','Map fixed columns and test one import','固定列を対応付け、取込を試行'],
    ['同一模板无需联调，新格式另估','同一範本免串接，新格式另估','Fixed format. New layouts cost extra.','同じ様式を想定。別様式は別途'],
    ['导入模板、默认目录和版本留档','匯入範本、預設目錄與版本存檔','Import template, folder setup and version archive','取込様式、保存先、版管理の設定'],
    ['检查列名变化及导入失败记录','檢查欄名異動與匯入失敗紀錄','Check for renamed columns and failed imports','列名変更と取込エラーを点検']
  ],
  api:[
    ['只读接口','唯讀介面','Read-only API','読取専用API'],
    ['验证授权，映射字段并试读','確認授權，對應欄位並試讀','Verify access, map fields and test reads','権限確認、項目対応、読取試験'],
    ['处理分页、限流和快照回退','處理分頁、流量限制與快照還原','Test paging, limits and snapshot fallback','ページ分割、流量制限、代替読込'],
    ['只读连接配置、权限清单和回退包','唯讀連線設定、權限清單與還原套件','Read-only connector settings, access list and fallback package','読取専用接続の設定、権限表、復旧資材'],
    ['检查同步时间、权限失效和异常响应','檢查同步時間、授權失效與異常回應','Review sync times, expired access and response errors','同期時刻、権限失効、異常応答を点検']
  ],
  paper:[
    ['纸单转录','紙本轉錄','Paper records','紙帳票'],
    ['设计录入表和双人校核流程','設計登錄表與雙人核對流程','Design entry form and two-person checks','入力票と二者照合の手順を作成'],
    ['补充手写歧义与缺页回查','補充手寫歧義與缺頁查核','Resolve unclear handwriting or lost pages','判読困難な記入や欠落ページを確認'],
    ['双录模板、原件索引和校验清单','雙重登錄範本、原件索引與檢核表','Dual-entry template, source index and review checklist','二重入力用様式、原票索引、照合表'],
    ['抽查录入差异并维护字段口径','抽查登錄差異並維護欄位定義','Sample entry differences and maintain field definitions','入力差分の抽出と項目定義の保守']
  ],
  file:[
    ['非结构化文件','非結構化檔案','Document files','文書ファイル'],
    ['编制文件索引与字段核对表','編製檔案索引與欄位核對表','Index files and set up field checks','文書索引と項目照合表を作成'],
    ['补核混合版式和缺页附件','複核混合版面與缺頁附件','Recheck mixed layouts and missing pages','混在する書式や添付漏れを再確認'],
    ['目录结构、转录模板和定位索引','目錄結構、轉錄範本與定位索引','Folder layout, transcription form and source index','保存先構成、転記様式、参照索引'],
    ['检查文件命名、版本和失效索引','檢查檔名、版本與失效索引','Review file names, versions and broken references','ファイル名、版、参照切れを点検']
  ],
  export:[
    ['批量导出','批次匯出','Batch export','一括出力'],
    ['对齐导出列，核对业务编号','對齊匯出欄位，核對業務編號','Align export fields and verify identifiers','出力列を対応付け、管理番号を照合'],
    ['兼容列名变化和重复快照','相容欄名異動與重複快照','Handle renamed columns or duplicate batches','列名変更や重複取込に対応'],
    ['导出配置、快照命名和归档目录','匯出設定、快照命名與封存目錄','Export settings, snapshot naming and archive folders','出力設定、保存名と保管先の設定'],
    ['检查快照时效、重复编号和列变化','檢查快照時效、重複編號與欄位異動','Check stale exports, duplicate IDs and column changes','出力日時、番号の重複、列変更を点検']
  ],
  unknown:[
    ['样本验证','樣本驗證','Sample only','試験用データ'],
    ['确认必填项，制作脱敏样表','確認必填欄位，製作去識別樣表','Define required fields and a masked sample','必須項目を確認し匿名の見本を作成'],
    ['复核不同口径，不含系统联调','複核定義差異，不含系統串接','Resolve conflicting definitions. No API.','定義の相違を確認。連携試験は除外'],
    ['脱敏样表、字段字典和本机目录','去識別樣表、欄位字典與本機目錄','Masked sample, data dictionary and local folders','匿名の見本、項目辞書、保存先を設定'],
    ['抽查样本完整性并同步字段说明','抽查樣本完整性並更新欄位說明','Check sample completeness and update definitions','見本の不足と項目定義を点検']
  ]
};

// Concrete examples explain the rule work for each catalog entry.
// These examples never set a price or change the underlying diagnosis.
const rules={
 quote:[['按编码和单位匹配有效价目','依編號與單位比對有效價目','Match valid prices by SKU and unit','品番・単位と有効な価格を照合'],['处理别名、同名多规格和过期价','處理別名、同名多規格與過期價格','Handle aliases, variants and expired prices','別名、複数規格、期限切れ価格に対応']],
 price:[['按编码比对两个价目版本','依編號比對兩版價目表','Compare two price lists by item code','品番別に新旧価格表を比較'],['检查重叠有效期和缺失单位','檢查重疊效期與缺漏單位','Flag overlapping dates or missing units','有効期間の重複や単位漏れを検出']],
 order:[['对齐订单行、库存与交货期','對齊訂單明細、庫存與交期','Link orders, stock and due dates','注文行・在庫・納期を照合'],['复核拆单、缺货与过期库存数','複核拆單、缺貨與過期庫存量','Reconcile split orders and stale stock','分納、欠品、古い在庫情報を再確認']],
 listing:[['按房源编号检查挂牌状态','依物件編號核對刊登狀態','Check listing status by property ID','物件番号別に掲載状況を確認'],['拦截无授权和状态矛盾项','攔下未授權與狀態矛盾的物件','Flag missing consent or conflicting status','承諾漏れや状態の矛盾を検出']],
 match:[['按预算与户型筛选可用房源','依預算與格局篩選可用物件','Filter listings by budget and layout','予算と間取りで候補を抽出'],['处理条件冲突与零匹配原因','處理條件衝突與零結果原因','Explain conflicts and empty results','条件矛盾や該当なしの理由を確認']],
 visit:[['核对可看时段和经纪人班次','核對可看屋時段與業務班次','Match viewing slots to staff shifts','内見時間と担当シフトを照合'],['排除重叠预约及请假时段','排除重複預約與請假時段','Exclude overlaps and staff absences','重複予約と休暇時間帯を除外']],
 material:[['关联点位、物料和需求数量','對應點位、物料與需求數量','Match sites, materials and quantities','配置場所・資材・必要数を照合'],['统一尺寸单位，定位漏项和重复','統一尺寸單位，找出缺漏與重複','Convert units and flag missing items','寸法換算、重複、欠落を確認']],
 schedule:[['按前后依赖排列任务','依前後相依關係安排工作','Sequence tasks by dependency','依存関係に従い作業を並べる'],['识别资源冲突和依赖成环','辨識資源衝突與循環相依','Find resource clashes and circular links','資源の競合と循環依存を検出']],
 handover:[['将交付凭证归入任务编号','依工作編號歸檔交付憑證','Index evidence by task ID','作業番号ごとに証憑を整理'],['回查错放附件和缺失签收记录','回查錯置附件與缺漏簽收紀錄','Find misfiled items and missing receipts','添付先の誤りや受領記録漏れを確認']],
 receipt:[['按运单号核对签收件数','依運單編號核對簽收件數','Match signed counts to shipment IDs','送り状番号と受領数を照合'],['识别重复签收和分批少件','辨識重複簽收與分批短少','Check duplicate and partial receipts','重複受領や分納時の数量不足を確認']],
 dispatch:[['按区域和时限筛选可用班组','依區域與時限篩選可用班組','Filter teams by area and time window','地域と時間帯から担当候補を抽出'],['处理满载、跨区及班次冲突','處理滿載、跨區與班次衝突','Resolve capacity and cross-area clashes','容量超過、区域外、勤務重複に対応']],
 reconcile:[['按凭证和账期逐笔重算','依憑證與帳期逐筆重算','Recalculate entries by ID and period','伝票と対象期間ごとに再計算'],['复核多对一合并及分位尾差','複核多對一合併與分位尾差','Check merged items and rounding gaps','複数明細の合算と端数差を確認']],
 course:[['核对课次、教室和教师时段','核對課次、教室與教師時段','Match lessons to rooms and staff','授業・教室・担当時間を照合'],['覆盖教室超员和教师撞课','涵蓋教室超額與教師衝堂','Check overbooking and double bookings','定員超過と担当者の時間重複を確認']],
 attendance:[['按课次归并签到并汇总课时','依課次彙整簽到與時數','Group attendance and total class hours','授業別に出席と受講時間を集計'],['复核重复签到和补课记录','複核重複簽到與補課紀錄','Check repeats and make-up classes','重複出席や振替授業を確認']],
 booking:[['匹配预约号、时段与容量','比對預約編號、時段與容量','Match booking slots and capacity','予約枠と定員を照合'],['排查重复申请或资源不足','排查重複申請與資源不足','Catch duplicate requests or no capacity','申込重複と空き不足を検出']],
 faq:[['检索有效条目并附来源','檢索有效條目並附上來源','Retrieve valid entries with sources','有効な項目を検索し出典を添える'],['区分冲突、失效与无依据问题','區分衝突、失效與無依據問題','Handle stale or unsupported answers','記載の矛盾、失効、根拠不足を区分']],
 ticket:[['按事项匹配受理组和时限','依事項比對受理組與期限','Match issues to teams and deadlines','内容から担当部署と期限を照合'],['处理跨组归属与紧急转人工','處理跨組歸屬與緊急轉交人員','Escalate urgent or cross-team issues','複数部署や緊急時の引継ぎに対応']],
 prep:[['将预订量折算为标准用料','將預訂量換算為標準用料','Convert bookings to ingredient needs','予約数から標準材料量を算出'],['核查异种单位与过期批次','核查不同單位與過期批次','Check unit changes and expired batches','単位の相違と期限切れロットを確認']],
 stock:[['汇总可用库存和在途数量','彙總可用庫存與在途數量','Total available and in-transit stock','利用可能数と輸送中の数量を集計'],['处理负库存和缺失补货阈值','處理負庫存與缺漏補貨門檻','Flag negative stock or missing limits','負の在庫や発注基準の欠落を検出']],
 return:[['核对订单行和售后期限','核對訂單明細與售後期限','Check order lines and return windows','注文行と返品期限を照合'],['核实临界日期和凭证不全情况','核實期限邊界與憑證不全情形','Test date boundaries and missing proof','期限当日と証憑不足の扱いを確認']],
 invoice:[['核对报销必填项和凭证编号','核對報支必填欄與憑證編號','Check claim fields and receipt IDs','必須項目と証憑番号を照合'],['筛查重复报销和金额差异','篩查重複報支與金額差異','Check duplicates and amount gaps','重複申請と金額差を検出']],
 archive:[['建立文档编号和版本索引','建立文件編號與版本索引','Index document IDs and versions','文書番号と版の索引を作成'],['隔离同号异稿与权限不明项','隔離同號異稿與權限不明項目','Separate ID conflicts and access issues','同一番号の別版や権限不明分を分離']],
 clause:[['按章节对齐新旧版本','依章節對齊新舊版本','Align two versions by section','章節ごとに新旧版を対応付ける'],['定位跨页错位、数字改动和缺页','定位跨頁錯位、數字異動與缺頁','Catch page shifts and numerical changes','改ページずれ・数値変更・欠落を検出']],
 quality:[['关联批次与有效公差范围','關聯批次與有效公差範圍','Match batches to valid tolerances','ロットと有効な許容範囲を照合'],['复核上下边界和缺测项','複核上下限與漏測項目','Test boundary values and missing readings','境界値と測定漏れを確認']],
 collect:[['按模板提取字段并记录出处','依範本擷取欄位並記錄出處','Extract fields with source references','項目抽出と参照先の記録'],['识别一项多值与格式歧义','辨識單欄多值與格式歧義','Check conflicting values and formats','値の重複や形式の曖昧さを確認']],
 audit:[['核对编号、格式与必填字段','核對編號、格式與必填欄位','Check IDs, formats and required fields','番号・書式・必須項目を照合'],['标记规则冲突并保留原值','標記規則衝突並保留原值','Flag conflicts and retain original values','規則の衝突を示し原値を保持']],
 follow:[['合并状态版本，按期限分组','合併狀態版本，依期限分組','Merge updates and group by due date','状態の更新をまとめ期限別に整理'],['处理矛盾状态和缺失期限','處理矛盾狀態與缺漏期限','Resolve conflicting or undated items','状態の矛盾や期限漏れに対応']]
};

const compact={
 method:['人民币含税试算，仅供试点讨论。','人民幣含稅試算，僅供試行討論。','Illustrative CNY estimate, tax included.','人民元・税込みの試算です。'],
 scope:['一个工作组、一套模板，按单人串行交付。','一個工作組、一套範本，由一人依序交付。','One team, one template, one implementer per pilot.','各案は1チーム・1様式・担当者1名で順に実施。'],
 level:['配置与月费 = 接入基础额 + 复杂度 × 每级附加额。','設定費與月費 = 匯入基本額 + 複雜度 × 每級加價。','Setup and support = intake base + complexity × increment.','設定費・保守費は取込基本額に複雑度別の加算額を足します。'],
 basis:['规则默认人日 = 低值 {a} + 级别，高值 {b} + {c} × 级别。','規則預設人日 = 下限 {a} + 等級，上限 {b} + {c} × 等級。','Rule days range from {a} + level to {b} + {c} × level.','判定処理の標準人日は {a} ＋ 等級 ～ {b} ＋ {c} × 等級です。'],
 cost:['配置含发布包，维护含巡检与规则修订。','設定含部署套件，維護含例行檢查與規則修訂。','Setup covers deployment. Support covers checks and rule updates.','設定費は配布資材、保守費は点検と規則改訂を含みます。'],
 mark:['＊表示改值，括号内为默认值。','＊表示修改值，括號內為預設值。','* Edited. Defaults are in brackets.','＊は変更値、括弧内は初期値です。'],
 pd:['人日','人日','Person-days','人日'],
 calendar:['日历天','日曆天','Calendar days','暦日'],
 budget:['一次性预算','一次性預算','Upfront cap','初期予算'],
 unpriced:['暂未给出','尚未提供','unspecified','未確認'],
 setup:['配置','設定','Setup','設定費'],
 up:['一次性','一次性','Upfront','初期費用'],
 month:['月费','月費','Monthly','月額'],
 annual:['含 {months} 个月维护','含 {months} 個月維護','With {months} mo. support','保守{months}か月込み'],
 yearRule:['含维护费用按一次性费用加月费 × {months}。','含維護費用為一次性費用加月費 × {months}。','Full cost = upfront + monthly × {months}.','年間総額＝初期費用＋月額 × {months}。'],
 labor:['人工','人力','Labour','人件費'],
 rate:['默认日价','預設日價','Daily rate','標準日額'],
 levelName:['等级','等級','Level','等級'],
};
function locale(lang){
  const fmt=(text,vars={})=>text.replace(/\{(\w+)\}/g,(_,key)=>vars[key]??'');
  return {
    L:(key,vars)=>fmt(t(lang,labels[key]),vars),
    C:(key,vars)=>fmt(t(lang,compact[key]),vars),
    money:v=>(lang==='en'||lang==='ja'?'CNY ':'¥')+span(v),
    unit:lang==='en'?'CNY':lang==='ja'?'人民元':'人民币',
    verb:(zh,tw,en,ja)=>t(lang,[zh,tw,en,ja])
  };
}
function benchmark(r){
  // Delegate coefficients to the estimator so edited defaults remain consistent.
  const samples=M.defaults({...r,picks:[{id:'base',complexity:0},{id:'plus',complexity:1}]});
  const zero=samples.items.base,next=samples.items.plus;
  return {base:zero,rate:samples.rate,increment:next.fee-zero.fee,monthly:next.support-zero.support,
    rule:{a:zero.logic[0],b:zero.logic[1],c:next.logic[1]-zero.logic[1]}};
}
function priceMethod(r,lang='zh-CN',print=false){
  const {L,C,money}=locale(lang),std=benchmark(r);
  const indirect=std.rate-hours*hourly;
  const cap=r.budget,overall=r.all,annualMaintenance=r.monthly*months;
  const year=overall.map(x=>x+annualMaintenance);
  const capStatus=cap==null?L('noBudget'):cap<overall[0]?L('overMin')+' '+money(overall[0]-cap):cap<overall[1]?L('overMax')+' '+money(overall[1]-cap):L('enough')+' '+money(cap-overall[1]);
  const changed=std.rate!==r.spec.rate,route=t(lang,(routes[r.route.mode]||routes.unknown)[0]);
  const formula=`${hours} ${L('hr')} × ${n(hourly)} ${L('perHour')} + ${L('overhead')} ${money(indirect)} = ${money(std.rate)}`;
  const pool=L('pool',{days:capacity,h:hours,direct:n(staffBudget),shared:n(indirect*capacity)});
  const rule=C('basis',std.rule),calendar=L('calendarRule',{week,work:workweek});
  const count=r.plans.length;
  if(print){
    const decision=cap===null?C('unpriced'):span(cap)+' · '+capStatus;
    const summary=`<b>${C('rate')}</b> ${formula}${changed?'　<b>'+L('applied')+' '+money(r.spec.rate)+'*</b>':''}`;
    return `<div class="pb-print pb-pmethod" lang="${langIndex[lang]===undefined?'zh-CN':lang}">
      <div>${summary}</div>
      <div>${C('method')} ${pool}</div><div>${C('scope')} ${calendar}</div>
      <div>${rule} ${C('level')} ${C('cost')}</div>
      <div><b>${L('all')}</b>　${C('up')} ${span(overall)}　·　${C('month')} ${n(r.monthly)}　·　${C('annual',{months})} ${span(year)}</div>
      <div>${C('budget')} ${decision}　·　${C('yearRule',{months})}　${C('mark')}</div>
      <div class="pb-pnote">${L('excluded')}</div>
    </div>`;
  }
  const setupSum=r.plans.reduce((sum,p)=>sum+p.cfg.fee,0),labour=r.all.map(v=>v-setupSum);
  const roles=(title,body)=>`<div class="pb-line"><span>${title}</span><div>${body}</div></div>`;
  const applied=changed?`<span class="pb-changed">${L('custom')}</span>`:'';
  return `<div class="pb-method">
    <div class="pb-heading"><strong>${L('method')}</strong><span>${L('example')}</span></div>
    <div class="pb-rate">
      <div class="pb-default"><span>${L('original')} · ${L('rate')}</span><b>${formula}</b></div>
      <div><span>${L('applied')} ${applied}</span><strong>${money(r.spec.rate)}</strong></div>
    </div>
    <p>${pool} ${L('rateScope')} ${L('unit')}</p>
    ${roles(L('scope'),L('planning')+' '+calendar)}
    ${roles(L('tier'),rule+' '+L('levelHelp'))}
    <div class="pb-budget">
      <strong>${count===3?L('all'):L('once')} · ${L('once')}</strong>
      <b>${money(labour)} + ${money(setupSum)} = ${money(overall)}</b>
      <div>${L('labour')} + ${L('setup')}　·　${L('budget')} ${cap===null?'—':money(cap)}　·　${capStatus}</div>
      <div>${L('annualOnly')}　${money(r.monthly)} × ${months} = ${money(annualMaintenance)}</div>
      <div>${L('annual',{months})}　<b>${money(year)}</b></div>
    </div>
    <p>${L('independent')} ${L('annualNote')}</p>
    <p class="pb-note">${L('excluded')} ${L('customHint')}</p>
  </div>`;
}
function priceBasis(r,p,lang='zh-CN',print=false){
  const {L,C,money}=locale(lang),defaults=M.defaults(r).items[p.id],bench=benchmark(r);
  const level=Number(p.complexity),spec=p.cfg,rate=r.spec.rate;
  const route=(routes[r.route.mode]||routes.unknown).map(v=>t(lang,v));
  const rule=(rules[p.id]||rules.audit).map(v=>t(lang,v));
  const work=[['input',route[1],route[2]],['logic',rule[0],rule[1]],['check',L('checkLow'),L('checkHigh')]];
  const annualSupport=spec.support*months,year=p.total.map(x=>x+annualSupport);
  const adjusted=k=>diff(spec[k],defaults[k]);
  const observed=k=>span(spec[k])+(adjusted(k)?'* ('+span(defaults[k])+')':'');
  const current=k=>span(spec[k])+(adjusted(k)?' <small class="pb-changed">'+L('custom')+' · '+L('before')+' '+span(defaults[k])+'</small>':'');
  const estimate=(k,base,inc)=>{
    const formula=`${n(base)} + ${level} × ${n(inc)} = ${n(defaults[k])}`;
    return adjusted(k)?`${formula} → <b>${n(spec[k])}${print?'*':''}</b>`:formula;
  };
  const setup=estimate('fee',bench.base.fee,bench.increment);
  const monthly=estimate('support',bench.base.support,bench.monthly);
  const labels=[L('stage'),print?C('pd'):L('day'),L('low'),L('high')];
  const head=`<div role="row" class="pb-thead">${labels.map(v=>`<span role="columnheader">${v}</span>`).join('')}</div>`;
  const table=`<div role="table" class="pb-table">${head}${work.map(([k,low,high])=>`<div role="row" class="pb-tr">
      <b role="rowheader">${L(k)}</b><span role="cell">${print?observed(k):current(k)}<span class="pb-mobileunit"> ${L('day')}</span></span><span role="cell">${low}</span><span role="cell">${high}</span></div>`).join('')}</div>`;
  const leadRaw=p.pd.map(x=>Math.ceil(x*week/workweek));
  const lead=`${span(leadRaw)} + ${print?observed('reserve'):span(spec.reserve)} = ${span(p.calendar)}`;
  if(print){
    return `<div class="pb-print pb-pbasis" lang="${langIndex[lang]===undefined?'zh-CN':lang}">
      <div class="pb-pintro"><b>${route[0]}</b>　·　${C('levelName')} ${level}　${L('tier'+level)}　·　${C('calendar')} ${lead}</div>
      ${table}
      <div class="pb-pfees"><span>${C('setup')} ${setup}</span><span>${C('month')} ${monthly}</span></div>
      <div class="pb-ptotal"><b>${C('up')}</b> ${span(p.pd)} × ${n(rate)} + ${n(spec.fee)} = ${span(p.total)}　·　${C('annual',{months})} ${span(year)}</div>
    </div>`;
  }
  const details=[
    {k:'fee',text:setup,why:route[3],title:L('setup'),scope:L('setupNote')},
    {k:'support',text:monthly,why:route[4],title:L('month'),scope:L('supportNote')}
  ];
  const resultLine=(label,body)=>`<div><span>${label}</span><b>${body}</b></div>`;
  return `<div class="pb-basis">
    <div class="pb-heading"><strong>${route[0]}</strong><span>${L('tier')} ${level} · ${L('tier'+level)}</span></div>
    ${table}
    <div class="pb-components">${details.map(({k,title,text,why,scope})=>`<div>
      <div class="pb-feetitle"><span>${title}</span>${adjusted(k)?'<small class="pb-changed">'+L('custom')+'</small>':''}</div>
      <strong>${text}</strong><p>${why}</p><small>${scope}</small>
    </div>`).join('')}</div>
    <p>${L('installBasis')}</p>
    <div class="pb-heading"><strong>${L('subtotal')}</strong><span>${L('lead')} · ${L('buffer')} ${current('reserve')} ${L('days')}</span></div>
    <div class="pb-calc">
      ${[0,1].map(i=>resultLine(L(i===0?'lowTotal':'highTotal'),`(${work.map(([k])=>n(spec[k][i])).join(' + ')}) × ${n(rate)} + ${n(spec.fee)} = ${money(p.total[i])}`)).join('')}
      ${resultLine(L('lead'),lead+' '+L('days'))}
      ${resultLine(L('annual',{months}),span(p.total)+' + '+n(spec.support)+' × '+months+' = '+money(year))}
    </div>
    <p class="pb-note">${L('calendarRule',{week,work:workweek})} ${L('annualNote')}</p>
  </div>`;
}
const priceBasisPrintCSS=`
.pb-print{font-size:8.85pt;line-height:1.42;letter-spacing:0;font-variant-numeric:tabular-nums;color:#213d37;overflow-wrap:anywhere;break-inside:avoid}
.pb-print[lang="en"]{font-family:"Segoe UI",Arial,sans-serif}
.pb-print[lang="ja"]{font-family:"Yu Gothic","Meiryo","Noto Sans JP",sans-serif}
.pb-print[lang="zh-TW"]{font-family:"Microsoft JhengHei","Noto Sans TC","Microsoft YaHei",sans-serif}
.pb-print .pb-mobileunit{display:none}
.pb-print b,.pb-print strong{color:#0c6051}
.pb-pmethod{background:#eef6f1;border-radius:2mm;padding:2mm 3mm}
.pb-pmethod>div+div{margin-top:.7mm}
.pb-print .pb-pnote{color:#526a61}
.pb-pbasis .pb-table{margin:1mm 0}
.pb-pbasis .pb-thead,.pb-pbasis .pb-tr{display:grid;grid-template-columns:14% 15% 35.5% 35.5%;align-items:center;gap:0;border-bottom:1px solid #dbe7e0}
.pb-pbasis .pb-tr>*:first-child,.pb-pbasis .pb-thead>*:first-child{padding-left:1.6mm}
.pb-pbasis .pb-thead{font-weight:600;color:#426259;background:#f2f6f3}
.pb-pbasis .pb-table .pb-tr>*,.pb-pbasis .pb-table .pb-thead>*{padding-top:.5mm;padding-bottom:.5mm;padding-right:1.2mm}
.pb-pfees{display:flex;flex-wrap:wrap;column-gap:6mm}
.pb-ptotal{margin-top:.5mm}
@media screen and (max-width:650px){
.pb-pbasis .pb-tr,.pb-pbasis .pb-thead{grid-template-columns:20% 17% 31.5% 31.5%}
.pb-print{font-size:9pt}
.pb-print .pb-mobileunit{display:inline;font-weight:400;font-size:.9em}
}
`;
Object.assign(M,{priceMethod,priceBasis,priceBasisPrintCSS});
})();
