'use strict';
(() => {
const M = globalThis.MJ = {};
const fields = {
  industry:['所属行业','五金批发商'], team:['团队规模','12 人'], job:['重复工作','核对询价单中的规格与价格'],
  volume:['业务量','每天 40 份'], steps:['处理流程','销售收单 → 人工查价 → 经理复核'],
  data:['资料与位置','本地 Excel 价目表'], system:['可用系统','只有 Excel，不能接接口'],
  privacy:['数据边界','客户数据不能上云'], budget:['一次性预算','8000 元'], deadline:['期望工期','3 周内']
};
const samples = [
 {name:'铆点工业品商行',title:'工业品经销',icon:'box',tag:'询价与报价',text:'我们是 26 人的工业品经销商，每天约 70 份询价。销售先收单、再逐行核对规格、最后经理确认报价。本地 Excel 价目表，可以接 ERP 只读接口，数据限内网使用。预算 3 万元，希望 4 周内试用。'},
 {name:'知栖房产经纪',title:'房产经纪',icon:'building',tag:'房源与带看',text:'18 人的房产经纪门店，每周更新 90 条房源。经纪人先抄录房源、再人工核实挂牌状态、最后安排带看。共享盘上存 CSV 房源表，仅能从 CRM 导出，客户资料禁止外传。预算 1.6 万元，3 周内试点。'},
 {name:'绘场活动工作室',title:'活动执行',icon:'flag',tag:'物料与排期',text:'我们做活动执行，团队 9 人，每月约 12 场活动。项目经理先汇总物料清单、再分派搭建、最后核验交付。资料是纸质单据和现场照片，没有业务系统，资料不能上云。预算 1 万元，2 周内试用。'}
];
const orderedKeys=Object.keys(fields);
const groups=[['industry','team'],['job','volume'],['steps'],['data'],['system'],['privacy'],['budget'],['deadline']];
const questions = {
  'industry,team':['你们做什么业务，团队大约有多少人？','例如，12 人的五金批发商'],
  industry:['你们主要做哪一行？','例如，汽配经销、跨境电商或物流配送'],
  team:['这支团队大约有多少人？','例如，销售和内勤共 15 人'],
  'job,volume':['哪件事最费人力，平时要处理多少？','例如，每天人工核对 40 份询价单'],
  job:['最想改进哪项重复工作？','例如，查找规格并填报价单'],
  volume:['这项工作平时有多大量？','例如，每天 40 单、每周 80 份'],
  steps:['一件业务从收到到完成，目前怎么处理？','例如，销售接单 → 查询价格 → 经理复核'],
  data:['相关资料以什么格式存放在哪里？','例如，电脑里的 Excel 表或纸质单据'],
  system:['现有系统允许怎样读取数据？','例如，只有 Excel、允许接 ERP 只读接口'],
  privacy:['数据使用有哪些限制？','例如，只能离线处理，禁止外传'],
  budget:['一次性投入的预算上限是多少？','例如，8000 元或 2 万元'],
  deadline:['希望多久能试用第一版？','例如，两周内或 30 天']
};
const presets = {
  team:['5 人','15 人','50 人'], volume:['每天 20 单','每周 50 份','每月 200 条'],
  steps:['收单 → 人工登记 → 主管复核','先收集材料，再手工核对，最后发给负责人'],
  data:['本地 Excel 表格','纸质单据','共享盘 CSV 文件'],system:['只有离线 Excel','可接 ERP 只读接口','无业务系统'],
  privacy:['仅本地处理','只允许内网','允许使用脱敏数据'],budget:['8000 元','2 万元','5 万元'],deadline:['两周内','1 个月','暂无限期']
};
function nextQuestion(f,skipped,count){
  if(count>=10) return null;
  for(const group of groups){
    const keys=group.filter(k=>!f[k]&&!skipped.includes(k));
    if(keys.length){const [q,hint]=questions[keys.join(',')];return {keys,q,hint,choices:presets[keys.join(',')]||[]};}
  }
  return null;
}
function tidy(v,n=80){return String(v??'').normalize('NFKC').replace(/[\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n)}
const unknown=/^(?:不清楚|不确定|不知道|待定|待确认|以后再说|未定|尚未确定|未确认|不详|暂时没有|暂无|跳过|未知|无答案|保密|不方便说|不说|[?？-]+)[。！!]?$/;
const localOnly=/(?:不|勿|未|严禁|禁|拒绝|杜绝|无法|禁止|不能|不许|不可以|不可|不需|不得|不要|别|避免|没法|没|严控|保密|限制).{0,16}(?:云|出[网域站厂司境]|出本地|外|上传|联[网机]|发送|远程|第三方|传输|共享|公有|API)|本地|离线|局域网|内网|私有|断网|隔离|本机|单机|脱网|保密|内用|涉密|敏感|不出|留在|私密|内部|外传|on[- ]prem|offline|no cloud/i;
const noClaim=/(?:[0-9一二两三四五六七八九十百千万%].{0,15}(?:回本|收益|降本|增收|利润|节省|提效|削减|降耗|节约|省下|省钱|翻倍|增长|减员|裁员)|(?:回本|收益|降本|增收|利润|节省|提效|削减|降耗|节约|省下|省钱|保证|翻倍|增长|提升|提高|减少|缩短|减员|裁员|降到|降低).{0,18}[0-9一二两三四五六七八九十百千万%])/;
function safe(v,n=80){
  let s=tidy(v,n);
  if(noClaim.test(s)) return '';
  return s.replace(/[\w.+-]+@[\w.-]+\.\w+|\b1[3-9]\d{9}\b|\d{17}[\dXx]|\b(?:sk-|saig-)[\w-]{10,}\b/g,'[已隐藏]');
}
function normalize(fieldsIn){
  return Object.fromEntries(orderedKeys.map(k=>[k,safe(fieldsIn?.[k],k==='steps'?100:64)]).filter(([,v])=>v&&!unknown.test(v)));
}
const digits='零一二三四五六七八九';
function arabic(v){
  return String(v).normalize('NFKC').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').replace(/[零〇一二两三四五六七八九十百千万]+(?=\s*(?:个|人|名|元|块|万|天|日|周|月|年|单|份|条|次|张|场|批|家|件|位|笔|套|页|封|台|多|余|左右|以内|预算|到|至|$))/g,t=>{
    if(t==='万'||t==='千')return t;
    let value=0,part=0,acc=0;
    for(const ch of t.replaceAll('两','二').replaceAll('〇','零')){
      const d=digits.indexOf(ch); if(d>=0){acc=acc*10+d;continue;}
      if(ch==='万'){value+=(part+acc||1)*1e4;part=0;acc=0;}
      else{part+=(acc||1)*({十:10,百:100,千:1000})[ch];acc=0;}
    }return String(value+part+acc);
  });
}
function money(v){
  const raw=arabic(tidy(v).replace(/\s/g,'')
    .replace(/(\d+)万(\d{1,4})(千)?/g,(_,a,b,unit)=>String(+a*10000+Number(b)*(unit?1000:10**(4-b.length))))
    .replace(/([一二两三四五六七八九])万([一二两三四五六七八九])(?=元|块|$)/g,'$1万$2千'));
  if(/不限|无上限|不设限|未定|未知|暂无|不清楚|无明确|没定|待定|未确定|不确定|还没|没有预算限制|每年|年费|每月|月费|年预算|月预算|每周|\/月|美元|美金|美元|英镑|欧元|港币|日元|USD|EUR|[$€£]/i.test(raw))return null;
  if(/^(?:没(?:有)?预算|无预算|零预算|不投钱|0预算|0元?)$/.test(raw))return 0;
  if(/^(?:预算)?(?:少于|低于|不到)/.test(raw))return null;
  const amounts=[...raw.matchAll(/(\d+(?:\.\d+)?)\s*(万|[wW千kK])?/g)];
  if(!amounts.length||/^\s*-|[负−]\s*\d/.test(raw)||/^\d+(\.\d+)?(?:天|个|家|日|周|月|名|人|单|张|份)/.test(raw))return null;
  const [,num,unit] = amounts.at(-1);
  const n=Number(num)*(/[万wW]/.test(unit)?1e4:/[千kK]/.test(unit)?1000:1);
  return Number.isFinite(n)&&n<=1e10?Math.floor(n):null;
}
function extractBudget(p,target){
  const amount=/(?:\d+(?:\.\d+)?\s*(?:万\s*\d{1,4}千?|[万千wWkK])?|[零一二两三四五六七八九十百千万]+)(?:\s*(?:-|~|到|至)\s*(?:\d+(?:\.\d+)?\s*[万千wWkK]?|[零一二两三四五六七八九十百千万]+))?\s*(?:人民币|元|块钱|块|欧元|美元|美金|港币|英镑|USD|EUR)?(?:以内|左右|以下|上下|封顶|为限)?/;
  const cue=/(?:预算|经费|投入|资金上限|可用资金|费用上限|最高投入|成本控制|最多花|最多出|最多投|愿意花|可花|预算上限|上限|控制在)/;
  const matched=p.match(cue);
  if(/(?:每月|月度?|每年|年度?)预算|预算.{0,6}(?:每月|按月|按年|每年)|[/／](?:月|年)|美元|英镑|美金|欧元|港币|USD|EUR|[$€£]/i.test(p)&&matched)return p;
  if(/(?:没有|无)预算限制|预算.{0,6}(?:还没|没定|未定|不清楚|尚未|待定|未知|没想好|没想过|暂未|不确定|未确定|没确定|待确认|没说|没给|未给|未提供|不明|待核|未批|不方便)/.test(p))return '';
  if(/^(?:没(?:有)?预算|无预算|预算为零|预算不限|预算无上限|不设上限|零预算|没有预算限制|无上限)$/.test(p))return p;
  if(matched){
    const after=p.slice(matched.index+matched[0].length).replace(/^[\s:：]*(?:(?:现在|目前|这次|本次|最新|现已|又|已经|随后|刚刚|临时|最终|暂时|先|变为|变成|降到|追加到|上调到|缩减到|提升至|提高至|预计|大概|控制在|最高|最多|限制|总计|大约|预估|不超过|不超|不高于|不多于|只有|仅有|仅限|大致|上限|设为|调到|改到|改为|改成|提高到|增加到|调为|调整到|调整为|人民币|暂定|是|给|为|在|有|约|共|至|到|￥|¥|[ :：])*)/,'');
    const val=after.match(amount);
    if(val&&val.index===0&&!/^\s*(?:天|日|周|人|个|单|张|份|场|笔|家|月)(?!元)/.test(after.slice(val[0].length)))return val[0].trim();
    const before=p.slice(0,matched.index).replace(/[ 的]+$/,'');
    const first=before.match(amount);
    if(first&&first.index+first[0].length===before.length)return first[0].trim();
  }
  if(target&&/^(?:约|大约|大概|不超过|最多|不超|不到|限|低于|人民币|￥|¥|[ \d零一二两三四五六七八九十百千万])/.test(p)&&!/(?:日均|营业额|售价|单价|订单|预计收益|年收入|报价单|每单|销售额)/.test(p))return p;
  return '';
}
function days(v){
  const s=arabic(tidy(v)).replace(/半个月/,'15天').replace(/半月/,'15天').replace(/半周/,'3天');
  if(/今天|当天/.test(s)) return 1;
  if(/明天/.test(s))return 2;
  if(/后天/.test(s))return 3;
  if(/月底|下月|下个月|下周|本周|工作日|号|月\d+日/.test(s))return null;
  const m=s.match(/(\d+(?:\.\d+)?)\s*个?\s*(天|日|周|星期|月|年)/);
  return m?Math.floor(Number(m[1])*({天:1,日:1,周:7,星期:7,月:30,年:365})[m[2]]):null;
}
const industryPattern=/工业品(?:经销|分销|批发|贸易)?(?:商|公司)?|五金(?:建材|工具)?(?:批发|经销|零售|销售|贸易)?(?:商|门店|店|公司)?|房地产(?:中介|经纪)?|房产(?:中介|经纪|租赁)?(?:公司|门店)?|活动(?:执行|策划|布置|会展|运营)(?:公司|团队|工作室)?|(?:跨境|直播|生鲜)?(?:电商|网店|线上零售)(?:平台|运营|公司|团队)?|快递|仓储物流|物流(?:运输|配送|公司|企业)?|货运(?:公司)?|运输公司|外贸(?:公司|企业)?|(?:教育|职业|英语|艺术|音乐|少儿|成人)?培训(?:机构|学校|中心|班|公司)?|教育(?:机构|公司|行业)?|学校|幼儿园|汽(?:配|车配件|修)(?:批发|经销|厂|店|商|企业)?|物业(?:管理|服务|公司)?|家政(?:服务|公司)?|(?:机械|零件|零部件|精密|电子|食品|服装|家具|模具|包装|设备|机电|塑料|汽车|金属|五金|印刷|纺织|钣金){1,3}(?:制造|加工|生产|工厂|车间|设计|贸易|经销|批发|零售|印刷|厂|店)(?:商|公司|企业|厂)?|生产企业|制造(?:业|工厂|企业)?|工厂|零售(?:商店|商|店|企业)?|超市|便利店|门店|餐饮(?:连锁|企业|店)?|餐厅|餐馆|饭店|咖啡(?:馆|店)|烘焙(?:店|坊)?|酒店|民宿|(?:口腔|宠物|眼科|中医|儿科)?(?:诊所|门诊|医院)|牙科|医疗(?:机构|服务)?|财税(?:公司|服务)?|会计(?:事务所|公司)|代理记账|律师事务所|律所|软件(?:开发|公司|服务|行业|企业|团队)|互联网(?:企业|公司)?|广告(?:公司|设计)?|设计(?:工作室|公司)|摄影(?:棚|工作室)|印刷(?:厂|公司)?|旅游(?:社|公司|行业)?|旅行社|建筑(?:施工|装饰|设计|公司)?|装修(?:公司)?|(?:机电|电器|家电|设备|设备售后|汽车)?维修(?:服务|公司|店|站|团队)?|咨询(?:服务|公司)?|农产品(?:批发|经销|销售)?|家具(?:店|厂)?|养殖(?:场|业)?|食品(?:店|公司)?|批发(?:商|企业)?|经销(?:商|企业)?|贸易(?:公司|企业)?/i;
const teamPattern=/((?:\d+(?:\s*[-~至到]\s*\d+)?|[零〇一二三四五六七八九十百千万两]+)\s*(?:多|余|来)?\s*(?:人(?!日|天|次|民币|工)|名(?:员工|同事|销售|客服|职工|工人|老师|经纪人|店员|司机|业务员)|位(?:员工|同事|销售|客服|职工|工人|老师|经纪人|店员|司机|业务员)|个(?:员工|人|同事|销售|客服|职工|工人|老师|经纪人|店员|司机|业务员)))/;
const freqPattern=/(?:每天|每日|日均|每周|每星期|每月|每季|每年|每班|一天|一周|一个月|每个工作日|每个星期|每个月|月均|周均|年均|日处理|日接|日发|日收|日单|月处理|月订单|日订单|日出单|周订单|月均订单|日均订单|日咨询|月开票|日开票|每小时|每晚|每早|一天要).{0,16}?(?:\d+(?:\.\d+)?(?:[-~到至]\d+)?|[一二两三四五六七八九十百千万]+)\s*(?:多|余|来|万|千|百)?\s*(?:封|份|张|项|个|条|次|单|件|笔|批|位|场|节|课|例|票|行|页|套|人次|箱|户|小时|家|台|组|车|吨|人)|(?:\d+(?:万|千)?\s*(?:封|份|张|项|个|条|次|单|件|笔|批|位|场|节|课|例|票|行|页|套|人次|箱|户|小时|家|台|组|车|吨|人))\s*(?:\/|每)\s*(?:天|日|月|星期|周|年)/;
const dataPattern=/Excel|xlsx?|CSV|表格|电子表|文档|表单|文稿|TXT|Word|PDF|图片|图像|纸[质张单]|纸制|单据|照片|扫描|手写|纸本|纸档|邮件|邮箱|共享盘|网盘|数据库|本地文件|服务器|台账|价目表|价格表|文本|聊天记录|凭证|微信[里上群]|文件夹|档案|录音|语音/i;
const systemPattern=/ERP|CRM|WMS|MES|OA\b|SaaS|POS|SAP|API|金蝶|用友|进销存|钉钉|飞书|企微|企业微信|工单系统|软件|接口|系统|无平台|无工具|仅用表格|仅用纸|不上线|不对接|手工台账|小程序|订单平台|公众号|管理平台/i;
const taskPattern=/询价|报价|比价|查价|发票|核对|对账|复核|核验|对单|盘点|排班|汇总|整理|录入|登记|审核|审批|客服|咨询|回复|答疑|售后|派工|合同|工单|跟进|回访|质检|库存|补货|接单|下单|报表|统计|填表|排期|排课|预约|预订|分拣|打包|审单|出库|归档|开票|催款|催单|催收|跟单|收单|匹配|文案|分配|带看|房源|物料|查找|检索|查资料|退换|退货|理赔|收货|开单|算量|手工|重复|通知|派单|转录|更新|维护|处理|签收|清点|回单|报销|考勤|清洗|校验|核算|核实|筛选|回填|校对|制作|导入|抄写|抄录|抄单|确认|分析|翻译|总结|邮件|派车|转单|巡检|报修|采购|收集|分类|标注|招生|面试|简历|订单|备货|出单|报关|单证|质保|送货|发货|售前|抽取|提取|排产|检查|汇报|验收/;
const flowPattern=/→|->|=>|先.{1,38}(?:再|然后|后|接着|最后)|然后|接着|流程|步骤|接下来|其次|^先|^再|^最后|再由|最后由|目前(?:是|由)|人工.{1,30}(?:转|交|给|发|填)|手工.{1,30}(?:转|交|给|发|填)|[、].{1,16}(?:后|再|最后)/;
const privacyPattern=/隐私|脱敏|允许.{0,5}云|可以.{0,5}云|可上云|数据边界|无特殊限制|无隐私限制|禁.{0,6}网|不[能得许]?外|内网|只在本地|私有化|涉密|保密|离线|本地部署|本地处理|本地运行|不能联网|不出|不(?:能|得|可|允许|准|应|会|可以)?出(?:公司|网|域|厂|境|去|门|内网|本地|办公室|企业)|不上|不允许|不传|禁止|外传|本机|断网|不得|不能上云|不要上云|不能发|限制.{0,4}云|拒绝.{0,4}云|仅本地|不接云|无外网|本地化|不联网|不连网|云端|不出域|仅限内部|局域网|no cloud|offline/i;
function parse(text,target=[]){
  const s=tidy(String(text||'').replace(/[\r\n]+/g,'，'),1200).replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
  const parts=s.split(/[,。;!！?？\n]+/).map(t=>t.trim()).filter(Boolean), out={};
  if(unknown.test(s))return {};
  const flow=[], jobs=[], data=[], sys=[], privacy=[];
  for(const p of parts){
    if(noClaim.test(p)){if(/^预算(?:本次|目前|现在|这次|最终|暂时)?(?:提高|提升|降低|降到|减少)/.test(p)){const x=extractBudget(p,false);if(x)out.budget=x;}continue;}
    const fr=p.match(freqPattern)?.[0];if(fr)out.volume=fr;
    const stripped=p.replace(fr||'\u0000','').replace(/每[天日周月年]\D{0,5}\d+(?:人次|人)/g,'');
    const team=stripped.match(teamPattern)?.[0];
    if(team)out.team=team;
    const industry=p.match(industryPattern)?.[0];
    if(industry&&!out.industry&&!/工作流程|操作流程|导入|导出|处理库存|未安装|没用软件|不用软件/.test(p))out.industry=industry;
    const amt=extractBudget(p,target.includes('budget'));
    if(amt)out.budget=amt;
    const dt=p.replace(fr||"","").match(/(?:[下本]周|本月|月底|下个月|明天|后天|今天|(?:\d+|[零一二两三四五六七八九十百半]+)\s*个?\s*(?:工作日|天|周|星期|月(?!份)|日)(?:内|之内|以内|左右|前|后)?)(?![均份单人])/);
    if(dt&&!/每[天月日周]|一天要|一周要/.test(p.replace(fr||'','')))out.deadline=dt[0];
    if(/不限期|暂无期限|没有期限|无期限|不着急|不急/.test(p))out.deadline=p;
    const dat=dataPattern.test(p), sy=systemPattern.test(p), priv=privacyPattern.test(p)||/不能.{0,8}(?:云|上传|发出|出域)|仅.{0,4}内|不.{0,8}云/.test(p);
    if(dat)data.push(p);
    if(sy||(/仅|只有|只能|只[用有允]|仅能|全靠|全是|仅有/.test(p)&&dat))sys.push(p);
    if(priv)privacy.push(p);
    if((flowPattern.test(p)&&!/^(?:先跳过|先不|最后期限)/.test(p))||((/先|由|人工|手动|主管|经理|员工/.test(p))&&taskPattern.test(p)))flow.push(p);
    if(taskPattern.test(p)&&(!sy||!/(?:无|没有|不接).{0,5}系统/.test(p))&&!/^(?:只有|仅有|只有本地|资料是|数据在|资料在)/.test(p))jobs.push(p);
  }
  if(!out.industry){
    const free=parts[0]?.match(/(?:行业是|主营|我们做|我们是|经营|一家|属于|从事)(?:一家)?(?:\d+\s*人(?:的)?)?([\u4e00-\u9fa5A-Za-z]{2,16})(?:[，。]|$)/);
    if(free&&!/预算|工作|团队|正在|需要|希望|想要|经常/.test(free[1]))out.industry=free[1];
  }
  if(jobs.length)out.job=(jobs.find(j=>/最|想|希望|主要|反复|经常|重复|每天|日均|每周|每月|痛点|耗时/.test(j))||jobs[0]).replace(/^(?:我们|目前|现在)?(?:最想|想要|希望|主要想|主要是|主要做|需要)?(?:解决|改善|优化)?/,'').trim();
  if(flow.length)out.steps=flow.join('，');
  if(data.length)out.data=data.join('，');
  if(sys.length)out.system=sys.join('，');
  if(privacy.length)out.privacy=privacy.join('，');
  const keyLeft=target.filter(k=>!out[k]);
  if(target.length&&keyLeft.length&&(!Object.keys(out).length||target.some(k=>out[k])||target.some(k=>/^(job|steps|system|privacy|data)$/.test(k)))){
    const k=keyLeft[0];
    if((target.length===1||!target.some(k=>out[k]))&&s.length>0&&!/^(?:都|全部)?(?:跳过|不知道|不确定|没想好|不清楚|暂时不清楚|无所谓|以后再说|待定|未知)/.test(s)){
      const valid={deadline:/天|日|周|月|年|星期|月底|期限|工期|尽快|不急|不限/,team:/^(?:约|大约)?\s*\d+\s*$|人|员工|同事|位|名/,volume:/每|日均|周均|月均|年均|单|节|笔|份|条|场|件|页|张|个|次|台|批|户|票/};
      if(k!=='budget'&&(valid[k]?valid[k].test(s):!Object.keys(out).length||k==='steps'&&flowPattern.test(s)))out[k]=s;
    }
  }
  return normalize(out);
}
function updates(prev,s,keys=[]){
  const found=parse(s,keys);
  const explicit=/换成|改成|改为|其实|现在变成|更正|修改|重新|改到|替换|改做|目前只|不再|调整|取消|只能|只允许|只有/.test(s);
  for(const k of ['industry','team','job','volume','steps','data','system']){
    if(prev[k]&&!keys.includes(k)&&!explicit)delete found[k];
  }
  if(found.privacy&&M.localOnly.test(prev.privacy||'')&&!M.localOnly.test(found.privacy)){
    found.privacy=prev.privacy+'，'+found.privacy;
  }
  return normalize(found);
}
Object.assign(M,{updates,fields,samples,orderedKeys,groups,questions,presets,nextQuestion,tidy,safe,unknown,localOnly,normalize,arabic,money,days,parse});
})();
