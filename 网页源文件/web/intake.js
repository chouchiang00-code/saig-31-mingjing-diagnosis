'use strict';
(() => {
  const M = globalThis.MJ;
  const cn = s => M.cn ? M.cn(s) : String(s ?? '');
  const kana = /[ぁ-ヿ]|見積|予算|卸売|金物|不動産|従業員|毎[日週月年]|社内|業務|読取|読[み取]|[件人]数|営業日|週間|週以内|以内に|変更|製造業|個人情報|月額|年額|毎年|毎月|金額|紙伝票|社外|外部提供|物件|経理|業種|出荷|在庫|発注|転記|発行|卸業|業界|書類|受付|写真|配送業|外部送信|円/;
  const han = /[\u3400-\u9fff]/;
  // Keep the original Chinese interview parser for Chinese input, even after a UI switch.
  function foreign(s, lang) {
    if (!/[ぁ-ヿ円]|JPY|USD|CNY|RMB|[¥£€$]/i.test(s)&&han.test(s)&&!/[a-z]{2,}/i.test(s.replace(/excel|xlsx?|csv|word|pdf|ERP|CRM|WMS|MES|SAP|API|SaaS|OA|IT|AI/gi,''))&&(/^zh/i.test(lang)||/(?:我們|預算|批發|當前|場次|確認報價|報價|內網|資料|軟體|系統|資訊|主管|業務系統|只能|我們|五金|團隊|每[天週個]|我们|预算|批发|报价|团队|业务|每天|核对)/.test(s)))return false;
    if (kana.test(s) || /^ja/i.test(lang)&&/(?:日以内|\d\s*名$|^\d+\s*件$|^[一二三四五六七八九十0-9 ]+日$|匿名|社外秘|単価|数量|仕様|希望納期|乗務|専用|受注|期限|業種|照合|確認|事業|倉庫|製品|相談|診療所|業者)/.test(s)) return true;
    const words = s.replace(/\b(?:AI|Excel|xlsx?|CSV|ERP|CRM|WMS|MES|SaaS|POS|Word|PDF|API|SAP|OA|IT|PC|CNY|RMB|USD|EUR)\b/gi, '');
    if (/[a-z]{2,}/i.test(words) || /JPY|[¥£€$]|CNY|RMB/i.test(s)) return true;
    return !han.test(s) && /^(en|ja)/i.test(lang);
  }
  const unknown = /^(?:n\/?a|none known|not (?:sure|known|set|decided|yet)|unknown|skip(?: it)?|unsure|undecided|tbd|i (?:do not|don't|don’t) know|未定|未確認|未確定|不明|分からない|わからない|わかりません|スキップ|決まっていません|回答しない|[-?]+)[.。! ]*$/i;
  const claims = /(?:\b(?:guarantee[ds]?|guaranteeing|promis(?:e[ds]?|ing)|ROI|payback|return on investment|profit(?:s|ability)?|savings?|save[ds]?|cost (?:reduction|cuts?)|reduce[ds]? costs?|boost (?:sales|revenue)|revenue growth|increase (?:revenue|profit)|double (?:revenue|sales)|layoffs?)\b|利益|収益|費用削減|削減|節約|売上増|効果保証|保証します|効率化率|投資回収|増収|必ず儲|人員削減|承诺收益|保证收益|保证回本|降本增效|承諾收益|保證收益)|\d+(?:\.\d+)?\s*%/i;
  const strict = /(?:\b(?:no|without|forbid(?:den)?|never|avoid|block(?:ed)?|prohibit(?:ed)?|cannot|can['’]?t|mustn['’]?t|not|don['’]?t|disallow(?:ed)?)\b.{0,36}(?:cloud|external|off[- ]?site|third[- ]party|online|internet|upload|leave|outsi?de|shar|transmit|send|export|transfer)|(?:cloud|external|uploads?|sharing|transmission|sending|transfer|internet).{0,22}(?:banned|denied|disabled|forbid|prohibit|not allowed|not permitted|restrict|off limits|disallow|unavailable)|local(?:ly)?[ -]only|only (?:use |process )?local(?:ly)?|(?:keep|store|process).{0,32}(?:on[- ]?site|local(?:ly)?|within (?:the |our )?(?:office|company|network))|on[- ]?site only|on[- ]?prem(?:ise[s]?)?|internal (?:use|network|servers?)|in[- ]house|intranet|private network|air[- ]gapped|confidential|sensitive data|(?:data|information).{0,20}(?:must |should )?(?:remain|stay|kept) (?:in|on|local)|(?:クラウド|社外|外部|持ち出し|転送|送信|共有|アップロード|インターネット|ネット接続).{0,22}(?:不可|不許可|禁止|禁じ|しない|しません|できな|できま|認め|許可しな|許可されていな|なし|使え|使わ|使いません|出さ|出せ|出しません|出ません|NG|禁止|制限|避け|ダメ)|(?:不可|禁止).{0,10}(?:クラウド|外部)|社内|構内|ローカル|オフライン|オンプレ|機密|個人情報|隔離|端末内|持出禁止|外部提供禁止|社外秘|內網|不得外傳|禁止上雲|不能上雲)/i;
  M.localOnly = new RegExp('(?:' + M.localOnly.source + ')|(?:' + strict.source + ')', 'i');
  const privacyCue = /cloud|offline|on[- ]?prem|privacy|anonymi[sz]|de[- ]?identified|redact|mask(?:ed|ing) data|external (?:transfer|sharing)|local(?:ly)? only|no (?:data )?restrictions|クラウド|外部送信|社外|匿名化|匿名データ|制限なし|プライバシー|离线|不能上云|内网|外传|脱敏|不出域|禁止上传|允许上云|本地处理/i;
  const industries = [
    ['房产经纪', /(?:real[- ]estate|property)(?: (?:brokerage(?: office)?|broker|agent|agenc(?:y|ies)|management|rentals?|services?))?|realtors?|不動産(?:仲介(?:店舗)?|会社|賃貸|管理|業)?|住宅仲介/i],
    ['活动执行', /(?:live )?events?(?: (?:operations?|production|execution|planning|management|agenc(?:y|ies)|planners?|company|studio|organizers?))?|exhibitions?|trade shows?|イベント(?:企画|運営|制作|設営|会社)?|展示会|催事運営/i],
    ['物流配送', /logistics|freight(?: forwarders?)?|transport(?:ation)? company|courier(?:s| service)?|warehous(?:e|ing)|shipping company|delivery (?:company|service)|配送業|物流(?:会社|業)?|運送(?:会社|業)?|倉庫(?:業)?|宅配業|貨物輸送/i],
    ['教育培训', /(?:language |training |primary |high )?schools?|education(?:al services?)?|training (?:cent(?:er|re)|company|institute)|tutoring|academy|kindergarten|学校|教育(?:サービス)?|塾|幼稚園|研修(?:会社|機関)?|スクール/i],
    ['医疗预约', /(?:dental |veterinary |medical )?clinic(?:s)?|health ?care|hospitals?|dental (?:practice|office)|dentist|pharmac(?:y|ies)|nursing home|病院|診療所|クリニック|医療|歯科|介護|調剤薬局|動物病院/i],
    ['维修服务', /field service|(?:auto |equipment |home )?repair(?: shop| company| service)?|maintenance (?:company|service)|cleaning service|修理(?:店|業)?|整備工場|訪問サービス|保守(?:業務|会社)?|清掃会社/i],
    ['餐饮零售', /restaurants?|food (?:service|retail|delivery)|cater(?:er|ing)|coffee shops?|caf[eé]s?|baker(?:y|ies)|飲食(?:店|業)?|レストラン|食堂|カフェ|ベーカリー|給食|食品小売/i],
    ['酒店旅游', /hotels?|hospitality|travel (?:agenc(?:y|ies)|service)|tourism|salons?|fitness (?:studio|club)|ホテル|旅館|宿泊|来店型サービス|美容室|旅行(?:代理店|会社)|観光/i],
    ['生产制造', /manufactur(?:er[s]?|ing)(?: company)?|factor(?:y|ies)|machining|assembly plant|production plant|printing (?:shop|company)|製造(?:業|会社)?|工場|加工業|生産現場|印刷会社|組立工場/i],
    ['财务会计', /accounting(?: (?:office|firm|services?))?|bookkeeping|tax (?:firm|office|services?)|finance|financial (?:services?|support)|経理(?:支援)?|会計(?:事務所|業務)?|財務|税理士/i],
    ['法务咨询', /law (?:office|firm)|lawyers?|legal (?:services?|office|team)|consulting (?:company|firm)|professional services|法律事務所|法務|弁護士|専門サービス|コンサルティング/i],
    ['工业品经销', /(?:(?:industrial (?:supplies|goods|products)|hardware|parts?|building materials|machinery|auto parts?) )?(?:wholesale(?:rs?| company)?|distribution(?: company)?|distributors?|suppliers?)|industrial supplies|trading company|(?:金物|金具|工業製品|工業用品|産業資材|機械部品|工具|建材|自動車部品)?(?:卸売(?:業者|業|会社|商)?|卸問屋|卸業|商社)|工業製品販売|販売代理店|貿易会社|金物店/i],
    ['电商零售', /e[- ]?commerce|online (?:store|shop|retail(?:er)?)|retail(?:ers?| store| shop| operations?)?|convenience store|supermarkets?|小売(?:店|業)?|通販|EC(?:サイト|事業|ショップ|店舗)|ネット(?:通販|ショップ)|電子商取引|スーパー|コンビニ/i],
    ['软件服务', /software (?:company|firm|development|team|services?)|IT services?|technology company|customer service cent(?:er|re)|business services?|ソフトウェア(?:開発|会社)?|IT企業|情報サービス|法人向けサービス|システム開発|コールセンター/i],
    ['通用业务', /general business|general operations|一般業務/i]
  ];
  const tasks = [
    ['询价报价', /\b(?:quot(?:e[sd]?|ing|ations?)|RFQs?|pricing requests?|price inquir(?:y|ies)|requests? for (?:quotes?|quotations?|pricing))\b|見積(?:もり|り|書|依頼)?|相見積|引き合い|単価照合/i],
    ['价目版本', /price (?:lists?|version|updates?|tables?|changes?)|pricelists?|price (?:lookup|checks?)|価格(?:表|改定|改訂|変更|確認|照合)|単価表|値上げ/i],
    ['采购订单跟单发货', /purchase orders?|sales orders?|order (?:fulfill?ment|tracking|verification|processing|management)|shipments?|backorders?|受注|出荷|納期|発注書|注文処理|注文(?:書)?|(?<!work )\borders?\b/i],
    ['房源挂牌', /\blistings?\b|property records?|物件(?:情報|台帳|登録|を更新|掲載)|掲載状況/i],
    ['房源需求匹配', /(?:property|buyer|housing) match|match(?:ing)? (?:homes|properties|buyers)|希望条件|物件探し|物件の紹介/i],
    ['带看', /viewings?|property tours?|showings?|内見|内覧/i],
    ['物料清单', /materials?(?: list)?|bill of materials|\bBOM\b|setup work|資材|部材|設営|備品|配置図/i],
    ['排期排班', /schedul(?:e[s]?|ing)|shift planning|rosters?|milestones?|timelines?|シフト|日程|工程(?:表|管理|計画)|スケジュール|作業計画/i],
    ['交付验收', /delivery (?:checks?|verification|acceptance)|check(?:s|ing)? (?:the )?delivery|acceptance records?|検収|納品|引き渡し/i],
    ['回单签收', /proofs? of delivery|delivery (?:receipts?|slips?|notes?)|\bPODs?\b|waybills?|受領書|送り状|受取確認|配達証明/i],
    ['调度派车派单', /dispatch(?:ing)?|vehicle assignment|resource allocation|配車|作業割当|人員配置/i],
    ['对账结算', /reconcil(?:e[sd]?|ing|iation)|settlement|billing discrepancies|accounts receivable|消込|消し込|請求差額|入金照合|突合|残高照合/i],
    ['排课课程', /class schedules?|course[s]?|timetables?|classrooms?|授業|時間割|教室|講座/i],
    ['签到课时', /attendance|roll call|lesson hours|出欠|出席|受講|コマ数/i],
    ['预约', /appointments?|bookings?|reservations?|time slots?|予約|受付枠/i],
    ['客服回复咨询', /customer (?:service|support|questions?|inquir(?:y|ies))|responses?|repl(?:y|ies|ying)|answers?|questions?|\bFAQs?\b|問い合わせ|問合せ|質問|回答|返信|顧客対応|カスタマーサポート/i],
    ['工单分流', /(?:service |support |maintenance )?tickets?|work orders?|service requests?|triage|修理依頼|作業指示|サービス依頼|チケット|振り分け/i],
    ['备料', /ingredients?|meal prep|food preparation|recipes?|仕込|食材|献立|レシピ/i],
    ['库存盘点补货', /inventor(?:y|ies)|stock(?:takes?|taking| levels?|outs?)?\b|replenish(?:ment)?|restock(?:ing)?|在庫|棚卸|補充|欠品/i],
    ['退换货退款', /returns?|refunds?|exchange requests?|返品|交換申請|返金/i],
    ['报销发票', /invoices?|reimbursements?|expense (?:forms?|reports?|claims?)|経費|請求書|領収書|精算書/i],
    ['文档归档', /archiv(?:e|ing)|document (?:search|index|filing|retrieval)|文書(?:整理|管理|検索|索引)|保管|アーカイブ/i],
    ['合同条款', /contracts?|clauses?|agreements?|契約|条項/i],
    ['质检抽检', /quality (?:control|checks?|inspections?|assurance)|inspect(?:ion|ing)|tolerances?|\bQC\b|品質|検査|公差|抜取/i],
    ['录入汇总', /(?:data|manual) entry|transcri(?:be|ption)|copy(?:ing)?|compil(?:e[sd]?|ing)|enter(?:ing)? data|入力|転記|集計|集約|登録/i],
    ['检查核对', /check(?:s|ing)?|review(?:s|ing)?|validat(?:e|ion)|verif(?:y|ies|ication)|match(?:es|ing)?|approv(?:e[sd]?|al)|確認|点検|審査|検証|照合|承認/i],
    ['进度跟踪', /follow[- ]?up|handover|track(?:ing)?|status reports?|daily reports?|reporting|reminders?|進捗|引き継ぎ|日報|追跡|催促/i]
  ];
  const dataTypes = [
    ['纸质单据', /paper(?: forms?| records?| slips?| documents?| invoices?)?|hand[- ]?writ(?:ten|ing)|紙(?:の|製|媒体|伝票|帳票|書類|資料|ベース)?|手書き/i],
    ['Excel表格', /\bExcel\b|xlsx?|spreadsheets?|エクセル|スプレッドシート/i],
    ['CSV', /CSV/i], ['价目表', /price lists?|pricelists?|価格表|単価表/i],
    ['照片图片', /photos?|pictures?|images?|写真|画像/i], ['扫描', /scans?|scanned|スキャン/i],
    ['PDF', /PDF/i], ['Word文档', /Word(?: files?| documents?)?|documents?|文書|書類/i],
    ['邮件', /e-?mails?|メール/i], ['共享盘', /shared drive|network drive|共有(?:ドライブ|フォルダ)/i],
    ['数据库', /database|データベース/i], ['聊天记录', /chat logs?|チャット履歴/i],
    ['本地', /\blocal(?:ly)?\b|社内(?:の)?\s*PC|ローカル/i]
  ];
  const sysId = /ERP|CRM|WMS|MES|POS|SAP|SaaS|\bOA\b/i;
  const sysCue = /ERP|CRM|WMS|MES|POS|SAP|SaaS|\bOA\b|\bAPI[s]?\b|read[- ]?only|export(?:s|ed|ing)?|integrat(?:e|ion)|software|business systems?|no systems?|manual only|interfaces?|システム|ソフト(?:ウェア)?|読[み取]?(?:取|み取)?り?専用|参照専用|読取|連携|接続|エクスポート|出力のみ|接口|导出|系统|只读/i;
  const sheetOnly = /(?:only|just|solely|exclusively|nothing but).{0,24}(?:excel|spreadsheet|csv)|(?:excel|spreadsheets?|csv|エクセル|表計算).{0,12}(?:only|のみ|だけ|しか|に限定)|(?:仅|只有|只能|仅能|只用).{0,10}(?:excel|表格|CSV)/i;
  const sysNo = /(?:\b(?:no|without|cannot|can't|can’t|not|don't|never|unable to)\b.{0,26}(?:API|ERP|CRM|integrat|connect|systems?|software|interface|access|export)|(?:API|ERP|CRM|integrat\w*|connect\w*|exports?|systems?|software|interface).{0,26}(?:not (?:available|permitted|allowed|supported)|unavailable|forbidden|disabled|prohibited|blocked|不可|使えない|使わない|できな|できませ|ありません|なし|禁止|未導入|無効|使いません)|(?:システム|ソフト|連携|接続|エクスポート).{0,14}(?:不可|なし|禁止|未導入|ない|ありません|できま|使いません|利用しない)|(?:不能|禁止|没有|不许|不接|无法|不支持|无).{0,8}(?:ERP|CRM|API|接口|对接|系统))/i;
  const apiRead = /read[- ]?only|view[- ]?only|read access|読み取り専用|読取専用|参照(?:専用|のみ)|読込専用|閲覧(?:のみ|専用)|只读/i;
  const apiYes = /(?:can|may|supports?|allows?|enable[sd]?|authorized|permitted|access to|connect to|available|via).{0,26}(?:API|integrat|connect)|(?:API|interface).{0,25}(?:available|enabled|allowed|accessible|permitted|can be used|接続可|接続でき|連携可|利用可|利用でき|使え|可能|可用)|(?:接続|連携)(?:可能|可|でき)|(?:允许|可以|可|能|支持|有|提供|接入).{0,12}(?:接口|API|接.{0,4}ERP)/i;
  const exportCue = /exports?|エクスポート|出力のみ|导出|出力だけ/i;
  const change = /(?:\b(?:change[ds]?|switch(?:ed)?|update[ds]?|correct(?:ion)?|instead|actually|now|revise[ds]?|replace[ds]?|only|new budget|increase[ds]?|reduce[ds]?|raise[ds]?)\b|変更|修正|訂正|切り替|切替|今[は後]|実は|だけ|のみ|変え|やめ|追加|改为|改成|调整|更正|换成|现在|只有|只能)/i;
  const foreignCurrency = /(?:USD|JPY|US\$|HKD|TWD|CAD|SGD|AUD|GBP|EUR|INR|KRW|CHF|MYR|NZD|THB|[€$£₩₹]|dollars?|yen\b|euros?|pounds?|ドル|円|日元|美元|美金|英镑|欧元|港币|台币|韩元|バーツ|ユーロ|ポンド)/i;
  const yuan = /CNY|RMB|yuan|renminbi|人民[幣币元]|(?<![美日欧港加澳新])元/i;
  const recurring = /monthly|annually|annual budget|yearly|weekly|per (?:month|year|week)|\/(?:mo(?:nth)?|yr|year|week|月|年|周)|月額|年額|月々|毎[月年週]|[月年]間予算|每[月周年]|月费|年费|[年月]预算/i;
  const moneyCue = /\b(?:budget|spending cap|investment limit|upfront cost|upfront investment|can spend)\b|予算|初期費用|投資額|预算|经费|资金上限/i;
  const teamCount = /(?:\bteam (?:of|size(?: is| of)?)\s*[:=]?\s*\d+\b|\b(?:we are|we have)\s+\d+(?=\s*$)|\d+\s*(?:[–~-]\s*\d+\s*)?(?:[- ]?(?:person|member|people|staff)(?:[- ](?:team|company|office|agency|firm|business|shop|store))?\b|(?:sales(?: and support)? |office |support |full[- ]time |part[- ]time )?(?:employees?|staff)\b|workers?\b|people\b|persons?\b|staff\b|members?\b|agents?\b|colleagues?\b|sales reps?\b|team members?\b|名(?:体制)?|人(?!民|次|件|日|時|分|工)))/i;
  const loadJa = /(?:毎(?:営業日|日|週|月|年|時)|(?:1|一)(?:日|週(?:間)?|か月|ヶ月|月|年)|日(?:平均|あたり|当たり)|月(?:平均|間)?|週(?:平均|間)?|年間|日次|週次|月次|每[天周月年]|[日周月]均).{0,14}?(?:約|およそ)?\s*\d+(?:\.\d+)?\s*(?:万|千)?\s*(?:件|枚|通|回|本|件分|個|行|台|箱|人分|組|社|份|单|条|场|笔|批|张|次|套)|\d+\s*(?:件|枚|通|回|行|個)\s*(?:\/|毎)[日週月年]/;
  const loadEn = /(?:(?:about|around|roughly|approximately|up to|~)\s*)?\d+(?:,\d{3})*(?:\.\d+)?\s*(?:k|thousand)?\s*(?:(?!employees?\b|staff\b|people\b|weeks?\b|days?\b|months?\b|CNY|RMB|USD|JPY)[a-z][-a-z]*\s+){0,5}(?:daily|weekly|monthly|annually|yearly|hourly|(?:a|an|per|every|each|\/)\s*(?:business |working )?(?:day|week|month|year|shift|hour|night))\b|\b(?:daily|weekly|monthly|annual|hourly|(?:every|each|per) (?:day|week|month|year|shift|hour))\b.{0,25}?\d+(?:,\d{3})*\s*(?!CNY|RMB|USD|JPY)(?:[a-z-]+(?: [a-z-]+)?)?|\d+(?:,\d{3})*\s*(?:[a-z-]{1,24}\s*){1,3}\/\s*(?:day|week|month|year|shift|hour)\b/i;
  const duration = /(?:within|in|by|about|no later than)?\s*(?:\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|thirty|a|an)\s*[- ]?\s*(?:(?:working|business|calendar)\s+)?(?:days?|weeks?|months?|years?|wks?)\b|(?:\d+(?:\.\d+)?|[一二三四五六七八九十两半]+)\s*(?:営業日|営業週|工作日|日(?:間)?|天|週(?:間)?|周|星期|(?:か|カ|ケ|箇|个|ヶ|ヵ)?月|年)(?:以内|内|ほど|程度|左右|まで)?|today|tomorrow|next (?:week|month)|this (?:week|month)|no deadline|no time limit|今[日週月]|明日|来[週月]|期限なし|未指定|下[周月]|本[周月]|无期限/i;
  const ordinal = /\b(?:first|then|next|finally|after that|followed by|workflow|process steps)\b|(?:→|->|=>|最初に|まず|次に|それから|最後に|手順|流れ|先.{1,24}再|然后|最后)/i;
  const action = /\b(?:check|handle|compare|verify|review|prepare|enter|update|copy|issue|manage|process|approve|schedule|send|track|reply|answer|match|collect|receive|record|assign|create|make|calculate|compile|write|sort|validate|book|inspect|reconcile|confirm)(?:s|d|ing)?\b|確認|照合|チェック|更新|処理|担当|登録|入力|転記|集計|まとめ|割り振|承認|受け|手配|作成|管理|検査|核对|报价|录入|处理|复核|汇总|查价/i;
  const digits = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,fourteen:14,thirty:30,a:1,an:1};
  const asDays = s => {
    if (/working|business days?|営業日|営業週|工作日|next |this |今[週月]|来[週月]|月\d+日/i.test(s)) return '工作日或相对期限待核';
    if (/^today$|^今日$/i.test(s)) return '今天';
    if (/^tomorrow$|^明日$/i.test(s)) return '明天';
    if (/^no (?:deadline|time limit)$|期限なし/i.test(s)) return '无期限';
    const v = s.toLowerCase().replace(/\b[a-z]+\b/g,w=>digits[w]||w)
      .replace(/(?:working |calendar )?(?:days?\b|日間)/g,'天').replace(/weeks?\b|wks?\b|週間?|週/g,'周')
      .replace(/months?\b|[かカケ箇ヶヵ]月/g,'月').replace(/years?\b/g,'年').replace(/(?<=\d)\s*-\s*(?=[天周月年])/g,'');
    const n=M.days(v);
    return n==null || n<1 ? s : n+'天';
  };
  function budgetText(p, target) {
    const cue=p.match(moneyCue);
    if (!cue && !target && !yuan.test(p) && !foreignCurrency.test(p)) return '';
    if (/^(?:no budget|zero budget|予算なし|予算ゼロ)$/i.test(p)) return p;
    const tail=cue?p.slice(cue.index+cue[0].length):p;
    const num=/(?:[¥$€£]|CNY|RMB|JPY|USD|EUR|人民元|人民币|人民幣)?\s*[-−]?\s*\d+(?:,\d{3})*(?:\.\d+)?\s*(?:万|千|[kw](?![a-z])|thousand|million)?\s*(?:CNY|RMB|USD|JPY|EUR|dollars?|yuan|yen|人民元|人民币|人民幣|元|円|ドル)?/gi;
    let matches=Array.from(tail.matchAll(num)).filter(m=>!/^\s*(?:日|週|周|天|年|[ヶか]?月|件|人|名|(?:employees?|business days?|weeks?|days?|months?|years?|quotes?)\b)/i.test(tail.slice(m.index+m[0].length)));
    if (!matches.length && cue) matches=Array.from(p.slice(0,cue.index).matchAll(num)).slice(-1);
    if (!matches.length) return '';
    const m=matches[0], raw=m[0].trim();
    if (!cue && !target && !yuan.test(raw) && !foreignCurrency.test(raw)) return '';
    if (!cue && target && !yuan.test(p) && !foreignCurrency.test(p) && !/^(?:[~約¥0-9+\-−]|about |around |up to |max |at most )/i.test(p)) return '';
    if (foreignCurrency.test(p)||recurring.test(p)||/less than|under |minimum |at least|more than|以上|未満|起步|少于|低于/i.test(p)) return p.slice(Math.max(0,p.indexOf(raw)-26), p.indexOf(raw)+raw.length+24).trim();
    if (matches.length>1 && /(?:\s(?:to|through|and)\s|から|至|到|[～~–-])/.test(tail.slice(m.index+raw.length-1,matches[1].index+2))) return matches[1][0].trim().replace(/^[–-]\s*/,'');
    return raw;
  }
  function asMoney(s) {
    if (/^(?:no budget|zero budget|予算なし|予算ゼロ)$/i.test(s)) return '0元';
    if (foreignCurrency.test(s)||recurring.test(s)||(/¥/.test(s)&&!yuan.test(s))||/less than|under |minimum |at least|more than|以上|未満|起步|少于|低于/i.test(s)) return '预算币种或周期待核';
    const t=cn(s).replace(/\s*(?:thousand)\b/gi,'千').replace(/(\d+(?:\.\d+)?)\s*million\b/gi,(_,v)=>String(Number(v)*1000000)).replace(/CNY|RMB|yuan|renminbi|人民元|人民币/gi,'').trim();
    if (/[a-z]{3,}/i.test(t) && !/budget|about|around|up to|at most|maximum/i.test(t)) return '预算币种或周期待核';
    const n=M.money(t);
    return n==null ? '预算待核' : n+'元';
  }
  const find = (s,list) => list.map(([tag,re])=>({tag,part:s.match(re)})).filter(r=>r.part).sort((a,b)=>a.part.index-b.part.index);
  const tags = (s,list) => find(s,list).map(r=>r.tag);
  const shorten=(p,re,n=64)=>{
    if(p.length<=n) return p;
    const m=p.match(re);
    if (!m) return p.slice(0,n);
    let start=Math.max(0,Math.min(p.length-n,m.index-18));
    if(start&&/[a-z]/i.test(p[start])&&/[a-z]/i.test(p[start-1])) {
      const space=p.indexOf(' ',start);
      if(space>=start&&space<m.index)start=space+1;
      else start=p.lastIndexOf(' ',start)+1;
    }
    return p.slice(start,start+n).trim();
  };
  const fileLocal = s=>/(?:社内|ローカル)の?\s*(?:PC|Excel|CSV|サーバ|ファイル|共有)/i.test(s);
  function parseForeign(s,keys) {
    const t=s.replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'\u200b').replace(/(\d)\s*[-‐‑–]\s*(?=(?:person|employee|member|staff)\b)/gi,'$1 ');
    const sentences=t.split(/(?:[。!?;；\n]+|(?<!\d)\.|\.(?!\d))/).map(v=>v.trim()).filter(Boolean);
    const out={}, flow=[], data=[], systems=[], priv=[];
    let score=0;
    for (let sentence of sentences) {
      const parts=sentence.split(/[,、]|(?:\s+and\s+|\s+but\s+)(?=(?:(?:our|the|we|no|budget|then|finally|want|need|use|must|change|switch|deadline|now)\b|(?:CNY|RMB|JPY|USD)\s*\d))/i)
        .map(p=>p.replaceAll('\u200b',',').trim()).filter(p=>p&&!claims.test(p)&&!unknown.test(p));
      if (!parts.length) continue;
      sentence=parts.join(kana.test(sentence)?'、':', ');
      const actions=parts.filter(p=>action.test(p)||ordinal.test(p));
      if (ordinal.test(sentence)||actions.length>1||/(?:→|=>|->)|(?:して|し、|てから).{1,42}(?:確認|手配|承認|提出)/.test(sentence)) {
        const a=parts.filter(p=>!moneyCue.test(p)&&!privacyCue.test(p));
        if(a.length)flow.push(a.join(kana.test(sentence)?'、':', '));
      }
      for (const p of parts) {
        const c=cn(p);
        if (han.test(p)&&!kana.test(p)&&/行业|我们|预算|批发|询价|报价|工厂|系统|接口|周内|天内|处理|不能|内网|每天|每月|每周|资料|禁止|不出|接入|仓储|表格|团队|物流|客服|电商|导出|零售|维修|财务|批量|核对/.test(c)) {
          const z=M.parse(c);
          for (const k of Object.keys(z)) if(!out[k]||['deadline','budget','privacy','system'].includes(k))out[k]=z[k];
        }
        const team=p.match(teamCount)?.[0];
        if(team) out.team=team;
        const industry=find(p,industries)[0]?.part?.[0];
        if(industry&&(!out.industry||keys.includes('industry'))&&!/^(?:no |without |no business |no software )/i.test(p))out.industry=industry;
        const vol=p.match(loadJa)?.[0]||p.match(loadEn)?.[0];
        if(vol&&!moneyCue.test(p)&&!foreignCurrency.test(p))out.volume=vol.trim();
        const cap=budgetText(p, keys.includes('budget'));
        if(cap)out.budget=cap;
        const rest=p.replace(vol||'\u0000',' ').replace(team||'\u0000',' ').replace(cap||'\u0000',' ');
        const dl=rest.match(duration)?.[0]?.trim();
        if (dl && !/^(?:a|an) (?:day|week|month|year)$/i.test(dl))out.deadline=dl;
        const picks=find(p,tasks);
        const sys=sysCue.test(p)||sheetOnly.test(p);
        const privateData=privacyCue.test(c)||strict.test(p)&&!(fileLocal(p)&&!/(?:のみ|だけ|限|外部|社外|禁止|不可|クラウド|出せ|送信)/.test(p));
        const file=find(p,dataTypes).filter(r=>r.tag!=='本地');
        if (file.length) {
          const f=file[0].part;
          let value=p;
          if(picks.length&&action.test(p)) {
            const before=p.slice(0,f.index);
            const loc=before.match(/(?:\b(?:in|from|using|on|with|via)\s+)([^,;]{0,30})$|((?:社内|ローカル|共有)(?:の|にある)?\s*)$/i);
            if(loc) value=p.slice(f.index-(loc[1]??loc[2]??'').length).replace(/で(?:確認|照合|作成|処理|管理).*$/,'');
          }
          data.push(shorten(value,file[0].part[0].replace(/[.*+?^$()|[\]\\]/g,'\\$&')));
        }
        if(sys)systems.push(shorten(p,sysCue));
        if(privateData)priv.push(shorten(p,strict.test(p)?strict:privacyCue));
        const strength=(vol?5:0)+(action.test(p)?3:0)+(picks.some(r=>r.tag!=='检查核对'&&r.tag!=='价目版本')?4:0)-(file.length&&!vol?3:0);
        if (picks.length&&strength>score&&!moneyCue.test(p)&&(!sys||vol||action.test(p))&&(!privateData||vol||action.test(p))) {
          out.job=shorten(p,picks[0].part[0]); score=strength;
        }
      }
    }
    if (flow.length)out.steps=flow.join(' → ').slice(0,100);
    if (data.length)out.data=[...new Set(data)].join(' / ');
    if (systems.length)out.system=[...new Set(systems)].join(' / ');
    if (priv.length)out.privacy=[...new Set(priv)].sort((a,b)=>Number(strict.test(b))-Number(strict.test(a))).join(' / ');
    if (!unknown.test(s)&&!claims.test(s)) {
      if (keys.includes('team')&&!out.team&&/^\d+\s*(?:人|名|staff|employees?|people)?$/i.test(s))out.team=s;
      if (keys.includes('volume')&&!out.volume&&/^\d+\s*(?:件|個|枚|通|回|orders?|requests?|quotes?|items?|cases?)?$/i.test(s))out.volume=s;
      if (keys.includes('deadline')&&!out.deadline&&/deadline|days?|weeks?|months?|営業日|月末|期限|至急|asap/i.test(s))out.deadline=s;
      const first=keys.find(k=>!out[k]&&['industry','job','steps','data','system','privacy'].includes(k));
      const canUse=first&&(Object.keys(out).length===0||keys.every(k=>!out[k])&&['job','industry'].includes(first)&&!out.budget&&!out.deadline&&!out.system&&!out.privacy);
      if (canUse)out[first]=s;
      if(keys.length===1&&keys[0]==='steps'&&!out.steps&&!out.budget&&!out.deadline&&!out.privacy&&!out.system)out.steps=s;
      if(keys.length===1&&keys[0]==='system'&&!out.system&&out.data&&!out.budget&&!out.deadline)out.system=s;
    }
    return M.normalize(out);
  }
  function intake(prev={},s='',keys=[],lang='') {
    const raw=String(s??'').slice(0,1200).trim();
    if (!raw) return {};
    if (!foreign(raw,lang)) {
      const base=cn(raw);
      return M.updates(prev,base===raw?raw:base,keys);
    }
    const text=raw.normalize('NFKC').replace(/\r?\n/g,'; ').replace(/[\u0000-\u001f]/g,' ').trim();
    if(unknown.test(text))return {};
    const existing = M.samples?.findIndex(a=>a.text===text);
    if(existing>=0)return M.updates(prev,text,keys);
    for(const code of ['en','ja']) {
      const d=M.langData?.[code];
      const i=d?.samples?.findIndex(a=>a.text.normalize('NFKC')===text);
      if(i>=0&&d.sampleFields?.[i]&&!Object.keys(prev).length)return M.normalize(d.sampleFields[i]);
    }
    const out=parseForeign(text,keys);
    for (const k of ['industry','team','job','volume','steps','data','system']) {
      if (prev[k]&&!keys.includes(k)&&!change.test(text)&&!(k==='system'&&out.system&&(apiRead.test(text)||sysNo.test(text)||exportCue.test(text))))delete out[k];
    }
    if(out.privacy&&M.localOnly.test(prev.privacy||'')&&!M.localOnly.test(out.privacy))out.privacy=prev.privacy+' / '+out.privacy;
    return M.normalize(out);
  }
  function semantic(fields) {
    const input=M.normalize(fields), f={};
    for(const [k,v] of Object.entries(input)) {
      if (claims.test(v)||unknown.test(v))continue;
      const c=cn(v);
      if(k==='budget') {f[k]=asMoney(v);continue;}
      if(k==='deadline') {f[k]=asDays(v);continue;}
      if(!foreign(v,'')&&!strict.test(v)&&!apiRead.test(v)&&!apiYes.test(v)&&!sysNo.test(v)&&!sheetOnly.test(v)) {f[k]=c;continue;}
      if(k==='industry')f[k]=tags(v,industries)[0]||c;
      else if(k==='job'||k==='steps') {
        const labels=tags(v,tasks);
        const zh=c.match(/询价|报价|查价|价目|库存|客服|合同|退换|对账|发票|工单|排班|排期|报销|物料|签收|回单|跟单|质检|核对|录入|排课|预约|汇总|房源|维修|条款|统计|归档/g)||[];
        f[k]=[...new Set([...labels,...zh])].join('、')||c;
      } else if(k==='data') {
        const labels=tags(v,dataTypes);
        if(sheetOnly.test(v)&&!input.system)labels.unshift('仅用表格');
        f[k]=labels.join('、')||c;
      } else if(k==='system') {
        const id=v.match(sysId)?.[0]?.toUpperCase()||'';
        const terms=[];
        if(sheetOnly.test(v))terms.push(/CSV/i.test(v)?'仅用CSV':'仅用Excel');
        if(/(?:no |without )(?:business )?(?:software|system)|(?:システム|ソフト).{0,14}(?:なし|ない|ありません|未導入)|没有业务系统|无系统/i.test(c)) terms.push('没有业务系统');
        if(sysNo.test(c))terms.push('禁止接入接口');
        if(exportCue.test(c))terms.push((/no export|cannot export|export.{0,15}(?:forbidden|disabled)|エクスポート.{0,12}(?:不可|禁止|できま)|不能导出|禁止导出/i.test(c)?'禁止导出':'仅能导出')+id);
        if(!sysNo.test(c)&&(apiRead.test(c)||apiYes.test(c))&&!/write[- ]?only|書き込み専用/i.test(v))terms.push('可接'+id+'只读接口');
        if(/public cloud|online|internet|saas|クラウド|オンライン|インターネット/i.test(v)&&!strict.test(v))terms.push('云端系统');
        if(!terms.length&&id)terms.push(id);
        if (/excel|csv|spreadsheet|エクセル/i.test(v)&&!sheetOnly.test(v))terms.push('表格');
        f[k]=terms.join('、')||c;
      } else if(k==='privacy') {
        const terms=[];
        if(/offline|air[- ]gapped|no internet|no network|local(?:ly)?[ -]only|オフライン|端末内のみ|ローカル(?:処理)?(?:のみ|限定)|断网|离线|仅本地/i.test(v))terms.push('仅本地离线');
        if(strict.test(v)||M.localOnly.test(c))terms.push('内网使用、禁止外传');
        if(/(?:cloud (?:is )?(?:allowed|permitted)|can use (?:the )?cloud|クラウド(?:の)?利用(?:可(?!否)|を許可)|允许上云|可上云)/i.test(c)&&!strict.test(v))terms.push('允许上云');
        if(/anonymi[sz]|redact|de[- ]?identified|匿名化|匿名データ|脱敏/i.test(v))terms.push('脱敏资料');
        f[k]=terms.join('、')||c;
      } else f[k]=v;
    }
    return M.normalize(f);
  }
  Object.assign(M,{intake,semantic});
})();

