// HTTP asset checks and deterministic JavaScript component tests using a small DOM harness.
// This does not replace visual testing in a real browser (see browser_smoke.py).
const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:8765';
const source = fs.readFileSync('src/main/resources/static/js/app.js','utf8');
const catalog = JSON.parse(fs.readFileSync('src/main/resources/static/data/projects.json','utf8'));
class Node {
  constructor(tag='div'){
    this.tagName=tag;this.className='';this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.events={};this.value='';this.hidden=false;this.disabled=false;this._text='';
    this.classList={contains:c=>this.className.split(' ').includes(c),add:c=>{if(!this.classList.contains(c))this.className+=(this.className?' ':'')+c},remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join(' ')},toggle:(c,on)=>{if(on===undefined)on=!this.classList.contains(c);on?this.classList.add(c):this.classList.remove(c);return on}};
  }
  set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
  append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes;this._text=''}
  setAttribute(k,v){this.attrs[k]=String(v)}removeAttribute(k){delete this.attrs[k]}getAttribute(k){return this.attrs[k]}
  addEventListener(k,fn){(this.events[k] ||= []).push(fn)}
  event(k,options={}){for(const fn of this.events[k]||[])fn({currentTarget:this,target:this,preventDefault(){},...options})}
  click(){this.event('click')}focus(){}contains(n){return this===n||this.children.some(x=>x.contains(n))}
  getBoundingClientRect(){return{top:100,bottom:300,height:200,width:200}}
  scrollIntoView(){}getContext(){return null}
  _match(q){if(q.startsWith('#'))return this.id===q.slice(1);if(q.startsWith('.'))return this.classList.contains(q.slice(1));return this.tagName===q}
  querySelectorAll(q){
    if(q==='.reveal:not(.visible)')return this.querySelectorAll('.reveal').filter(x=>!x.classList.contains('visible'));
    if(q.includes(' ')){const [a,b]=q.split(' ');return this.querySelectorAll(a).flatMap(x=>x.querySelectorAll(b))}
    const all=[];for(const c of this.children){if(c._match(q))all.push(c);all.push(...c.querySelectorAll(q))}return all;
  }
  querySelector(q){return this.querySelectorAll(q)[0]||null}
}
function init(ids, search='', opts={}) {
  const root = new Node('html'),body=new Node('body');root.append(body);
  const elements=Object.fromEntries(ids.map(id=>{let x=new Node(id==='sort'?'select':'div');x.id=id;body.append(x);return [id,x]}));
  if(elements.sort)elements.sort.value='featured';if(elements.intro)elements.intro.hidden=true;
  const storage=new Map(),session=new Map();const toStore=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)});
  const document={documentElement:root,body,getElementById:id=>root.querySelector('#'+id),querySelector:q=>root.querySelector(q),querySelectorAll:q=>root.querySelectorAll(q),createElement:t=>new Node(t),addEventListener(){},title:'',activeElement:body,hidden:false};
  let reduced=!!opts.reduced;const mql={get matches(){return reduced},addEventListener(){}};
  const ctx = {URL,URLSearchParams,fetch:(url,o)=>fetch(new URL(url,base),o),document,location:{search,hash:opts.hash||'',href:base},
    localStorage:toStore(storage),sessionStorage:toStore(session),matchMedia:()=>mql,innerHeight:800,innerWidth:1400,scrollY:0,
    window:{scrollTo(){}},addEventListener(){},requestAnimationFrame:f=>f(0),setTimeout,clearTimeout,console,AbortController,print(){}};
  // Deliberately skip canvas rendering in this logic-only harness.
  vm.createContext(ctx);vm.runInContext(source,ctx);
  return {elements,ctx,storage,session,root};
}
async function wait(fn){for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,30))}throw Error('Timed out waiting for render')}
(async()=>{
  const paths=['/','/index.html','/resume.html','/project.html','/css/styles.css','/js/app.js','/js/preferences.js','/images/portrait-hero.jpg','/images/portrait-stage.webp','/images/portrait-editorial.png','/css/editorial-hero.css','/css/lab-v54.css','/images/freshnest-login.webp','/images/fall-detection.webp','/images/wafer-detection.png','/data/projects.json','/assets/AK_Likith_Charan_Professional_Resume.pdf','/assets/fonts/Manrope_400Regular.ttf','/assets/fonts/Manrope_700Bold.ttf','/assets/fonts/SpaceGrotesk_700Bold.ttf'];
  for(const p of catalog){if(p.image)paths.push('/'+p.image.src);if(p.video)paths.push('/'+p.video.src,'/'+p.video.poster);}
  for(const path of new Set(paths)){const r=await fetch(new URL(path,base));assert.equal(r.status,200,path);assert.ok((await r.arrayBuffer()).byteLength>0,path)}
  const {elements:e,root,storage}=init(['featured','feature-nav','feature-progress','work','project-grid','filters','search','sort','more','result-count','count','archive','theme','motion','view-gallery','view-index']);
  await wait(()=>e.count.textContent==='18');
  assert.equal(e.featured.children.length,3);assert.equal(e['project-grid'].children.length,9);
  assert.equal(e['project-grid'].dataset.view,'gallery');
  e['view-index'].click();assert.equal(e['project-grid'].dataset.view,'index');assert.equal(e['view-index'].getAttribute('aria-pressed'),'true');assert.equal(storage.get('lc-lab-view'),'index');
  e['view-gallery'].click();assert.equal(e['project-grid'].dataset.view,'gallery');
  assert.equal(e['project-grid'].children[0].dataset.category,catalog[0].category);assert.equal(e['project-grid'].children[0].dataset.id,catalog[0].id);
  e.more.click();assert.equal(e['project-grid'].children.length,18);
  e.more.click();assert.equal(e['project-grid'].children.length,9);
  e.search.value='wafer';e.search.event('input');assert.equal(e['project-grid'].children.length,1);assert.match(e['project-grid'].textContent,/Wafer Defect/);
  e.search.value='no-such-project';e.search.event('input');assert.match(e['project-grid'].textContent,/No matching projects/);
  e.search.value='';e.search.event('input');e.filters.children.find(b=>b.textContent==='AI / ML').click();
  assert.equal(e['project-grid'].children.length,catalog.filter(p=>p.category==='AI / ML').length);
  e.filters.children.find(b=>b.textContent==='All').click();e.sort.value='az';e.sort.event('change');
  assert.match(e['project-grid'].children[0].textContent,/AI Fall Detection V2/);
  e.sort.value='za';e.sort.event('change');assert.equal(e['project-grid'].children[0].href,'project.html?id='+[...catalog].sort((a,b)=>b.title.localeCompare(a.title))[0].id);
  e.theme.click();assert.equal(root.dataset.theme,'dark');assert.equal(storage.get('lc-theme'),'dark');
  e.motion.click();assert.equal(root.dataset.motion,'reduced');assert.equal(e.motion.getAttribute('aria-pressed'),'true');
  for(const p of catalog){
    const detail=init(['case-content'],'?id='+p.id).elements['case-content'];
    await wait(()=>detail.children.length===3);
    assert.ok(detail.textContent.includes(p.title));assert.ok(detail.textContent.includes('My contribution'));
    if(p.repo)assert.ok(detail.querySelectorAll('a').some(a=>a.href===p.repo));
    if(p.live)assert.ok(detail.querySelectorAll("a").some(a=>a.href===p.live));
    if(p.deployment)assert.ok(detail.querySelectorAll("a").some(a=>a.href===p.deployment.url));
    if(p.video){
      const v=detail.querySelector('video');assert.ok(v);
      assert.equal(v.src,p.video.src);assert.equal(v.poster,p.video.poster);
      assert.equal(v.controls,true);assert.equal(v.playsInline,true);assert.equal(v.preload,'metadata');
      assert.ok(!v.autoplay);assert.ok(detail.querySelectorAll('a').some(a=>a.href===p.video.src));
    }else if(p.image){
      assert.equal(detail.querySelector('img').src,p.image.src);
      assert.ok(detail.querySelectorAll('a').some(a=>a.href===p.image.src));
      assert.match(detail.textContent,/View full-size image/);
    }else {assert.equal(detail.querySelector('img'),null);assert.equal(detail.querySelector('canvas'),null);}
  }
  const missing=init(['case-content'],'?id=unknown').elements['case-content'];
  await wait(()=>missing.textContent.includes('Project not found'));
  const introIds=['intro','greeting','greeting-language','skip-intro','main','header','home','replay-intro','theme','motion'];
  const i=init(introIds);assert.equal(i.elements.intro.hidden,false);assert.equal(i.elements.main.inert,true);i.elements['skip-intro'].click();
  assert.equal(i.elements.main.inert,false);assert.equal(i.session.get('lc-intro-v51'),'seen');await wait(()=>i.elements.intro.hidden);
  const r=init(introIds,'',{reduced:true});assert.equal(r.elements.intro.hidden,true);
  const deep=init(introIds,'',{hash:'#work'});assert.equal(deep.elements.intro.hidden,true);
  const auto=init(introIds);assert.equal(auto.elements.intro.hidden,false);assert.equal(auto.elements.greeting.textContent,'வணக்கம்');
  await new Promise(r=>setTimeout(r,460));assert.equal(auto.elements.greeting.textContent,'नमस्ते');
  await new Promise(r=>setTimeout(r,420));assert.equal(auto.elements.greeting.textContent,'Hello');
  await new Promise(r=>setTimeout(r,420));assert.equal(auto.elements.greeting.textContent,'Likith Charan');
  await new Promise(r=>setTimeout(r,1300));assert.equal(auto.elements.intro.hidden,true);
  assert.equal(auto.elements.main.inert,false);assert.equal(auto.session.get('lc-intro-v51'),'seen');
  console.log('PASS: all HTTP resources, featured projects, archive expansion, search, empty results, category filter, both sort directions, theme, motion, all 18 cases, image links, video controls, missing case, entrance skip, reduced-motion and timed exit.');
})().catch(e=>{console.error(e);process.exitCode=1});
