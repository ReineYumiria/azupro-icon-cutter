const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),{spawn}=require('node:child_process');
(async()=>{
 const rootArg=process.argv.indexOf('--root'),root=rootArg<0?path.resolve(__dirname,'..'):path.resolve(process.argv[rootArg+1]),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'azupro-cdp-')),baseline=process.argv.includes('--baseline');
 const browserName=process.argv.includes('--edge')?'edge':'chrome';
 const browser=(browserName==='edge'?['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']:['C:/Program Files/Google/Chrome/Application/chrome.exe']).find(fs.existsSync);
 if(!browser)throw Error(browserName+' not found');
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(url.pathname==='/azupro-icon-cutter/index.html'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,baseline?'Azupro_Icon_Cutter_v0.3.2.html':'docs/index.html')))}else if(url.pathname==='/azupro-icon-cutter/guide.html'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(path.join(root,'docs/guide.html')))}else if(url.pathname==='/azupro-icon-cutter/favicon.svg'){res.setHeader('Content-Type','image/svg+xml');res.end(fs.readFileSync(path.join(root,'docs/favicon.svg')))}else{res.statusCode=404;res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const child=spawn(browser,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+tmp,'about:blank'],{stdio:'ignore'});
 let ws;const timer=setTimeout(()=>{console.error('Browser test timeout');child.kill();server.close();process.exit(1)},45000);
 try{
  let port;for(let i=0;i<100;i++){try{port=fs.readFileSync(path.join(tmp,'DevToolsActivePort'),'utf8').split('\n')[0];break}catch{}await new Promise(r=>setTimeout(r,100))}if(!port)throw Error('Chrome did not start');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json')).json();ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));let id=0;const pending=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id)}});const cdp=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,m=>m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result));ws.send(JSON.stringify({id:n,method,params}))});
  await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  const requests=[],errors=[];const productionArg=process.argv.indexOf('--url'),productionURL=productionArg<0?null:process.argv[productionArg+1];await cdp('Network.enable');await cdp('Runtime.enable');ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Network.requestWillBeSent')requests.push({url:m.params.request.url,method:m.params.request.method});if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push('console.error')});
  const url=productionURL||(process.argv.includes('--file')?require('node:url').pathToFileURL(path.join(root,'docs/index.html')).href:'http://127.0.0.1:'+server.address().port+'/azupro-icon-cutter/index.html');await cdp('Page.navigate',{url});
  for(let i=0;i<100;i++){const state=await cdp('Runtime.evaluate',{expression:"document.readyState==='complete' && typeof reference!=='undefined' && !!reference",returnByValue:true});if(state.result.value)break;await new Promise(r=>setTimeout(r,50))}
  const script=fs.readFileSync(path.join(root,baseline?'tests/baseline-tests.js':'tests/browser-tests.js'),'utf8');await cdp('Runtime.evaluate',{expression:script});
  let data;for(let i=0;i<200;i++){const r=await cdp('Runtime.evaluate',{expression:"document.getElementById('test-results')?.textContent",returnByValue:true});if(r.result.value){data=JSON.parse(r.result.value);break}await new Promise(r=>setTimeout(r,50))}if(!data)throw Error('No completed results');
  const faviconTest=async()=>{const r=await cdp('Runtime.evaluate',{expression:`(async()=>{const link=document.querySelector('link[rel="icon"]');if(!link||link.getAttribute('href')!=='./favicon.svg')return false;const image=new Image();return await new Promise(resolve=>{image.onload=()=>resolve(image.naturalWidth>0);image.onerror=()=>resolve(false);image.src=link.href})})()`,awaitPromise:true,returnByValue:true});return r.result.value===true};
  data.results.push({name:'main favicon loads in current URL mode',pass:await faviconTest()});
  const allowedOrigin=new URL(url).origin;
  data.results.push({name:'expected-origin loading / no image upload / no console exceptions',pass:requests.every(r=>r.url.startsWith('data:')||r.url.startsWith('blob:')||(r.method==='GET'&&((productionURL&&new URL(r.url).origin===allowedOrigin)||(!productionURL&&r.url.startsWith('http://127.0.0.1:'))||(process.argv.includes('--file')&&r.url.startsWith(require('node:url').pathToFileURL(path.join(root,'docs')).href+'/')))))&&errors.length===0});
  if(productionURL){const version=await cdp('Runtime.evaluate',{expression:"document.querySelector('header').textContent.includes('v1.1.0')&&!document.querySelector('header').textContent.includes('-rc.')",returnByValue:true});data.results.push({name:'production v1.1.0',pass:version.result.value===true})}

  if(!baseline){
   await cdp('Runtime.evaluate',{expression:"$('none').onclick();window.__clickKeys=items.map(a=>a.key);window.__clickIdentity=items.map(a=>({a,name:a.name,qc:a.qcState}));"});
   let clickOK=true,scrollOK=true;
   for(const index of [37,2,6,37,6]){
    const target=await cdp('Runtime.evaluate',{expression:`(()=>{const a=items[${index}];a.chk.scrollIntoView({block:'center'});const r=a.chk.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,scroll:scrollY,before:a.selected}})()`,returnByValue:true});
    const t=target.result.value;
    await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:t.x,y:t.y,button:'left',clickCount:1});
    await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:t.x,y:t.y,button:'left',clickCount:1});
    const after=await cdp('Runtime.evaluate',{expression:`({selected:items[${index}].selected,count:items.filter(a=>a.selected).length,scroll:scrollY})`,returnByValue:true});
    clickOK&&=after.result.value.selected!==t.before;scrollOK&&=Math.abs(after.result.value.scroll-t.scroll)<=1;
   }
   const stable=await cdp('Runtime.evaluate',{expression:"items.filter(a=>a.selected).map(a=>a.key).join(',')===__clickKeys[2]&&__clickIdentity.every((b,i)=>items[i]===b.a&&b.name===b.a.name&&b.qc===b.a.qcState)",returnByValue:true});
   data.results.push({name:'trusted repeated checkbox clicks affect only intended icons',pass:clickOK&&stable.result.value===true});
   data.results.push({name:'trusted checkbox reorder retains scroll position',pass:scrollOK});
   await cdp('Runtime.evaluate',{expression:'setSettings(defaults);render()'});
   await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
   const shot=await cdp('Page.captureScreenshot',{format:'png'});fs.mkdirSync(path.join(root,'test-results'),{recursive:true});fs.writeFileSync(path.join(root,'test-results/preview-'+browserName+'.png'),Buffer.from(shot.data,'base64'));
   await cdp('Page.navigate',{url:new URL('guide.html',url).href});
   let ok=false;for(let i=0;i<100;i++){const r=await cdp('Runtime.evaluate',{expression:"document.title.includes('操作説明')&&document.querySelector('a')?.getAttribute('href')==='./index.html'",returnByValue:true});if(r.result.value){ok=true;break}await new Promise(r=>setTimeout(r,30))}
   data.results.push({name:'guide and return link in subdirectory',pass:ok});
   data.results.push({name:'guide favicon loads in current URL mode',pass:await faviconTest()});
   await cdp('Runtime.evaluate',{expression:`document.body.innerHTML='<h1>AzIC favicon A</h1><p>16 px / 32 px / 128 px</p>'+[16,32,128].map(size=>'<img alt="crop frame" src="./favicon.svg" width="'+size+'" height="'+size+'" style="margin:24px;vertical-align:middle">').join('')`});
   await new Promise(r=>setTimeout(r,100));
   const iconShot=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'test-results/favicon-preview-'+browserName+'.png'),Buffer.from(iconShot.data,'base64'));

  }
  process.stdout.write(JSON.stringify(data));
 }finally{clearTimeout(timer);ws?.close();child.kill();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
