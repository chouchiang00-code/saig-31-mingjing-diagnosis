'use strict';
// Local service. No dependencies beyond Node.js and a locally installed Chromium browser.
const http=require('node:http');
const fs=require('node:fs');
const fsp=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process');
for(const n of ['interview', 'catalog', 'diagnose', 'estimate', 'report', 'chinese', 'words', 'language-en', 'language-ja', 'present', 'questions', 'price-basis', 'localized-report', 'intake'])require('./web/'+n);
const M=globalThis.MJ;
// Store the published solution catalog only. Never store interviews or generated reports.
function solutionCatalog(){
  const {DatabaseSync}=require('node:sqlite');
  const db=new DatabaseSync(path.join(__dirname,'solutions31.sqlite3'));
  try{
    db.exec(`PRAGMA busy_timeout=5000; BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS solutions(
        id TEXT PRIMARY KEY, name TEXT NOT NULL, cue TEXT NOT NULL, flags TEXT NOT NULL,
        details TEXT NOT NULL CHECK(json_valid(details))) STRICT;`);
    const add=db.prepare('INSERT INTO solutions VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING');
    for(const [id,{name,cue,...rest}] of Object.entries(M.catalog))
      add.run(id,name,cue.source,cue.flags,JSON.stringify(rest));
    const rows=db.prepare('SELECT * FROM solutions ORDER BY rowid').all();
    db.exec('COMMIT');
    M.catalog=Object.fromEntries(rows.map(r=>[r.id,{name:r.name,cue:new RegExp(r.cue,r.flags),...JSON.parse(r.details)}]));
    // Send the same rules to the local web app and PDF engine in the same order.
    const profiles=M.profile.map(([id,re,...data])=>[id,re.source,re.flags,...data]);
    return 'globalThis.MJ.profile='+JSON.stringify(profiles)+'.map(([id,s,f,...v])=>[id,new RegExp(s,f),...v]);\n'+
      'globalThis.MJ.catalog=Object.fromEntries('+JSON.stringify(rows)+
      '.map(r=>[r.id,{name:r.name,cue:new RegExp(r.cue,r.flags),...JSON.parse(r.details)}]));';
  }finally{db.close()}
}
const catalogScript=solutionCatalog();
function browser(){
  const candidates=[process.env.MJ_BROWSER];
  if(process.platform==='win32'){
    for(const root of [process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]){
      if(!root)continue;
      for(const exe of ['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe','Chromium/Application/chrome.exe'])candidates.push(path.join(root,exe));
    }
  }else candidates.push('/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  return candidates.find(p=>p&&fs.existsSync(p)&&fs.statSync(p).isFile());
}
async function printPdf(payload,exe=browser()){
  if(!exe)throw Error('missing');
  const doc=M.html(M.report(payload),M.locale(payload.lang));
  const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'mj31-'));
  const file=path.join(dir,'report.html'),pdf=path.join(dir,'report.pdf');
  try{
    await fsp.writeFile(file,doc,'utf8');
    await new Promise((resolve,reject)=>{
      const child=spawn(exe,['--headless=new','--disable-sync','--disable-extensions','--disable-component-update','--disable-background-networking','--disable-domain-reliability','--no-first-run','--no-default-browser-check','--disable-gpu','--host-resolver-rules=MAP * ~NOTFOUND','--no-pdf-header-footer','--user-data-dir='+path.join(dir,'profile'),'--print-to-pdf='+pdf,pathToFileURL(file).href],{windowsHide:true,stdio:'ignore'});
      const t=setTimeout(()=>{child.kill();reject(Error('timeout'));},18000);
      child.on('error',e=>{clearTimeout(t);reject(e)});
      child.on('exit',code=>{clearTimeout(t);code===0?resolve():reject(Error('browser'))});
    });
    const bytes=await fsp.readFile(pdf);
    if(bytes.slice(0,5).toString()!=='%PDF-'||bytes.length<2000)throw Error('invalid pdf');
    return bytes;
  }finally{
    await fsp.rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:180}).catch(()=>{});
  }
}
function modelConfig(env=process.env){
  const {SAIG_BASE_URL:base,SAIG_API_KEY:key,SAIG_MODEL:model}=env;
  if(!base||!model||!key)return null;
  try{
    const u=new URL(base);
    if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))return null;
    if(u.username||u.password||u.search||u.hash)return null;
    if(!/\/chat\/completions\/?$/.test(u.pathname))u.pathname=u.pathname.replace(/\/$/,'')+'/chat/completions';
    return {url:u.toString(),key,model,timeout:Math.max(100,Math.min(15000,+env.SAIG_TIMEOUT_MS||5500))};
  }catch{return null;}
}
async function assist(body,config=modelConfig(),request=fetch){
  const fallback=reason=>({pick:'',reason});
  if(body?.lang && body.lang!=='zh-CN')return fallback('多语会话仅使用本机规则');
  if(!config)return fallback('模型未配置，使用规则诊断');
  const f=M.normalize(body.f);
  if(body.consent!==true||!f.privacy||!/(?:允许|同意|可|可以).{0,4}(?:上云|云端|云服务)/.test(f.privacy)||M.localOnly.test(JSON.stringify(body.f)))return fallback('未授权或存在本地限制，使用规则诊断');
  const d=M.diagnose(f);
  // No names, excerpts, original messages, files or raw interview fields are sent.
  const choices=d.picks.map(p=>[p.id,p.name,p.reason.startsWith('直接')?'直接相关':'候选']);
  try{
    const response=await request(config.url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(config.timeout),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+config.key},
      body:JSON.stringify({model:config.model,temperature:0,max_tokens:40,messages:[
      {role:'system',content:'根据行业类别、接入方式、资源约束和候选方案，选择一个最适合先试点的候选。仅返回候选的英文编号，不加其他文字。'},
      {role:'user',content:JSON.stringify({industry:d.label,mode:d.route.title,limitedBudget:d.budget==null?'未知':d.budget<10000,tightTime:d.limit==null?'未知':d.limit<=14,choices})}
    ]})});
    if(!response.ok)throw Error('unavailable');
    const result=await response.json();
    const answer=String(result?.choices?.[0]?.message?.content||'').trim();
    if(choices.some(c=>c[0]===answer))return {pick:answer,reason:'模型已参与候选排序，金额由规则计算'};
    return fallback('模型未返回有效候选，使用规则诊断');
  }catch(e){return fallback(/Timeout|Abort/i.test(e.name)?'模型响应超时，使用规则诊断':'模型暂时不可用，使用规则诊断');}
}
const files=['index.html','style.css','app.js','interview.js','catalog.js','diagnose.js','estimate.js','report.js','icons.js','brand.svg','price-basis.css','languages.css','chinese.js','words.js','language-en.js','language-ja.js','present.js','questions.js','price-basis.js','localized-report.js','intake.js'];
function createServer(){
  const exe=browser();
  let printing=0;
  return http.createServer(async(req,res)=>{
    const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
    function send(code,body,type='application/json; charset=utf-8',extra={}){res.writeHead(code,{...headers,'Content-Type':type,...extra});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body));}
    const host=req.headers.host||'',port=req.socket.localPort;
    if(!['127.0.0.1:'+port,'localhost:'+port].includes(host)||req.headers.origin&&req.headers.origin!=='http://'+host)return send(403,{error:'限本机同源访问'});
    try{
      const pathname=new URL(req.url,'http://'+host).pathname;
      if(req.method==='GET'){
        if(pathname==='/api/status')return send(200,{pdf:Boolean(exe),model:Boolean(modelConfig())});
        const file=pathname==='/'?'index.html':pathname.slice(1);
        if(file==='catalog.js')return send(200,catalogScript,'text/javascript; charset=utf-8');
        if(!files.includes(file))return send(404,{error:'未找到文件'});
        const type=({html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml'})[file.split('.').pop()];
        return send(200,await fsp.readFile(path.join(__dirname,'web',file)),type+'; charset=utf-8');
      }
      if(req.method!=='POST'||!['/api/pdf','/api/assist'].includes(pathname)||!/^application\/json\b/i.test(req.headers['content-type']||''))return send(405,{error:'请求类型不支持'});
      const chunks=[];let size=0;
      for await(const chunk of req){size+=chunk.length;if(size>65536)return send(413,{error:'提交内容过长'});chunks.push(chunk);}
      const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(!data||!data.f||typeof data.f!=='object')return send(400,{error:'请先确认企业信息'});
      if(pathname==='/api/assist')return send(200,await assist(data));
      if(!exe)return send(503,{error:'未检测到可用浏览器，可下载网页版打印为 PDF'});
      if(printing>=2)return send(429,{error:'本机有其他报告正在排版，请稍后重试'});
      try{printing++;return send(200,await printPdf(data,exe),'application/pdf',{'Content-Disposition':'attachment; filename="diagnosis.pdf"'});}
      catch{return send(500,{error:'PDF 排版失败，请重试或下载网页版打印'});}
      finally{printing--;}
    }catch{return send(400,{error:'请检查填写内容后重试'});}
  });
}
if(require.main===module){
  const server=createServer();
  const requested=Number(process.env.PORT||8131);
  let port=Number.isInteger(requested)&&requested>=0&&requested<65536?requested:8131;
  server.on('error',err=>{
    if(['EADDRINUSE','EACCES'].includes(err.code)&&port>0&&port<48900){port+=100;server.listen(port,'127.0.0.1');}
    else{console.error('无法启动本机服务。可直接打开 web/index.html。');process.exitCode=1;}
  });
  server.on('listening',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/';
    console.log('明径 · 企业 AI 转型诊断  '+url+'\n按 Ctrl+C 停止本地服务。');
    if(process.argv.includes('--open')&&process.platform==='win32')spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,detached:true,stdio:'ignore'}).unref();
  });
  server.listen(port,'127.0.0.1');
}
module.exports={createServer,printPdf,browser,assist,modelConfig};
