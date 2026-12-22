'use strict';
(() => {
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => [...root.querySelectorAll(q)];
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const append = (parent, ...children) => { parent.append(...children); return parent; };
  const link = (label, href, cls, external = false) => {
    const a = el('a', cls, label); a.href = href;
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  };
  const projectHref = p => 'project.html?id=' + encodeURIComponent(p.id);
  const safeRepo = url => typeof url === 'string' && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(url);
  const safeExternal = url => { try { const parsed=new URL(url); return parsed.protocol==='https:' && !parsed.username && !parsed.password; } catch (_) { return false; } };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const noMotion = () => reduced.matches || document.documentElement.dataset.motion === 'reduced';
  const store = (key, value, session = false) => { try { (session ? sessionStorage : localStorage).setItem(key, value); } catch (_) {} };
  const recall = (key, session = false) => { try { return (session ? sessionStorage : localStorage).getItem(key); } catch (_) { return null; } };
  document.documentElement.classList.add('js');
  let revealObserver;
  function revealAll() {
    if (!('IntersectionObserver' in window) || noMotion()) {
      $$('.reveal').forEach(n => n.classList.add('visible')); return;
    }
    revealObserver ||= new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -25px 0px', threshold:0.06});
    $$('.reveal:not(.visible)').forEach(n => revealObserver.observe(n));
  }
  function syncPreferences() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const theme = $('#theme'), motion = $('#motion');
    if (theme) {
      theme.textContent = dark ? '☀' : '◐';
      theme.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' theme');
      theme.setAttribute('aria-pressed', String(dark));
    }
    if (motion) {
      motion.setAttribute('aria-pressed',String(noMotion()));
      motion.setAttribute('aria-label', reduced.matches ? 'Reduced motion set by system' : noMotion() ? 'Enable animation' : 'Reduce animation');
      motion.title = reduced.matches ? 'Reduced motion follows your device setting' : noMotion() ? 'Enable animation' : 'Reduce animation';
    }
    revealAll();
  }
  $('#theme')?.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme; store('lc-theme', theme); syncPreferences();
  });
  $('#motion')?.addEventListener('click', () => {
    if (reduced.matches) return;
    const motion = noMotion() ? 'full' : 'reduced';
    document.documentElement.dataset.motion = motion; store('lc-motion',motion);
    syncPreferences(); if(noMotion()) {finishIntro();$$('.magnetic').forEach(b=>b.style.transform='');}try{window.LC_V5?.onMotion();}catch(_){}
  });
  reduced.addEventListener('change', () => { syncPreferences(); if(noMotion()) {finishIntro();$$('.magnetic').forEach(b=>b.style.transform='');}try{window.LC_V5?.onMotion();}catch(_){} });
  syncPreferences();
  const menu = $('#menu'), nav = $('#nav');
  function closeMenu() {
    nav?.classList.remove('open'); menu?.setAttribute('aria-expanded','false'); menu?.setAttribute('aria-label','Open menu');
  }
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  });
  $$('#nav a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape'){ closeMenu(); if(introActive) finishIntro(); } if(e.key==='Tab'&&introActive){e.preventDefault();$('#skip-intro')?.focus();} });
  document.addEventListener('click', e => { if(menu && !menu.contains(e.target) && !nav?.contains(e.target)) closeMenu(); });
  if($('#year')) $('#year').textContent = new Date().getFullYear();

  // The entrance is a timed reveal, not a network loader. It never blocks a deep link.
  const intro = $('#intro');
  const greetings = [
    ['வணக்கம்','TAMIL','ta'], ['नमस्ते','HINDI','hi'], ['Hello','ENGLISH','en'], ['Likith Charan','WELCOME','en']
  ];
  let introActive = false, introTimers = [], introExitTimer = 0, heroTimer = 0, previousFocus = null;
  const motionEngine=window.LC_V5;
  let enhancedIntro=false;
  function finishIntro() {
    if (!intro || !introActive) return;
    introActive=false;introTimers.forEach(clearTimeout);introTimers=[];
    intro.setAttribute('aria-hidden','true');intro.classList.add('exit');
    document.body.style.overflow='';$('#main').inert=false;$('#header').inert=false;
    store('lc-intro-v51','seen',true);
    if(previousFocus === $('#replay-intro') || intro.contains(document.activeElement)) $('#home')?.focus({preventScroll:true});
    const hide=()=>{clearTimeout(introExitTimer);intro.hidden=true;};
    if(enhancedIntro&&motionEngine){
      // Guaranteed watchdog even if GSAP is interrupted or the tab is hidden.
      introExitTimer=setTimeout(hide,1000);
      try{motionEngine.exitEntrance(hide);return;}catch(_){hide();try{motionEngine.start();}catch(__){}return;}
    }
    if(!noMotion()&&(!location.hash||location.hash==='#home')){
      const home=$('#home');home?.classList.add('hero-enter');clearTimeout(heroTimer);
      heroTimer=setTimeout(()=>home?.classList.remove('hero-enter'),1450);
    }
    introExitTimer=setTimeout(()=>{hide();try{motionEngine?.start();}catch(_){}},noMotion()?0:680);
  }
  function startIntro(replay=false) {
    if(!intro||introActive||noMotion()||(!replay&&(recall('lc-intro-v51',true)||location.hash))) return false;
    clearTimeout(introExitTimer);clearTimeout(heroTimer);introActive=true;previousFocus=document.activeElement;
    $('#home').classList.remove('hero-enter');intro.hidden=false;intro.classList.remove('exit');
    intro.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    $('#main').inert=true;$('#header').inert=true;
    function setGreeting(i){
      const word=$('#greeting');word.classList.remove('swap');void word.offsetWidth;
      word.textContent=greetings[i][0];word.lang=greetings[i][2];$('#greeting-language').textContent=greetings[i][1];
      word.classList.add('swap');
    }
    setGreeting(0);$('#skip-intro').focus({preventScroll:true});enhancedIntro=false;
    if(motionEngine){
      try{enhancedIntro=motionEngine.playEntrance(setGreeting,finishIntro);}catch(_){enhancedIntro=false;}
    }
    if(enhancedIntro){introTimers.push(setTimeout(finishIntro,3450));return true;}
    greetings.slice(1).forEach((_,i)=>introTimers.push(setTimeout(()=>setGreeting(i+1),420*(i+1))));
    introTimers.push(setTimeout(finishIntro,1760));return true;
  }
  $('#skip-intro')?.addEventListener('click',finishIntro);
  $('#replay-intro')?.addEventListener('click', () => {
    if(noMotion()) { $('#home').scrollIntoView(); return; }
    window.scrollTo({top:0,behavior:'instant'}); startIntro(true);
  });
  if(!startIntro()) {try{motionEngine?.start();}catch(_){}}
  // Smooth button movement is deliberately small and only for a mouse.
  document.addEventListener('pointermove',e=>{
    if(noMotion()||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    const button=e.target.closest?.('.magnetic');
    if(!button)return;
    const r=button.getBoundingClientRect();
    button.style.transform='translate('+((e.clientX-r.left-r.width/2)*.06)+'px,'+((e.clientY-r.top-r.height/2)*.13)+'px)';
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    const b=e.target.closest?.('.magnetic');if(b&&(!e.relatedTarget||!b.contains(e.relatedTarget)))b.style.transform='';
  });

  async function loadProjects() {
    // API is optional; static hosting and offline local HTTP preview work too.
    const endpoints = ['data/projects.json'];
    for(const url of endpoints){
      try {
        const r=await fetch(url,{cache:'no-cache'});
        if(!r.ok) continue;
        const data=await r.json();
        if(Array.isArray(data)&&data.length) return data;
      } catch (_) {}
    }
    throw new Error('Project data could not be loaded');
  }
  const validImage = src => typeof src === 'string' && /^images\/[\w.-]+\.(webp|png|jpg|jpeg)$/i.test(src);
  const validVideo = src => typeof src === 'string' && /^videos\/[\w.-]+\.mp4$/i.test(src);
  function imgFor(p, eager = false) {
    if(!p.image || !validImage(p.image.src)) return null;
    const img=el('img'); img.src=p.image.src;img.alt=p.image.alt || p.title;
    img.loading=eager?'eager':'lazy'; img.decoding='async';
    if(Number.isInteger(p.image.width) && Number.isInteger(p.image.height) && p.image.width>0 && p.image.height>0){
      img.width=p.image.width; img.height=p.image.height;
    }
    return img;
  }
  function mediaCaption(caption, label, src) {
    return append(el('figcaption','case-media-caption'),el('span','',caption),link(label,src,'case-media-link',true));
  }
  function caseMedia(p) {
    const figure=el('figure','case-visual');
    const v=p.video;
    if(v && validVideo(v.src)) {
      figure.dataset.kind='video';
      const video=el('video','case-video');
      video.src=v.src;video.controls=true;video.playsInline=true;video.preload='metadata';
      video.setAttribute('aria-label',v.title || p.title+' demonstration');
      if(validImage(v.poster)) video.poster=v.poster;
      if('IntersectionObserver' in window){
        const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&!video.paused)video.pause();},{threshold:.05});
        observer.observe(video);
      }
      if(Number.isInteger(v.width) && Number.isInteger(v.height) && v.width>0 && v.height>0){
        video.width=v.width; video.height=v.height;
      }
      video.append(el('p','','Your browser does not support embedded video. Use the link below to open the demonstration.'));
      return append(figure,video,mediaCaption(v.caption||p.title,'Open video ↗',v.src));
    }
    const img=imgFor(p,true);
    if(img) {
      figure.dataset.kind='image';
      return append(figure,img,mediaCaption(p.image.caption||p.title,'View full-size image ↗',p.image.src));
    }
    return null;
  }
  function featureCard(p, i) {
    const card=el('article','feature-card');card.id='featured-'+p.id;card.dataset.id=p.id;
    const inner=el('div','feature-inner shell'), c=el('div','feature-content');
    const meta=el('div','feature-meta');
    append(meta,el('span','',p.category+' / '+p.label),el('span','',String(i+1).padStart(2,'0')+' / 03'));
    append(c,meta,el('h3','',p.title),el('p','',p.description));
    const highlights=el('div','feature-highlights');
    (p.highlights||p.stack.slice(0,3)).forEach(x=>highlights.append(el('span','',x)));
    const cta=link('View case study',projectHref(p),'button magnetic'),arrow=el('i','ui-arrow');arrow.setAttribute('aria-hidden','true');cta.append(arrow);
    c.append(highlights,cta);
    const visual=el('div','feature-visual'), shot=el('figure','feature-shot');
    const img=imgFor(p); if(img){
      const win=el('div','shot-window');win.append(img);
      shot.append(win,append(el('figcaption'),el('span','',p.image.caption||p.title),el('i','ui-arrow')));
      const a=link('',projectHref(p),'visual-link');a.setAttribute('aria-label','Open '+p.title+' case study');a.append(shot);visual.append(a);
      // Small, damped perspective on the real screenshot; never applied to face.
      if(matchMedia('(hover:hover) and (pointer:fine)').matches){
        visual.addEventListener('pointermove',e=>{
          if(noMotion()||innerWidth<=820)return;
          const r=visual.getBoundingClientRect();
          shot.style.setProperty('--tilt-x',(-(e.clientY-r.top-r.height/2)/r.height*4)+'deg');
          shot.style.setProperty('--tilt-y',((e.clientX-r.left-r.width/2)/r.width*5)+'deg');
        });
        visual.addEventListener('pointerleave',()=>{shot.style.setProperty('--tilt-x','0deg');shot.style.setProperty('--tilt-y','0deg');});
      }
    }
    append(card,el('div','feature-stage-line'),append(inner,c,visual));return card;
  }
  function smallCard(p) {
    const a=link('',projectHref(p),'project-card');a.dataset.id=p.id;a.dataset.category=p.category;a.dataset.flipId=p.id;
    a.setAttribute('aria-label','Open '+p.title+' case study');
    const thumb=el('div','archive-thumb lab-media'), media=el('div','lab-media-content');
    let img=imgFor(p);
    if(!img&&p.video&&validImage(p.video.poster)){
      img=el('img');img.src=p.video.poster;img.loading='lazy';img.decoding='async';img.alt='';
      thumb.classList.add('has-video');
    }
    if(img){
      img.alt='';media.append(img);a.dataset.preview=img.src;a.dataset.previewCaption=p.image?.caption||p.video?.title||p.title;
      if(p.video)thumb.append(el('span','lab-video-label','Video demonstration'));
    }else{
      thumb.classList.add('text-only');
      // Only the existing project designation is used as an editorial cover.
      media.append(el('span','lab-cover-label',p.label));
    }
    thumb.append(media);
    const copy=el('div','lab-card-copy'), detail=el('div','card-detail'),stack=el('div','card-stack');
    p.stack.slice(0,3).forEach(x=>stack.append(el('span','',x)));
    append(detail,el('span','card-category',p.category),stack);
    const heading=append(el('div','lab-card-heading'),el('h3','',p.title),el('span','card-arrow'));
    append(copy,detail,heading);
    return append(a,thumb,copy);
  }
  function archivePreview(){
    const grid=$('#project-grid'), preview=$('#hover-preview');
    if(!grid||!preview||!matchMedia('(pointer:fine) and (hover:hover)').matches)return;
    const image=$('img',preview),caption=$('span',preview);
    let current=null,frame=0,x=0,y=0,tx=0,ty=0;
    function hide(){
      current=null;cancelAnimationFrame(frame);frame=0;preview.classList.remove('show');preview.hidden=true;
    }
    function animate(){
      if(!current||noMotion()||innerWidth<=820){hide();return;}
      x+=(tx-x)*.19;y+=(ty-y)*.19;
      preview.style.setProperty('--hover-x',x+'px');preview.style.setProperty('--hover-y',y+'px');
      frame=(Math.abs(tx-x)+Math.abs(ty-y)>1)?requestAnimationFrame(animate):0;
    }
    grid.addEventListener('pointermove',e=>{
      const row=e.target.closest('.project-card');
      if(grid.dataset.view!=='index'||!row||!row.dataset.preview||noMotion()||innerWidth<=820){hide();return;}
      const fresh=current!==row;
      if(fresh){current=row;image.src=row.dataset.preview;caption.textContent=row.dataset.previewCaption;preview.hidden=false;}
      const w=preview.offsetWidth,h=preview.offsetHeight;
      tx=Math.max(8,Math.min(innerWidth-w-12,e.clientX+24));
      ty=Math.max(85,Math.min(innerHeight-h-12,e.clientY-h*.45));
      if(fresh){x=tx;y=ty;preview.classList.add('show');}
      if(!frame)frame=requestAnimationFrame(animate);
    });
    grid.addEventListener('pointerleave',hide);
    grid.addEventListener('focusin',hide);
    addEventListener('scroll',hide,{passive:true});addEventListener('resize',hide);
    $('#motion')?.addEventListener('click',hide);reduced.addEventListener('change',hide);
  }
  function initArchive(projects) {
    const grid=$('#project-grid'), filters=$('#filters'), search=$('#search'), sort=$('#sort'), more=$('#more');
    let category='All', expanded=false;
    const galleryButton=$('#view-gallery'),indexButton=$('#view-index');
    let view=recall('lc-lab-view')==='index'?'index':'gallery';
    function setView(next,animate=false){
      if(animate&&next===view)return;
      const state=animate?motionEngine?.beforeArchive(grid):null;
      view=next;grid.dataset.view=view;
      galleryButton?.classList.toggle('active',view==='gallery');galleryButton?.setAttribute('aria-pressed',String(view==='gallery'));
      indexButton?.classList.toggle('active',view==='index');indexButton?.setAttribute('aria-pressed',String(view==='index'));
      $('#hover-preview')?.classList.remove('show');if($('#hover-preview'))$('#hover-preview').hidden=true;
      if(animate){store('lc-lab-view',view);try{motionEngine?.afterArchive(grid,state);}catch(_){}}
    }
    galleryButton?.addEventListener('click',()=>setView('gallery',true));
    indexButton?.addEventListener('click',()=>setView('index',true));
    setView(view);
    const rowById=new Map();
    const categories=['All',...new Set(projects.map(p=>p.category))];
    categories.forEach(x=>{
      const b=el('button','filter',x);b.type='button';b.dataset.category=x;b.setAttribute('aria-pressed',String(x==='All'));if(x==='All')b.classList.add('active');
      b.addEventListener('click',()=>{category=x;expanded=false;render();});filters.append(b);
    });
    function render() {
      const term=search.value.trim().toLowerCase();
      const result=projects.filter(p=>(category==='All'||p.category===category)&&[p.title,p.category,p.label,p.description,...p.stack].join(' ').toLowerCase().includes(term));
      if(sort.value==='az')result.sort((a,b)=>a.title.localeCompare(b.title));if(sort.value==='za')result.sort((a,b)=>b.title.localeCompare(a.title));
      const shown = expanded ? result : result.slice(0,9);
      $('#hover-preview')?.classList.remove('show');if($('#hover-preview'))$('#hover-preview').hidden=true;const oldState=motionEngine?.beforeArchive(grid);
      grid.replaceChildren(...shown.map(p=>{if(!rowById.has(p.id))rowById.set(p.id,smallCard(p));return rowById.get(p.id);}));
      try{motionEngine?.afterArchive(grid,oldState);}catch(_){}if(!shown.length)grid.append(el('p','lab-empty','No matching projects. Try a different search or category.'));
      $('#result-count').textContent=shown.length+' of '+result.length+' project'+(result.length===1?'':'s')+(term?' matching your search':'');
      more.hidden=result.length<=9;more.textContent=expanded?'Show fewer projects ↑':'Show all '+result.length+' projects ↓';
      $$('.filter',filters).forEach(b=>{const active=b.dataset.category===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    }
    search.addEventListener('input',()=>{expanded=false;render();});sort.addEventListener('change',render);
    more.addEventListener('click',()=>{expanded=!expanded;render();if(!expanded)$('#archive').scrollIntoView({block:'start'});});
    render();
  }
  // A single scroll-driven motion clock. Native input stays entirely in control.
  // Read geometry together, then write transforms; there is no permanent render loop.
  function trackScroll() {
    const cards=$$('.feature-card'), links=$$('#feature-nav a');
    const sections=$$('#nav a').map(a=>({a,section:a.hash?$(a.hash):null})).filter(x=>x.section);
    const hero=$('#home'), portrait=$('.portrait-frame img'), statement=$('.statement'), lines=$$('.statement-line');
    const progress=$('#reading-progress'), clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    let pending=false;
    if('IntersectionObserver' in window){
      const scenes=new IntersectionObserver(entries=>{
        entries.forEach(e=>{if(e.isIntersecting){if(!noMotion())e.target.classList.add('scene-ready');scenes.unobserve(e.target);}});
      },{threshold:.15});
      cards.forEach(card=>scenes.observe(card));
    }
    function update(){
      pending=false;
      const vh=innerHeight, motion=!noMotion()&&innerWidth>820&&!window.LC_V5?.scrollReady;
      const rects=cards.map(card=>card.getBoundingClientRect());
      const h=hero?.getBoundingClientRect(),st=statement?.getBoundingClientRect();
      if(h)document.body.classList.toggle('hero-header',h.bottom > ($('#header')?.getBoundingClientRect().height || 76) + 12);
      const locations=sections.map(x=>x.section.getBoundingClientRect().top);
      const textRects=lines.map(line=>line.getBoundingClientRect());
      let current=-1;
      rects.forEach((r,i)=>{if(r.top<vh*.57)current=i;});
      rects.forEach((r,i)=>{
        const card=cards[i];
        if(!motion){card.style.setProperty('--copy-y','0px');card.style.setProperty('--media-y','0px');card.style.setProperty('--media-scale','1');return;}
        if(r.top>vh||r.bottom<0)return;
        const position=clamp((r.top+r.height*.5-vh*.5)/vh,-.65,.65);
        card.style.setProperty('--copy-y',(-position*38)+'px');
        card.style.setProperty('--media-y',(position*105)+'px');
        card.style.setProperty('--media-scale',(1+Math.abs(position)*.04).toFixed(3));
      });
      if(h&&portrait){
        const amount=motion?clamp(-h.top*.12,0,40):0;
        hero.style.setProperty('--name-shift',(motion?clamp(-h.top*.025,0,12):0)+'px');
        portrait.style.setProperty('--portrait-y',amount+'px');
        portrait.style.setProperty('--portrait-scale',motion?(1+amount/850).toFixed(3):'1');
      }
      if(st&&!window.LC_V5?.scrollReady){
        const p=clamp((vh-st.top)/(vh+st.height),0,1);
        lines.forEach((l,i)=>{
          const reveal=motion?clamp((vh*.91-textRects[i].top)/(vh*.33),0,1):1;
          const eased=1-Math.pow(1-reveal,3);
          l.style.setProperty('--statement-x',(motion?(p-.5)*(i===1?-1:1)*(i===2?45:64):0)+'px');
          l.style.setProperty('--statement-y',((1-eased)*105)+'%');
        });
      }
      links.forEach((a,i)=>{const active=i===Math.max(0,current);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
      const start=rects[0],end=rects[rects.length-1];
      if(start&&end&&$('#feature-progress')){
        const t=clamp((vh*.6-start.top)/Math.max(1,end.bottom-start.top),0,1);
        $('#feature-progress').style.transform='scaleX('+t+')';
      }
      if(progress)progress.style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-vh),0,1)+')';
      let active=-1;locations.forEach((top,i)=>{if(top<=vh*.33)active=i;});
      sections.forEach(({a},i)=>{a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
    }
    function request(){if(!pending){pending=true;requestAnimationFrame(update);}}
    addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
    $('#motion')?.addEventListener('click',request);reduced.addEventListener('change',request);
    update();
  }
  function renderHome(projects) {
    $('#count').textContent=projects.length;
    const featured=projects.filter(p=>p.featured);
    $('#featured').replaceChildren(...featured.map(featureCard));
    $('#feature-nav').replaceChildren(...featured.map(p=>link(p.title,'#featured-'+p.id)));
    initArchive(projects);archivePreview();revealAll();trackScroll();try{motionEngine?.onProjects();}catch(_){}
    // The initial hash may be positioned before the asynchronously loaded
    // project sections have their final height. Re-anchor after rendering.
    const initialHash=location.hash, initialTarget=initialHash ? document.getElementById(initialHash.slice(1)) : null;
    if(initialTarget && initialHash!=='#home'){
      requestAnimationFrame(()=>{
        if(location.hash===initialHash)initialTarget.scrollIntoView({behavior:'instant',block:'start'});
      });
    }
  }
  function renderCase(projects) {
    const root=$('#case-content'), id=new URLSearchParams(location.search).get('id'), p=projects.find(x=>x.id===id);
    if(!p) {
      document.title='Project not found — Likith Charan';
      root.replaceChildren(el('h1','resume-title','Project not found'),el('p','','This project is not in the current archive.'),link('Browse projects ↗','index.html#archive','button primary'));return;
    }
    document.title=p.title+' — Likith Charan';
    const head=el('section','case-hero'),copy=el('div'),stack=el('div','case-stack');
    p.stack.forEach(x=>stack.append(el('span','',x)));
    append(copy,el('p','eyebrow',p.category+' / '+p.label),el('h1','',p.title),el('p','case-description',p.description),stack);
    const actions=el('div','case-actions');
    if(safeExternal(p.live))actions.append(link('Live demo ↗',p.live,'button primary',true));
    if(safeRepo(p.repo))actions.append(link('View GitHub repository ↗',p.repo,'button '+(p.live?'secondary':'primary'),true));
    if(p.deployment && safeExternal(p.deployment.url))actions.append(link(p.deployment.label+' ↗',p.deployment.url,'button secondary',true));
    if(actions.children.length)copy.append(actions);
    else copy.append(el('p','small muted','Repository not currently linked.'));
    const media=caseMedia(p);head.append(copy);if(media)head.append(media);else head.classList.add('no-media');
    const info=el('section','case-info');
    [['The problem',p.problem],['The approach',p.approach],['My contribution',p.contribution]].forEach(([title,body])=>info.append(append(el('article'),el('h2','',title),el('p','',body))));
    const list=el('ul');p.features.forEach(x=>list.append(el('li','',x)));info.append(append(el('article'),el('h2','','Key features'),list));
    const pos=projects.indexOf(p), nav=el('nav','case-nav');nav.setAttribute('aria-label','More projects');
    if(pos>0)nav.append(link('← '+projects[pos-1].title,projectHref(projects[pos-1])));
    else nav.append(link('← All projects','index.html#archive'));
    if(pos<projects.length-1)nav.append(link(projects[pos+1].title+' →',projectHref(projects[pos+1])));
    else nav.append(link('All projects →','index.html#archive'));
    root.replaceChildren(head,info,nav);
  }
  if($('#featured')||$('#case-content')){
    loadProjects().then(projects=>{if($('#featured'))renderHome(projects);else renderCase(projects);}).catch(()=>{
      const root=$('#featured')||$('#case-content');root.replaceChildren(append(el('div'),el('p','','Project data is currently unavailable. Use the local HTTP preview or visit GitHub.'),link('Open GitHub ↗','https://github.com/likithakl357-dev','inline-link',true)));
    });
  }
  $('#github-refresh')?.addEventListener('click',async e=>{
    const b=e.currentTarget, info=$('#github-info');b.disabled=true;info.textContent='Loading public GitHub stats…';
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),6500);
    try{
      const r=await fetch('https://api.github.com/users/likithakl357-dev',{signal:controller.signal});
      if(!r.ok)throw new Error('Unavailable');
      const data=await r.json();if(!Number.isInteger(data.public_repos)||!Number.isInteger(data.followers))throw new Error('Invalid data');
      info.textContent=data.public_repos+' public repositories · '+data.followers+' followers (live from GitHub).';
    }catch(_){info.textContent='GitHub stats are unavailable right now. You can still open my public profile.';}
    finally{clearTimeout(timer);b.disabled=false;}
  });
  $('#contact-form')?.addEventListener('submit',e=>{
    e.preventDefault();const name=$('#name').value.trim(),email=$('#email').value.trim(),message=$('#message').value.trim();
    if(!name||!email||!message){$('#contact-status').textContent='Please complete all three fields.';return;}
    const subject=encodeURIComponent('Portfolio enquiry from '+name),body=encodeURIComponent(message+'\n\nFrom: '+name+'\nEmail: '+email);
    $('#contact-status').textContent='Email draft requested. If an email app did not open, email me directly at likithakl357@gmail.com.';
    location.href='mailto:likithakl357@gmail.com?subject='+subject+'&body='+body;
  });
  $('#print-resume')?.addEventListener('click',()=>print());
})();
