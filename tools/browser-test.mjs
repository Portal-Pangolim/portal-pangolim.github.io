import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { serve, launchBrowser, intercept } from '../test/browser-helpers.mjs';

const argument=name=>{const i=process.argv.indexOf(name);return i<0?undefined:process.argv[i+1];};
const tempRoot = process.env.PORTAL_TEMP_ROOT || '.tmp';
const siteDir = argument('--site-dir') || process.env.SITE_DIR || path.join(tempRoot,'validation-site');
const baseurl = argument('--baseurl') || process.env.TEST_BASEURL || '';
const artifactDir = argument('--artifact-dir') || process.env.BROWSER_ARTIFACT_DIR || path.join(tempRoot,'browser-artifacts');
fs.mkdirSync(artifactDir,{recursive:true});
assert.ok(fs.existsSync(path.join(siteDir,'index.html')), 'Renderize primeiro: ruby tools/validate.rb --write .tmp/validation-site');
const {server,origin} = await serve(siteDir,baseurl);
let browser;
const results=[];
const touchTargetMeasurements=[];
const run=async(name,fn)=>{ await fn(); results.push({name,passed:true}); console.log('PASS '+name); };
try {
 browser=await launchBrowser();
 const {cdp}=browser;
 const exceptions=[];
 cdp.on('Runtime.exceptionThrown', e=>exceptions.push(e.exceptionDetails.exception?.description||e.exceptionDetails.text));
 let external=[];
 let mode='blocked';
 let delayed=[];
 const mock=`export default {initialize(config){window.diagramConfig=config;},async render(id,source){window.diagramSources??=[];window.diagramSources.push(source);return {svg:'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama de teste" width="100" height="40"><text x="0" y="20">Teste</text></svg>'};}};`;
 await intercept(cdp,origin,async request=>{
  external.push(request.request.url);
  if(mode==='slow'){delayed.push(request);return;}
  if(mode==='mock') await cdp.send('Fetch.fulfillRequest',{requestId:request.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript'},{name:'Access-Control-Allow-Origin',value:'*'}],body:Buffer.from(mock).toString('base64')});
  else if(mode==='live' && request.request.url.startsWith('https://cdn.jsdelivr.net/npm/mermaid@11.15.0/')) await cdp.send('Fetch.continueRequest',{requestId:request.requestId});
  else await cdp.send('Fetch.failRequest',{requestId:request.requestId,errorReason:'BlockedByClient'});
 });
 const evaluate=expression=>cdp.evaluate(expression);
 const screenshot=async name=>{
  // Aguarda as transições para registrar o tema final, sem cores intermediárias.
  await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  await waitFor("document.getAnimations().every(animation=>animation.playState!=='running')");
  const {data}=await cdp.send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(artifactDir,`${baseurl?'baseurl':'root'}-${name}.png`),Buffer.from(data,'base64'));
 };
 const waitFor=async expression=>{
  for(let i=0;i<120;i++){if(await evaluate(expression)) return; await new Promise(r=>setTimeout(r,100));}
  throw Error('Condição não atingida: '+expression);
 };
 const go=async page=>{
  const url=origin+baseurl+page;
  const current=await evaluate('location.href');
  const previous=new URL(current), next=new URL(url);
  if(previous.origin===next.origin && previous.pathname===next.pathname && previous.search===next.search && next.hash) {
   // Navegação apenas de fragmento não dispara Page.loadEventFired.
   await cdp.send('Page.navigate',{url});
  } else await cdp.navigate(url);
  await waitFor("document.querySelector('#sidebarCollapse').hasAttribute('aria-expanded')");
 };
 const search=async term=>{await evaluate(`(()=>{const s=document.getElementById('sidebarSearchInput');s.value=${JSON.stringify(term)};s.dispatchEvent(new Event('input'));})()`);};
 const visible=()=>evaluate(`Array.from(document.querySelectorAll('.sidebar-menu a')).filter(a=>a.getClientRects().length).map(a=>a.textContent.trim())`);
 const setTheme=theme=>evaluate(`if(document.documentElement.dataset.theme!==${JSON.stringify(theme)})document.querySelector('#tema').click()`);
 const checkMenuTargets=async()=>{
  const measurement=await evaluate(`(()=>{
   const selector=element=>{
    const parts=[];
    while(element.id!=='sidebarMenu') {
     parts.unshift(element.localName+':nth-child('+([...element.parentElement.children].indexOf(element)+1)+')');
     element=element.parentElement;
    }
    return '#sidebarMenu > '+parts.join(' > ');
   };
   return {
    viewport:{width:innerWidth,height:innerHeight},theme:document.documentElement.dataset.theme,
    pointerCoarse:matchMedia('(pointer: coarse)').matches,touchPoints:navigator.maxTouchPoints,
    query:document.querySelector('#sidebarSearchInput').value,
    targets:Array.from(document.querySelectorAll('.sidebar-menu summary, .sidebar-menu a'))
     .filter(e=>e.getClientRects().length)
     .map(e=>({selector:selector(e),text:e.textContent.trim().replace(/\\s+/g,' '),height:e.getBoundingClientRect().height,minHeight:getComputedStyle(e).minHeight}))
   };
  })()`);
  touchTargetMeasurements.push(measurement);
  assert.ok(measurement.targets.length>0,'A medição exige elementos visíveis no menu.');
  const failures=measurement.targets.filter(target=>!(target.height>=44));
  const {targets,...context}=measurement;
  assert.equal(failures.length,0,'Áreas de interação abaixo de 44 px:\n'+JSON.stringify({...context,minimumHeight:44,failures},null,2));
 };
 await run('Chrome real, desktop e página sem Mermaid',async()=>{
  console.log(JSON.stringify(await cdp.send('Browser.getVersion')));
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await go('/index.html');
  assert.deepEqual(external,[],'Página sem diagrama não deve consultar CDN');
  assert.equal(await evaluate("document.querySelectorAll('main h1').length"),1);
  await screenshot('desktop');
 });
 await run('Idiomas, preferência e fallback no desktop e no iPhone XR emulado',async()=>{
  const choose=async language=>{
   const option=".language-switch [data-language='"+language+"']";
   await waitFor('document.querySelector('+JSON.stringify(option)+').getClientRects().length > 0');
   const destination=await evaluate('document.querySelector('+JSON.stringify(option)+').href');
   await evaluate('document.querySelector('+JSON.stringify(option)+').click()');
   await waitFor('location.href === '+JSON.stringify(destination)+' && document.readyState === "complete"');
  };
  const language=()=>evaluate('document.documentElement.lang');
  await evaluate("localStorage.removeItem('portal-language')");
  assert.equal(await language(),'pt-BR');
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.language-switch a')).every(link => link.getAttribute('aria-label').includes(link.textContent.trim()))"),true);
  await choose('en');
  assert.equal(await language(),'en');
  assert.equal(await evaluate("document.querySelector('#sidebarSearchInput').placeholder"),'Search');
  assert.equal(await evaluate("document.querySelector('main h2').textContent"),'Main areas');
  assert.equal(await evaluate("document.querySelector('link[hreflang=es]').getAttribute('href').endsWith('/es/')"),true);
  assert.equal(await evaluate("localStorage.getItem('portal-language')"),'en');
  await go('/es/');
  assert.equal(await language(),'es');
  assert.equal(await evaluate("document.querySelector('main h2').textContent"),'Áreas principales');
  assert.equal(await evaluate("document.querySelector('.language-switch [data-preferred]').dataset.language"),'en');
  assert.equal(await evaluate("document.querySelector('.language-switch [aria-current]').dataset.language"),'es');

  const translated=await evaluate("Array.from(document.querySelectorAll('main a.wiki-topic')).find(link=>link.getAttribute('href').endsWith('/es/devops/'))?.getAttribute('href')");
  assert.equal(translated,baseurl+'/es/devops/');
  await go(translated.slice(baseurl.length));
  assert.equal(await language(),'es');

  await go('/devops/?fallback=es');
  assert.equal(await language(),'pt-BR');
  assert.equal(await evaluate("document.querySelector('#languageFallback > p:not([hidden])').lang"),'es');
  assert.equal(await evaluate("localStorage.getItem('portal-language')"),'en');
  await choose('en');
  assert.equal(await language(),'en');
  assert.equal(await evaluate('location.pathname'),baseurl+'/en/devops/');
  await choose('pt-BR');
  await waitFor("document.getElementById('languageFallback').hidden");

  await cdp.send('Emulation.setDeviceMetricsOverride',{width:414,height:896,deviceScaleFactor:2,mobile:true});
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await go('/en/');
  await waitFor("document.body.classList.contains('sidebar-collapsed')");
  await evaluate("document.querySelector('#sidebarCollapse').click()");
  await waitFor("!document.body.classList.contains('sidebar-collapsed')");
  assert.equal(await evaluate("document.querySelectorAll('.language-switch a').length"),3);
  assert.equal(await evaluate("[...document.querySelectorAll('.language-switch a')].every(a=>a.offsetHeight>=44 && a.offsetWidth>=44 && a.getBoundingClientRect().right<=innerWidth)"),true);
  await screenshot('iphone-xr-language-selector');
  await choose('es');
  assert.equal(await language(),'es');
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"),true);
  assert.equal(await evaluate("localStorage.getItem('portal-language')"),'es');
  await screenshot('iphone-xr-spanish');
  await evaluate("localStorage.removeItem('portal-language')");
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await go('/index.html');
 });
 await run('Checklist técnico tem nome acessível para cada checkbox',async()=>{
  await go('/programacao/markdown/markdown.html');
  const labels=await evaluate("Array.from(document.querySelectorAll('main li.task-list-item > input.task-list-item-checkbox')).map(input=>({label:input.getAttribute('aria-label'),text:(()=>{const item=input.parentElement.cloneNode(true);item.querySelector('input.task-list-item-checkbox')?.remove();item.querySelectorAll(':scope > ul,:scope > ol').forEach(list=>list.remove());return item.textContent.trim().replace(/\\s+/g,' ')})()}))");
  assert.ok(labels.length>0,'O artigo de referência deve conter uma lista de tarefas.');
  assert.ok(labels.every(item=>item.label && item.text===item.label),JSON.stringify(labels.filter(item=>!item.label || item.text!==item.label).slice(0,5)));
 });
 await run('Logotipo mantém posição e tamanho durante ciclos de transição',async()=>{
  for (const width of [1280,414]) for (const theme of ['pangolim','pangolim-dark']) for (const lang of ['','en/','es/']) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:896,deviceScaleFactor:1,mobile:width<900});
   await go('/'+lang);
   await setTheme(theme);
   const result=await evaluate(`new Promise(resolve=>{
    const button=document.querySelector('#sidebarCollapse');
    const icon=button.querySelector('svg');
    const rect=()=>{const r=icon.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
    const initial=rect(), samples=[];
    let cycle=0;
    function toggle(){
      button.click();
      const start=performance.now();
      function sample(now){
        samples.push(rect());
        if(now-start<400) requestAnimationFrame(sample);
        else if(++cycle<4) toggle();
        else resolve({initial,samples});
      }
      requestAnimationFrame(sample);
    }
    toggle();
   })`);
   for(const sample of result.samples) for(let i=0;i<4;i++)
    assert.ok(Math.abs(sample[i]-result.initial[i])<0.1,JSON.stringify({width,theme,lang,initial:result.initial,sample}));
  }
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await go('/index.html');
 });
 await run('Tema inicial segue sistema, escolha salva prevalece e não há seletor',async()=>{
  for(const dark of [false,true]){
   await evaluate("localStorage.removeItem('theme')");
   await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:dark?'dark':'light'}]});
   await go('/index.html?system='+dark);
   assert.equal(await evaluate('document.documentElement.dataset.theme'),dark?'pangolim-dark':'pangolim');
   assert.equal(await evaluate("localStorage.getItem('theme')"),null);
   assert.equal(await evaluate("document.querySelector('#tema').tagName"),'BUTTON');
   assert.equal(await evaluate("document.querySelectorAll('#tema select, select#tema, [role=menu]').length"),0);
   await evaluate("document.querySelector('#tema').click()");
   const chosen=dark?'pangolim':'pangolim-dark';
   assert.equal(await evaluate('document.documentElement.dataset.theme'),chosen);
   await go('/devops/git/guia-pratico.html');
   assert.equal(await evaluate('document.documentElement.dataset.theme'),chosen);
   await cdp.navigate(origin+baseurl+'/devops/git/guia-pratico.html');
   await waitFor("document.querySelector('#sidebarCollapse').hasAttribute('aria-expanded')");
   assert.equal(await evaluate('document.documentElement.dataset.theme'),chosen);
  }
  await go('/index.html');
 });
 await run('Botão alterna por clique, Enter e Espaço, com rótulo e foco acessíveis',async()=>{
  await setTheme('pangolim');
  await evaluate("document.querySelector('#tema').click()");
  assert.equal(await evaluate('document.documentElement.dataset.theme'),'pangolim-dark');
  assert.equal(await evaluate("document.querySelector('#tema').getAttribute('aria-label')"),'Ativar tema claro Pangolim');
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.theme-icon-sun')).display"),'block');
  await screenshot('desktop-dark');
  await evaluate("document.querySelector('#tema').focus()");
  assert.equal(await evaluate('document.activeElement.id'),'tema');
  for(const [key,code,num,expected] of [['Enter','Enter',13,'pangolim'],[' ','Space',32,'pangolim-dark']]){
   await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:num,text:key==='Enter'?'\r':' '});
   await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:num});
   assert.equal(await evaluate('document.documentElement.dataset.theme'),expected);
   assert.equal(await evaluate("document.activeElement.id"),'tema');
   assert.equal(await evaluate("document.querySelector('#tema').title===document.querySelector('#tema').getAttribute('aria-label')"),true);
  }
  const {nodes}=await cdp.send('Accessibility.getFullAXTree');
  assert.ok(nodes.some(n=>n.role?.value==='button'&&n.name?.value==='Ativar tema claro Pangolim'));
  await setTheme('pangolim');
  await screenshot('desktop-light');
 });
 await run('Categorias com ícones decorativos e seleção da página e de seus ancestrais',async()=>{
  const labels=['Certificações','DevOps','Programação','Linux','Redes','Squid','Monitoramento','Nutanix','VMware','WatchGuard','Windows','Troubleshooting'];
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.sidebar-menu > details > summary span')).map(e=>e.textContent.trim())"),labels);
  assert.equal(await evaluate("document.querySelectorAll('.sidebar-menu > details > summary > svg[aria-hidden=true][focusable=false]').length"),12);
  for(const page of ['/devops/git/guia-pratico.html','/linux/index.html','/nutanix/volumes/configurando-volumes-nutanix.html']) {
   await go(page);
   assert.equal(await evaluate("document.querySelectorAll('.sidebar-menu a[aria-current=page]').length"),1);
   assert.equal(await evaluate("document.querySelectorAll('.sidebar-menu > details.has-current-page').length"),1);
   assert.equal(await evaluate("Array.from(document.querySelectorAll('.sidebar-menu .has-current-page')).every(e=>e.open && e.querySelector('a[aria-current=page]'))"),true);
  }
  await go('/devops/git/guia-pratico.html');
  await evaluate("document.querySelector('.sidebar-menu > details.has-current-page > summary').focus()");
  for(const key of ['Enter',' ']) {
   const open=await evaluate("document.querySelector('.sidebar-menu > details.has-current-page').open");
   const code=key==='Enter'?'Enter':'Space', num=key==='Enter'?13:32;
   await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:num,text:key==='Enter'?'\r':' '});
   await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:num});
   assert.equal(await evaluate("document.querySelector('.sidebar-menu > details.has-current-page').open"),!open);
  }
  await evaluate('document.activeElement.blur()');
  for(const theme of ['pangolim','pangolim-dark']) {
   await setTheme(theme);
   await evaluate('Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})))');
   const selected=await evaluate("(()=>{const category=document.querySelector('.sidebar-menu > details.has-current-page > summary');const page=document.querySelector('.sidebar-menu a[aria-current=page]');return [category,page].map(e=>{const s=getComputedStyle(e);return {background:s.backgroundColor,weight:Number(s.fontWeight),border:s.borderLeftWidth};});})()");
   assert.ok(selected.every(s=>s.background!=='rgba(0, 0, 0, 0)' && s.weight>=600 && parseFloat(s.border)>=2),JSON.stringify({theme,selected}));
   await screenshot(theme==='pangolim'?'sidebar-selected-light':'sidebar-selected-dark');
  }
  await go('/index.html');
  assert.equal(await evaluate("document.querySelectorAll('.sidebar-menu .has-current-page, .sidebar-menu [aria-current]').length"),0);
 });
 await run('Cabeçalho compacto, foco da pesquisa e botões do rodapé alinhados',async()=>{
  const metrics=await evaluate("(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,height:r.height,center:r.top+r.height/2};};return {header:rect('.sidebar-top'),brand:rect('.brand'),search:rect('.sidebar-search'),collapse:rect('#sidebarCollapse'),github:rect('.sidebar-footer a'),theme:rect('#tema')};})()");
  assert.equal(metrics.header.height,62);
  assert.ok(metrics.search.top >= metrics.header.top);

  assert.equal(metrics.github.height,metrics.theme.height);
  assert.equal(metrics.github.top,metrics.theme.top);
  await evaluate("document.querySelector('#sidebarSearchInput').focus()");
  assert.equal(await evaluate("getComputedStyle(document.activeElement).outlineStyle"),'solid');
  assert.equal(await evaluate("document.querySelector('.sidebar-search kbd') === null"),true);
  await evaluate('document.activeElement.blur()');
 });
 await run('Buscas git → docker → semresultado123 → git, limpeza e restauração',async()=>{
  const initial=await evaluate("Array.from(document.querySelectorAll('.sidebar-menu details')).map(g=>g.open)");
  await search('git'); const first=await visible(); assert.ok(first.some(s=>/git|branch|clone/i.test(s)));
  await search('docker'); assert.ok((await visible()).some(s=>/imagens|container/i.test(s)));
  await search('semresultado123'); assert.deepEqual(await visible(),[]);
  assert.equal(await evaluate("document.querySelector('#searchStatus').textContent"),'Nenhum resultado no menu.');
  await search('git'); assert.deepEqual(await visible(),first);
  await search(''); assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.sidebar-menu details')).map(g=>g.open)"),initial);
  await search('certificados'); assert.ok((await visible()).length>0);
  await search('SEMRESULTADO123');
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.sidebar-menu [hidden]')).every(e=>getComputedStyle(e).display==='none')"),true);
  await evaluate("document.querySelector('#sidebarSearchInput').focus()");
  for(let i=0;i<5;i++) await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert.equal(await evaluate("!!document.activeElement.closest('.sidebar-menu')"),false);
  await search('');
 });
 await run('Troca de tema preserva consulta, menu, documento e preferência',async()=>{
  await search('git');
  await setTheme('pangolim');
  await evaluate("window.testDocumentMarker=42;document.querySelector('#tema').click()");
  assert.equal(await evaluate('window.testDocumentMarker'),42);
  assert.equal(await evaluate("document.querySelector('#sidebarSearchInput').value"),'git');
  assert.equal(await evaluate("localStorage.getItem('theme')"),'pangolim-dark');
  await go('/index.html');
  assert.equal(await evaluate('document.documentElement.dataset.theme'),'pangolim-dark');
 });
 await run('Sidebar: home estável, botão persistente, estado ARIA e teclado',async()=>{
  await evaluate("document.querySelector('#sidebarCollapse').click()");
  assert.equal(await evaluate("document.querySelector('#sidebarCollapse').getAttribute('aria-expanded')"),'false');
  assert.equal(await evaluate("document.querySelector('#sidebarCollapse').getClientRects().length>0"),true);
  assert.equal(await evaluate("document.querySelector('.brand').getAttribute('aria-expanded')"),'false');
  await evaluate("document.querySelector('#sidebarCollapse').focus()");
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
  await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
  assert.equal(await evaluate("document.querySelector('#sidebarCollapse').getAttribute('aria-expanded')"),'true');
 });
 await run('Tooltips: foco, hover persistente e Escape',async()=>{
  await evaluate("document.querySelector('#sidebarCollapse').click();document.querySelector('.dock-item').focus()");
  assert.equal(await evaluate("document.querySelector('#dockTooltip').hidden"),false);
  assert.equal(await evaluate("document.activeElement.getAttribute('aria-describedby')"),'dockTooltip');
  const rect=await evaluate("(()=>{const r=document.querySelector('#dockTooltip').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
  await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',...rect});
  await new Promise(r=>setTimeout(r,300));
  assert.equal(await evaluate("document.querySelector('#dockTooltip').hidden"),false);
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  assert.equal(await evaluate("document.querySelector('#dockTooltip').hidden"),true);
 });
 await run('Desktop com ponteiro fino preserva categorias e submenus compactos nos dois temas',async()=>{
  await go('/devops/git/guia-pratico.html');
  for(const theme of ['pangolim','pangolim-dark']) {
   await setTheme(theme);
   const sizes=await evaluate("(()=>{const group=document.querySelector('.sidebar-menu > details');return {viewport:innerWidth,pointerCoarse:matchMedia('(pointer: coarse)').matches,heights:[group.querySelector(':scope > summary'),group.querySelector('li > details > summary'),group.querySelector('a')].map(e=>e.getBoundingClientRect().height)};})()");
   assert.equal(sizes.pointerCoarse,false);
   assert.deepEqual(sizes.heights,[36,34,34],JSON.stringify({theme,...sizes}));
  }
 });
 await run('Exemplo textual WatchGuard e reflow em 320, 375 e 768 pixels nos dois temas, com e sem toque',async()=>{
  for(const touch of [true,false]) {
   await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
   for(const width of [320,375,768]){
    await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:true});
    await go('/watchguard/watchguardndrcollectionagent.html');
    await waitFor("document.querySelector('.sidebar').getBoundingClientRect().width <= 55");
    await evaluate("document.querySelector('main pre').scrollIntoView()");
    assert.equal(await evaluate("document.querySelector('main img[src*=\"collector.png\"]') === null"),true);
    for(const theme of ['pangolim','pangolim-dark']){
     await setTheme(theme);
     assert.equal(await evaluate("document.querySelector('#tema').getClientRects().length>0"),true);
     const metrics=await evaluate("(()=>{const i=document.querySelector('main pre');return {page:document.documentElement.scrollWidth,viewport:innerWidth,code:i.getBoundingClientRect().width,main:document.querySelector('main').clientWidth};})()");
     assert.ok(metrics.page<=metrics.viewport+1,JSON.stringify({width,theme,...metrics}));
     assert.ok(metrics.code<=metrics.main);
     if(touch && width===375)await screenshot(theme==='pangolim-dark'?'mobile-dark':'mobile-light');
    }
    await evaluate("document.querySelector('#sidebarCollapse').click()");
    await search('docker'); assert.ok((await visible()).length>0);
    for(const query of ['docker','']) {
     await search(query);
     for(const theme of ['pangolim','pangolim-dark']) {
      await setTheme(theme);
      await checkMenuTargets();
      if(touch && width===375 && !query)await screenshot(theme==='pangolim'?'mobile-sidebar-light':'mobile-sidebar-dark');
     }
    }
    await evaluate("document.querySelector('#sidebarCollapse').click()");
    assert.deepEqual(await visible(),[]);
   }
  }
 });
 await run('Ampliação de 200% e preferência de movimento reduzido',async()=>{
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:640,height:450,deviceScaleFactor:2,mobile:false});
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await go('/index.html');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.page-shell')).transitionDuration"),'0s');
  await evaluate("document.querySelector('#sidebarCollapse').click()");
  for(const theme of ['pangolim','pangolim-dark']) {
   await setTheme(theme);
   assert.equal(await evaluate("(()=>{const sidebar=document.querySelector('.sidebar').getBoundingClientRect();const footer=document.querySelector('.sidebar-footer').getBoundingClientRect();const menu=document.querySelector('.sidebar-menu');return sidebar.right<=innerWidth && footer.bottom<=innerHeight && menu.clientHeight>0 && menu.scrollWidth<=menu.clientWidth;})()"),true);
   await evaluate("document.querySelector('.sidebar-menu > details:last-child > summary').focus()");
   assert.equal(await evaluate("(()=>{const focused=document.activeElement.getBoundingClientRect();const menu=document.querySelector('.sidebar-menu').getBoundingClientRect();return focused.top>=menu.top && focused.bottom<=menu.bottom;})()"),true);
   await screenshot(theme==='pangolim'?'zoom-200-light':'zoom-200-dark');
  }
  await evaluate("document.querySelector('#sidebarCollapse').click()");
 });
 await run('Indicadores de submenus respeitam o filho direto',async()=>{
  await evaluate("document.querySelector('#sidebarCollapse').click();const p=document.querySelector('.sidebar-menu details');p.open=true;p.querySelector('details').open=false");
  await evaluate('Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})))');
  const state=await evaluate("(()=>{const p=document.querySelector('.sidebar-menu details');return [getComputedStyle(p.querySelector(':scope > summary'),'::after').transform,getComputedStyle(p.querySelector('details').querySelector(':scope > summary'),'::after').transform];})()");
  assert.notEqual(state[0],state[1]);
 });
 await run('Contraste dos textos secundários em todos os fundos dos dois temas',async()=>{
  const measured=[];
  for(const theme of ['pangolim','pangolim-dark']) {
   await setTheme(theme);
   const colors=await evaluate("(()=>{const css=getComputedStyle(document.documentElement);return Object.fromEntries(['--text-muted','--bg-page','--bg-main','--bg-card','--bg-sidebar','--bg-hover','--bg-code','--sidebar-selected-bg'].map(k=>[k,css.getPropertyValue(k).trim()]));})()");
   const luminance=hex=>{const rgb=hex.replace('#','').match(/.{2}/g).map(c=>parseInt(c,16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;};
   const fg=luminance(colors['--text-muted']);
   for(const [name,color] of Object.entries(colors).filter(([k])=>k!=='--text-muted')) {
    const bg=luminance(color);const contrast=(Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
    measured.push({theme,background:name,contrast:Number(contrast.toFixed(2))});assert.ok(contrast>=4.5,JSON.stringify(measured.at(-1)));
   }
  }
  console.log('CONTRAST '+JSON.stringify(measured));
  fs.writeFileSync(path.join(artifactDir,'contrast-report.json'),JSON.stringify(measured,null,2));
 });
 await run('Árvore de acessibilidade e skip link operável por teclado',async()=>{
  await go('/index.html?keyboard=1');
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert.equal(await evaluate("document.activeElement.classList.contains('skip-link')"),true);
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  assert.equal(await evaluate('document.activeElement.id'),'conteudo');
  const {nodes}=await cdp.send('Accessibility.getFullAXTree');
  assert.ok(nodes.some(n=>n.role?.value==='main'));
  const button=nodes.find(n=>n.role?.value==='button' && /barra lateral/.test(n.name?.value));
  assert.ok(button);assert.ok(button.properties.some(p=>p.name==='expanded'));
 });
 await run('Armazenamento bloqueado não impede controles nem troca de tema',async()=>{
  const {identifier}=await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"Storage.prototype.getItem=function(){throw Error('bloqueado')};Storage.prototype.setItem=function(){throw Error('bloqueado')}"});
  try {
   await go('/index.html?storage=blocked');
   await evaluate("if(document.body.classList.contains('sidebar-collapsed'))document.querySelector('#sidebarCollapse').click()");
   await search('git'); assert.ok((await visible()).length>0);
   await setTheme('pangolim');
   await evaluate("document.querySelector('#tema').click()");
   assert.equal(await evaluate('document.documentElement.dataset.theme'),'pangolim-dark');
  } finally { await cdp.send('Page.removeScriptToEvaluateOnNewDocument',{identifier}); }
 });
 await run('Mermaid indisponível: fallback textual e controles locais',async()=>{
  mode='blocked'; external=[];
  await go('/programacao/cobol/index.html');
  await waitFor("document.querySelector('figcaption')?.textContent.includes('indisponível')");
  assert.ok(external.length>0);
  assert.ok(await evaluate("document.querySelector('figure details').open && document.querySelector('figure code').textContent.includes('flowchart')"));
  await evaluate("if(document.body.classList.contains('sidebar-collapsed'))document.querySelector('#sidebarCollapse').click()");
  await search('git'); assert.ok((await visible()).length>0);
 });
 await run('CDN lento não impede busca, menu nem DOMContentLoaded',async()=>{
  // Nova página/session evita reutilização do import que falhou no teste anterior.
  mode='slow'; delayed=[];
  await go('/programacao/cobol/index.html?slow=1');
  // Imports falhos podem permanecer no cache de módulo do documento anterior; cada navegação cria outro mapa.
  await waitFor('document.readyState === "complete"');
  await evaluate("if(document.body.classList.contains('sidebar-collapsed'))document.querySelector('#sidebarCollapse').click()");
  await search('git'); assert.ok((await visible()).length>0);
  for(const req of delayed) await cdp.send('Fetch.failRequest',{requestId:req.requestId,errorReason:'BlockedByClient'});
  mode='blocked';
 });
 await run('Renderização e mudança de tema com módulo Mermaid controlado',async()=>{
  mode='mock';
  await go('/programacao/cobol/index.html?mock=1');
  await waitFor("document.querySelector('.diagram-output svg') !== null");
  await setTheme('pangolim');
  await waitFor("window.diagramConfig.theme==='default'");
  const before=await evaluate('window.diagramSources.length');
  await evaluate("document.querySelector('#tema').click()");
  await waitFor(`window.diagramSources.length>${before}`);
  assert.equal(await evaluate('window.diagramConfig.theme'),'dark');
  assert.equal(await evaluate('window.diagramConfig.securityLevel'),'strict');
  assert.equal(await evaluate("document.querySelector('figure details').open"),false);
 });
 await run('Cópia usa texto original e informa sucesso e erro',async()=>{
  mode='blocked'; await go('/devops/git/guia-pratico.html');
  await evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.copiedText=value;}}});document.querySelector('.copy-btn').click()");
  await waitFor("document.querySelector('.copy-btn').classList.contains('copied')");
  assert.equal(await evaluate('window.copiedText'),await evaluate("document.querySelector('main pre code').textContent"));
  await evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('negado')}}});document.querySelector('.copy-btn').click()");
  await waitFor("document.querySelector('.copy-btn').classList.contains('copy-error')");
 });
 await run('HSC MailInspector: navegação, pendências, tabelas, código e reflow nos dois temas',async()=>{
  mode='blocked';
  await go('/monitoramento/index.html');
  assert.equal(await evaluate("document.querySelectorAll('main a[href$=\"/monitoramento/zabbix/hsc-mailinspector.html\"]').length"),1);
  const page='/monitoramento/zabbix/hsc-mailinspector.html';
  for(const width of [1280,320,375,768]) {
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<900});
   await go(page+'?viewport='+width);
   await waitFor("document.querySelector('figcaption')?.textContent.includes('indisponível')");
   const article=await evaluate("(()=>{const main=document.querySelector('main');const current=document.querySelector('.sidebar-menu a[aria-current=page]');const ancestors=[];for(let group=current.closest('details');group;group=group.parentElement.closest('details'))ancestors.push({name:group.querySelector(':scope > summary span').textContent,open:group.open});return {headings:main.querySelectorAll('h1').length,tables:main.querySelectorAll('table').length,bash:main.querySelectorAll('.language-bash pre code, pre code.language-bash').length,ini:main.querySelectorAll('.language-ini pre code, pre code.language-ini').length,mermaid:main.querySelectorAll('code.language-mermaid').length,pending:main.textContent.includes('cadastro e homologação no Zabbix Web pendentes'),ancestors};})()");
   assert.deepEqual(article,{headings:1,tables:8,bash:5,ini:1,mermaid:1,pending:true,ancestors:[{name:'Zabbix',open:true},{name:'Monitoramento',open:true}]});
   for(const theme of ['pangolim','pangolim-dark']) {
    await setTheme(theme);
    const metrics=await evaluate("(()=>{const main=document.querySelector('main');return {viewport:innerWidth,page:document.documentElement.scrollWidth,main:main.clientWidth,blocks:Array.from(main.querySelectorAll('table, pre')).map(e=>({tag:e.tagName,width:e.getBoundingClientRect().width}))};})()");
    assert.ok(metrics.page<=metrics.viewport+1,JSON.stringify({width,theme,...metrics}));
    assert.ok(metrics.blocks.every(block=>block.width<=metrics.main+1),JSON.stringify({width,theme,...metrics}));
    if(width===1280||width===375)await screenshot('mailinspector-'+width+'-'+theme);
   }
   if(width===375) {
    await evaluate("document.querySelector('#sidebarCollapse').click()");
    await search('MailInspector');
    assert.ok((await visible()).includes('HSC MailInspector'));
    await search('');
   }
  }
  const fragment=await evaluate("Array.from(document.querySelectorAll('main h2')).find(h=>h.textContent.includes('Resultado da validação')).id");
  await go(page+'?viewport=768#'+encodeURIComponent(fragment));
  assert.equal(await evaluate('decodeURIComponent(location.hash.slice(1))'),fragment);
  assert.ok(await evaluate(`document.getElementById(${JSON.stringify(fragment)}) !== null`));
 });
 await run('Navegação e fragmentos preservados no DOM real',async()=>{
  for(const [page,id] of [['/devops/git/guia-pratico.html','sumário'],['/nutanix/volumes/configurando-volumes-nutanix.html','introducao'],['/nutanix/volumes/questionario-volumes-nutanix.html','gabarito-rapido']]) {
   await go(page+'#'+encodeURIComponent(id));
   assert.ok(await evaluate(`document.getElementById(${JSON.stringify(id)}) !== null`));
  }
  await go('/devops/kubernetes/index.html');
  const cards=await evaluate("Array.from(document.querySelectorAll('main .wiki-topic')).map(a=>new URL(a.href).pathname.split('/').at(-1)).sort()");
  assert.deepEqual(cards,['deployments.html','ingress.html','instalacao-cluster-rocky-containerd-calico.html','kubeconfig.html','kubectl.html','pods.html','services.html','troubleshooting.html','tutorial-kubernetes-rocky-linux.html'].sort());
 });
 await run('LPIC-3: idiomas, banco, preenchimento e reflow em celular nos dois temas',async()=>{
  mode='blocked';
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});
  for(const [page,language] of [['/certificacoes/lpic3/simulado.html','pt-BR'],['/en/certificacoes/lpic3/simulado.html','en'],['/es/certificacoes/lpic3/simulado.html','es']]) {
   await go(page);
   await waitFor("document.querySelector('#lpic3-quiz > div select')");
   assert.equal(await evaluate('document.documentElement.lang'),language);
   assert.equal(await evaluate("document.querySelectorAll('main h1').length"),1);
   for(const theme of ['pangolim','pangolim-dark']) {
    await setTheme(theme);
    const dimensions=await evaluate('({viewport:innerWidth,page:document.documentElement.scrollWidth})');
    assert.ok(dimensions.page<=dimensions.viewport+1,JSON.stringify({page,theme,...dimensions}));
   }
  }
  await go('/certificacoes/lpic3/simulado.html?browser=exam');
  await waitFor("document.querySelector('#lpic3-quiz > div select')");
  await evaluate("document.querySelector('#lpic3-quiz > div select').value='exam';document.querySelector('#lpic3-quiz > div button').click()");
  await waitFor("document.querySelector('#lpic3-quiz [role=timer]')");
  assert.match(await evaluate("document.querySelector('#lpic3-quiz > div:nth-child(2) p:nth-of-type(2)').textContent"),/1\/60/);
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));

  await go('/certificacoes/lpic3/simulado.html?browser=bank');
  await waitFor("document.querySelector('#lpic3-quiz > div select')");
  await evaluate("document.querySelector('#lpic3-quiz > div select').value='bank';document.querySelector('#lpic3-quiz > div button').click()");
  await waitFor("document.querySelector('#lpic3-quiz [role=timer]')");
  assert.match(await evaluate("document.querySelector('#lpic3-quiz > div:nth-child(2) p:nth-of-type(2)').textContent"),/1\/300/);

  await go('/certificacoes/lpic3/simulado.html?browser=fill');
  await waitFor("document.querySelector('#lpic3-quiz > div select')");
  await evaluate("document.querySelector('#lpic3-quiz > div select').value='301';document.querySelector('#lpic3-quiz > div button').click()");
  await waitFor("document.querySelector('#lpic3-quiz form select')");
  assert.match(await evaluate("document.querySelector('#lpic3-quiz > div:nth-child(2) p:nth-of-type(2)').textContent"),/1\/55/);
  const fillPrompt=await evaluate(`(()=>{const jump=document.querySelector('#lpic3-quiz form select');for(let n=0;n<jump.options.length;n++){jump.value=String(n);jump.dispatchEvent(new Event('change'));const prompt=document.querySelector('#lpic3-quiz form legend')?.textContent||'';const isText=document.querySelector('#lpic3-quiz form input[type=text]');if(isText&&(prompt.includes('maps domain SIDs')||prompt.includes('TCP port is used by direct-hosted SMB')))return prompt;}return '';})()`);
  assert.ok(fillPrompt,'Módulo 301 deve conter itens de preenchimento navegáveis.');
  const fillAnswer=fillPrompt.includes('maps domain SIDs')?'winbindd':'445';
  await evaluate(`(()=>{const input=document.querySelector('#lpic3-quiz form input[type=text]');input.value=${JSON.stringify(fillAnswer)};input.dispatchEvent(new Event('input',{bubbles:true}));window.confirm=()=>true;document.querySelector('#lpic3-quiz form button:last-child').click();})()`);
  await waitFor("document.querySelector('#lpic3-quiz h2')");
  assert.match(await evaluate("document.querySelector('#lpic3-quiz h2').textContent"),/1\/55/);
  assert.ok(await evaluate("Array.from(document.querySelectorAll('#lpic3-quiz details summary')).some(item=>item.textContent.startsWith('✓ 301.1'))"));
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
 });
 await run('Sem JavaScript: conteúdo e navegação utilizáveis em celular',async()=>{
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});
  await cdp.send('Emulation.setScriptExecutionDisabled',{value:true});
  try { await cdp.navigate(origin+baseurl+'/index.html?javascript=disabled'); }
  finally { await cdp.send('Emulation.setScriptExecutionDisabled',{value:false}); }
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.page-shell')).marginLeft"),'0px');
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.sidebar')).position"),'static');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'));
 });
 await run('Sem exceções JavaScript locais',async()=>assert.deepEqual(exceptions,[]));
 if(process.argv.includes('--live-mermaid')) {
  await run('Biblioteca Mermaid real: todos os blocos nos dois temas',async()=>{
   mode='live'; let rendered=0;
   const pages=[];
   const walk=dir=>{for(const item of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,item.name);if(item.isDirectory())walk(p);else if(p.endsWith('.html') && fs.readFileSync(p,'utf8').includes('language-mermaid'))pages.push(p);}};
   walk(siteDir);
   for(const file of pages){
    const relative=path.relative(siteDir,file).replaceAll('\\','/');
    await go('/'+path.relative(siteDir,file).replaceAll('\\','/'));
    const count=await evaluate("document.querySelectorAll('code.language-mermaid').length");
    for(const theme of ['pangolim','pangolim-dark']) {
     await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)};document.dispatchEvent(new Event('themechange'))`);
     await waitFor(`document.querySelectorAll('.diagram-output svg').length===${count} && Array.from(document.querySelectorAll('.diagram-output')).every(e=>e.dataset.theme===${JSON.stringify(theme)})`);
     assert.equal(await evaluate("document.querySelectorAll('figure details[open]').length"),0,file);
     if(relative==='monitoramento/zabbix/hsc-mailinspector.html') {
      if(theme==='pangolim-dark') {
       const colors=await evaluate("Array.from(document.querySelectorAll('.diagram-output[data-theme=pangolim-dark] .edgeLabel p')).map(node=>getComputedStyle(node).color)");
       assert.ok(colors.length>0,'Diagrama de referência deve expor rótulos de aresta.');
       assert.ok(colors.every(color=>color==='rgb(245, 245, 245)'),JSON.stringify(colors));
      }
      await screenshot('mermaid-'+theme);
     }
    }
    rendered+=count; console.log('DIAGRAM '+path.relative(siteDir,file)+' '+count);
   }
   console.log('Diagramas reais renderizados: '+rendered);
  });
 }
 console.log(JSON.stringify({passed:results.length,failed:0,baseurl,siteDir,liveMermaid:process.argv.includes('--live-mermaid')}));
} catch(error) {
 results.push({passed:false,error:error.stack});
 console.error(error);
 process.exitCode=1;
} finally {
 fs.mkdirSync(tempRoot,{recursive:true});
 fs.writeFileSync(argument('--report')||process.env.BROWSER_REPORT||path.join(tempRoot,'browser-report.json'),JSON.stringify(results,null,2));
 fs.writeFileSync(path.join(artifactDir,'touch-target-report.json'),JSON.stringify(touchTargetMeasurements,null,2));
 if(browser) await browser.close();
 await new Promise(resolve=>server.close(resolve));
}
