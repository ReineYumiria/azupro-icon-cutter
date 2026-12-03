const results=[];
const test=(name,fn)=>{try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:e.message})}};
const assert=(x,msg='assertion failed')=>{if(!x)throw Error(msg)};
(async()=>{
await new Promise(r=>setTimeout(r,100));
test('reference geometry',()=>assert(reference.thickness===3&&reference.gap===0&&!reference.reason));
test('optional reference / synthetic default',()=>assert(referenceName==='標準基準（線幅3px・下端余白0px）'&&reference.width===111&&reference.height===101&&$('refPreview').naturalWidth===111));
test('reference UI names',()=>assert($('refChoose').textContent==='リファレンス画像を読み込む'&&document.body.textContent.includes('4. リファレンス比較')&&document.body.textContent.includes('読み込みは任意')));
const standardReference={...reference};
const geometric=document.createElement('canvas');geometric.width=111;geometric.height=101;const gx=geometric.getContext('2d');gx.fillStyle='#e7e7ea';gx.fillRect(0,0,111,101);gx.fillStyle='#9db2bd';gx.fillRect(0,98,111,3);
const geometricMeasurement=stripe(geometric);
test('standard geometry unchanged',()=>assert(standardReference.thickness===geometricMeasurement.thickness&&standardReference.gap===geometricMeasurement.gap));
const customBlob=await new Promise(r=>geometric.toBlob(r)),customFile=new File([customBlob],'synthetic custom',{type:'image/png'});
$('refFile').onchange({target:{files:[customFile]}});await new Promise(r=>setTimeout(r,80));
test('custom reference change retained',()=>assert(referenceName==='synthetic custom'&&reference.thickness===3));
$('refReset').onclick();await new Promise(r=>setTimeout(r,80));
test('reset restores standard reference',()=>assert(referenceName==='標準基準（線幅3px・下端余白0px）'&&reference.thickness===standardReference.thickness&&reference.gap===standardReference.gap));
test('default tolerance',()=>assert($('qcTolerance').value==='1'));
test('crop defaults unchanged',()=>assert(defaults.w===111&&defaults.h===101));
const fixture=document.createElement('canvas');fixture.width=2048;fixture.height=1152;const ctx=fixture.getContext('2d');ctx.fillStyle='#e7e7ea';ctx.fillRect(0,0,2048,1152);ctx.fillStyle='#9db2bd';for(let r=0;r<5;r++)ctx.fillRect(0,256+r*142+98,2048,3);
const fixtureBlob=await new Promise(r=>fixture.toBlob(r));load(new File([fixtureBlob],'synthetic.png',{type:'image/png'}));await new Promise(r=>setTimeout(r,150));
test('screenshot loading and preview',()=>assert(img.width===2048&&items.length===45));
test('exact QC',()=>assert(items.every(a=>a.qcState==='exact')));
const different=document.createElement('canvas');different.width=111;different.height=101;const dc=different.getContext('2d');dc.fillStyle='#e7e7ea';dc.fillRect(0,0,111,101);dc.fillStyle='#9db2bd';dc.fillRect(0,97,111,4);
const differentBlob=await new Promise(r=>different.toBlob(r));$('refFile').onchange({target:{files:[new File([differentBlob],'four-pixel-reference.png',{type:'image/png'})]}});await new Promise(r=>setTimeout(r,80));
test('user file controls comparison geometry',()=>assert(reference.thickness===4&&referenceName==='four-pixel-reference.png'));
test('user reference changes actual crop verdict',()=>assert(items.every(a=>a.qcState==='within')));
$('refReset').onclick();await new Promise(r=>setTimeout(r,80));
test('standard reset restores actual crop verdict',()=>assert(reference.thickness===3&&items.every(a=>a.qcState==='exact')));

$('all').onclick();test('select all',()=>assert(items.every(a=>a.selected)&&!$('zip').disabled));
$('none').onclick();test('deselect',()=>assert(items.every(a=>!a.selected)&&$('single').disabled));
items[0].can.onclick();test('individual selection',()=>assert(items[0].selected&&!$('single').disabled));
const old=settings();$('profileOut').onclick();test('profile export',()=>assert(JSON.parse($('profile').value).w===111));
$('profile').value=JSON.stringify({...old,w:109,h:100});$('profileIn').onclick();test('legacy profile',()=>assert(items[0].w===109&&items[0].h===100));
setSettings(old);render();$('f_y').value=257;render();test('within tolerance QC',()=>assert(items[0].qcState==='within'));
$('qcTolerance').value=0;checkAll();test('needs adjustment QC',()=>assert(items[0].qcState==='ng'));
const savedReference=reference;reference=null;checkAll();test('pending QC',()=>assert(items.every(a=>a.qcState==='unknown')));reference=savedReference;$('qcTolerance').value=1;setSettings(old);render();
for(const delta of [0,1,4]){
 $('f_y').value=old.y+delta;render();const standardStates=items.map(a=>a.qcState).join(',');
 reference={...geometricMeasurement,width:111,height:101};checkAll();
 test('standard / user reference QC parity Y+'+delta,()=>assert(items.map(a=>a.qcState).join(',')===standardStates));reference={...standardReference};
}
setSettings(old);render();
$('selectOK').onclick();test('select OK',()=>assert(items.every(a=>a.selected)));
for(const width of [1920,2560,3840])test('preset '+width,()=>{const p=preset(width,width*9/16);assert(validSettings(p)&&p.w===Math.round(111*width/2048))});
let prompts=['普通の金麦','1'];window.prompt=()=>prompts.shift();items.forEach((a,i)=>a.selected=i===0);$('mode').value='wiki';$('rename').onclick();test('wiki name with quality prefix',()=>assert(safeName(items[0])==='Icon_Item_普通の金麦_Q1.png'));
const blob=await png(items[0]);const decoded=await createImageBitmap(blob);test('PNG dimensions and pixels',()=>{assert(blob.type==='image/png'&&decoded.width===111&&decoded.height===102);const c=document.createElement('canvas');c.width=111;c.height=102;c.getContext('2d').drawImage(decoded,0,0);const p=c.getContext('2d').getImageData(0,101,1,1).data;assert(p[0]===157&&p[1]===178&&p[2]===189)});
const zip=await makeZip([items[0]]);window.testZip=Array.from(new Uint8Array(await zip.arrayBuffer()));
test('ZIP signature and CRC vector',()=>assert(testZip[0]===80&&testZip[1]===75&&crc32(new TextEncoder().encode('123456789'))===0xcbf43926));
const originalDownload=download;let downloaded=[];download=(blob,name)=>downloaded.push({blob,name});
items.forEach((a,i)=>a.selected=i===0);await $('single').onclick();await $('zip').onclick();test('PNG and ZIP save handlers',()=>assert(downloaded.length===2&&downloaded[0].name==='Icon_Item_普通の金麦_Q1.png'&&downloaded[1].name==='Azupro_Icons.zip'));download=originalDownload;
$('down1').onclick();test('Y adjustment control',()=>assert(settings().y===old.y+1));$('up1').onclick();
$('anchor').onclick();const bounds=$('source').getBoundingClientRect();$('source').onclick({target:$('source'),clientX:bounds.left,clientY:bounds.top+old.y*bounds.height/img.height});test('anchor position control',()=>assert(!anchorMode&&settings().y===old.y));
items[0].name='preserved';items[0].selected=true;$('f_px').value=128;render();test('pitch adjustment retains names and selection',()=>assert(items[0].name==='preserved'&&items[0].selected&&items[1].x===407));setSettings(old);render();
const qcRef=reference;loadReference(originalReference,'test reference');await new Promise(r=>setTimeout(r,50));test('reference image reload',()=>assert(reference.thickness===qcRef.thickness&&reference.gap===qcRef.gap));
let alertText='';window.alert=s=>alertText=s;$('profile').value=JSON.stringify({...old,rows:999});$('profileIn').onclick();test('invalid profile rejected atomically',()=>assert(alertText&&settings().rows===5));
$('f_w').value=0;render();test('invalid settings clear QC',()=>assert(!items.length&&$('selectOK').disabled&&$('zip').disabled));
// Verify real PNG bytes for every crop/resolution, including old settings.
const exportCases=[],individualPNGs=[];
const cases=[
 {name:'111x101',width:2048,height:1152,s:{...old,cols:2,rows:1}},
 {name:'111x102',width:2048,height:1152,s:{...old,w:111,h:102,cols:2,rows:1}},
 ...[1920,2560,3840].map(width=>({name:'resolution-'+width,width,height:width*9/16,s:{...preset(width,width*9/16),cols:2,rows:1}})),
 {name:'arbitrary',width:800,height:600,s:{x:31,y:23,w:173,h:137,px:201,py:171,cols:2,rows:2}},
 {name:'legacy',width:2048,height:1152,s:{x:279,y:256,w:109,h:100,px:127.2,py:142,cols:9,rows:5},legacy:true}
];
for(const config of cases){
 const source=document.createElement('canvas');source.width=config.width;source.height=config.height;const x=source.getContext('2d');x.fillStyle='#090909';x.fillRect(0,0,source.width,source.height);
 const s=config.s;
 for(let r=0;r<s.rows;r++)for(let c=0;c<s.cols;c++){
  const left=Math.round(s.x+c*s.px),top=Math.round(s.y+r*s.py),line=Math.max(1,Math.round(3*s.h/101));
  x.fillStyle='#e7e7ea';x.fillRect(left,top,s.w,s.h);
  x.fillStyle='#9db2bd';x.fillRect(left,top+s.h-line,s.w,line);
  // Geometric quality diamond, away from the side regions used by stripe().
  const cx=left+Math.floor(s.w/2),cy=top+s.h-line-6;x.fillStyle='#ff00ff';x.beginPath();x.moveTo(cx,cy-4);x.lineTo(cx+4,cy);x.lineTo(cx,cy+4);x.lineTo(cx-4,cy);x.closePath();x.fill();
 }
 img=source;
 if(config.legacy){$('profile').value=JSON.stringify(s);$('profileIn').onclick()}else{setSettings(s);render()}
 const beforeSettings=JSON.stringify(settings()),before=items.map(a=>({can:a.can,pixels:a.can.toDataURL(),qc:a.qcState,measure:JSON.stringify(stripe(a.can))}));
 const exported=[];
 for(const [i,a] of items.entries()){
  a.name=config.name+'_'+i;const out=outputCanvas(a);
  if(config.name==='111x102')test('same-size canvas bypass '+i,()=>assert(out===a.can));
  const blob=await png(a),bitmap=await createImageBitmap(blob),decoded=document.createElement('canvas');decoded.width=bitmap.width;decoded.height=bitmap.height;decoded.getContext('2d').drawImage(bitmap,0,0);
  test('real PNG dimensions '+a.name,()=>assert(bitmap.width===111&&bitmap.height===102));
  const pixels=decoded.getContext('2d').getImageData(0,0,111,102).data,original=a.can.getContext('2d').getImageData(0,0,a.w,a.h).data;
  let stripePixels=0,qualityPixels=0,countPixels=0,matching=true;
  for(let y=0;y<102;y++)for(let x=0;x<111;x++){
   const n=(y*111+x)*4,sx=Math.min(a.w-1,Math.floor((x+.5)*a.w/111)),sy=Math.min(a.h-1,Math.floor((y+.5)*a.h/102)),sn=(sy*a.w+sx)*4;
   if(pixels[n]===157&&pixels[n+1]===178&&pixels[n+2]===189)stripePixels++;
   if(pixels[n]===255&&pixels[n+1]===0&&pixels[n+2]===255)qualityPixels++;
   if(pixels[n]===9&&pixels[n+1]===9&&pixels[n+2]===9)countPixels++;
   for(let k=0;k<4;k++)if(pixels[n+k]!==original[sn+k])matching=false;
  }
  test('nearest pixels / rarity / quality / no count '+a.name,()=>assert(matching&&stripePixels>0&&qualityPixels>0&&countPixels===0));
  exported.push({...a});
 }
 const after=items.map(a=>({can:a.can,pixels:a.can.toDataURL(),qc:a.qcState,measure:JSON.stringify(stripe(a.can))}));checkAll();
 test('crop and pre-resize QC unchanged '+config.name,()=>assert(JSON.stringify(settings())===beforeSettings&&before.every((b,i)=>b.can===after[i].can&&b.pixels===after[i].pixels&&b.qc===items[i].qcState&&b.measure===after[i].measure)));
 test('same quality classification '+config.name,()=>assert(items.every(a=>a.qcState==='exact')));
 exportCases.push(...exported);
 // Exercise both actual save handlers for this setting, including 45 legacy tiles.
 const savedDownload=download,captured=[];download=(blob,name)=>captured.push({blob,name});
 items.forEach((a,i)=>a.selected=i===0);await $('single').onclick();
 items.forEach(a=>a.selected=true);await $('zip').onclick();download=savedDownload;
 test('save handlers '+config.name,()=>assert(captured.length===2&&captured[0].name===config.name+'_0.png'&&captured[1].name==='Azupro_Icons.zip'));
 individualPNGs.push({name:config.name,bytes:Array.from(new Uint8Array(await captured[0].blob.arrayBuffer()))});
 // The ZIP bytes from the save handler are checked independently by Python.
 config.zip=Array.from(new Uint8Array(await captured[1].blob.arrayBuffer()));
}
setSettings(old);img=fixture;render();
const output=document.createElement('pre');output.id='test-results';output.textContent=JSON.stringify({results,zip:testZip,individualPNGs,outputZips:cases.map(c=>({name:c.name,count:c.s.cols*c.s.rows,bytes:c.zip}))});document.body.append(output);
})().catch(e=>{document.body.innerHTML='<pre id="test-results">'+JSON.stringify({fatal:e.stack})+'</pre>'});
