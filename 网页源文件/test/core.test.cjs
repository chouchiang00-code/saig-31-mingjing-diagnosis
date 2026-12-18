'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createServer,assist,modelConfig}=require('../server');
const M=globalThis.MJ;
const offline='12 人五金批发商，只有本地 Excel 价目表，预算 8000 元，客户数据不能上云';
test('三家模拟企业，三个独立流程与首项',()=>{
 const results=M.samples.map(s=>M.report({f:M.parse(s.text)}));
 assert.deepEqual(results.map(r=>r.route.mode),['api','export','paper']);
 assert.deepEqual(results.map(r=>r.plans[0].id),['quote','listing','material']);
 assert.deepEqual(results.map(r=>r.plans[0].total),[[8680,14180],[4660,7960],[5800,9100]]);
 for(const r of results){assert.equal(r.missing.length,0);assert.equal(new Set(r.plans.map(p=>p.id)).size,3);assert.equal(M.html(r).match(/<section class="page/g).length,6);assert.match(M.html(r),/pb-pbasis/);}
});
test('本地 8000 元从价目版本起步，ERP 换数重排且不强推三项',()=>{
 const f=M.parse(offline),r=M.report({f});assert.equal(r.route.mode,'sheet');assert.ok(r.route.offline);
 assert.equal(r.budget,8000);assert.deepEqual(r.plans[0].total,[4600,6800]);assert.ok(r.all[0]>r.budget);
 assert.doesNotMatch(M.html(r),/ERP|回本|节省比例/);
 const v=M.report({f:{...f,data:'内网表格',system:'可接 ERP 只读接口',budget:'3 万元'}});
 assert.equal(v.route.mode,'api');assert.notEqual(r.plans[0].id,v.plans[0].id);
 assert.notDeepEqual(v.plans[0].calendar,r.plans[0].calendar);
 assert.equal(M.constraints({system:'ERP 只能导出，没有 API'}).mode,'export');
 assert.equal(M.constraints({system:'旧系统没有接口'}).conflicts.length,0);
});
test('预算、金额和日期解析不把单据价格当预算',()=>{
 for(const [q,expected] of [['预算不超过五千',5000],['预算 1 万 5',15000],['日营业额 5000 元，预算未定',null],['订单金额 400 元，预算还没定',null],['预算两万元',20000],['预算 1.5 万元',15000],['预算 8,000 元',8000],['预算0元',0]])assert.equal(M.money(M.parse(q).budget),expected,q);
 assert.equal(M.days('两周'),14);assert.equal(M.days('一个月'),30);assert.equal(M.days('月底'),null);
 assert.equal(M.parse('1.5 万',['deadline']).deadline,undefined);
});
test('访谈从开场计数，全跳过与逐项填入均不超 10 问',()=>{
 for(const skip of [true,false]){
   const fields={},ignored=[];let count=1;
   while(count<15){const q=M.nextQuestion(fields,ignored,count);if(!q)break;count++;if(skip)ignored.push(...q.keys);else fields[q.keys[0]]='已填';}
   assert.ok(count<=10);
 }
 assert.equal(M.nextQuestion({},[],10),null);
 const changed=M.updates({job:'询价'},'销售先登记，再比对型号，最后由经理审批',['steps']);
 assert.ok(changed.steps.includes('比对型号'));assert.equal(changed.job,undefined);
});
test('透明估价，缺少预算与极低预算分支',()=>{
 const d=M.diagnose(M.parse(offline)),spec=M.defaults(d);
 spec.rate=1300;const r=M.estimate(d,spec);
 assert.deepEqual(r.plans[0].total,[5400,8000]);
 assert.equal(M.report({f:{}}).budget,null);
 assert.match(M.report({f:{...d.f,budget:'100 元'}}).action,/最低还差|暂缓/);
 for(const p of r.plans){
   for(const k of [0,1])assert.equal(p.total[k],(p.cfg.input[k]+p.cfg.logic[k]+p.cfg.check[k])*1300+p.cfg.fee);
 }
 spec.items.price.input=[7,3];assert.throws(()=>M.estimate(d,spec));spec.rate=-1;assert.throws(()=>M.estimate(d,spec));
});
test('隐私拦截、模型成功及超时降级，全部使用内存模拟',async()=>{
 let calls=0;
 const config=modelConfig({SAIG_BASE_URL:'http://127.0.0.1:12469/v1',SAIG_MODEL:'mock',SAIG_API_KEY:'test-only',SAIG_TIMEOUT_MS:'100'});
 const f={industry:'工业品经销',privacy:'允许上云',job:'报价'};
 const fake=async(url,opt)=>{calls++;assert.ok(!opt.body.includes('隐私原文样本'));return {ok:true,json:async()=>({choices:[{message:{content:'quote'}}]})}};
 assert.equal((await assist({f:M.parse(offline),consent:true},config,fake)).pick,'');
 assert.equal((await assist({f,consent:false},config,fake)).pick,'');assert.equal(calls,0);
 assert.equal((await assist({f:{...f,data:'隐私原文样本'},consent:true},config,fake)).pick,'quote');assert.equal(calls,1);
 const wait=async(_,o)=>new Promise((resolve,reject)=>{const t=setTimeout(resolve,1000);o.signal.addEventListener('abort',()=>{clearTimeout(t);reject(o.signal.reason);});});
 assert.match((await assist({f,consent:true},config,wait)).reason,/超时/);
 assert.equal((await assist({f,consent:true},null,fake)).pick,'');
});
test('本地端口、异常请求及动态内容转义',async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{const base='http://127.0.0.1:'+server.address().port;
 assert.equal((await fetch(base+'/')).status,200);
 assert.equal((await fetch(base+'/.env.example')).status,404);
 assert.equal((await fetch(base+'/api/status',{headers:{Origin:'http://invalid.local'}})).status,403);
 assert.equal((await fetch(base+'/api/pdf',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,400);
 const html=M.html(M.report({f:{industry:'<script>测试</script>',job:'保证收益300%'}}));
 assert.doesNotMatch(html,/<script>|保证收益/);assert.match(html,/&lt;script&gt;/);
 }finally{server.close();}
});
