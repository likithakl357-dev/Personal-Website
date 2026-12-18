/* V5 motion director. Offline GSAP, ScrollTrigger, SplitText, Flip and Lenis.
   The content controller owns focus, timeout, menu and storage. This file owns
   animation only, so missing libraries cannot block the actual portfolio. */
(() => {
  'use strict';
  const G=window.gsap, ST=window.ScrollTrigger, SP=window.SplitText, FL=window.Flip;
  const root=document.documentElement, $=(x,scope=document)=>scope.querySelector(x),
    $$=(x,scope=document)=>Array.from(scope.querySelectorAll(x));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const desktop=matchMedia('(min-width: 821px)');
  const disallowed=()=>reduced.matches||root.dataset.motion==='reduced';
  if(!G||!ST||!$('#home')) return;
  G.registerPlugin(ST,...[SP,FL].filter(Boolean));
  root.classList.add('v5-engine');
  let introTimeline,exitTimeline,heroTimeline,splitters=[],scrollContext,lenis,
    started=false,projectsReady=false,refreshTimer,
    heroRunning=false,entrancePlaying=false,flipAnimation,archiveObserver;
  let archiveSeen=new WeakSet();
  const engine={scrollReady:false,versions:{gsap:G.version,scrollTrigger:ST.version,splitText:SP?.version,flip:FL?.version}};
  window.LC_V5=engine;
  function clearHero(){
    heroTimeline?.kill();heroTimeline=null;
    splitters.forEach(s=>{try{s.revert()}catch(_){}});splitters=[];
    G.set($$('.hero-name-word,.name-prefix,.hero-location,.hero-topline,.hero-details .hero-enter-item,.hero-foot,.portrait-frame,.portrait-image-stack,.portrait-frame img'),{clearProps:'transform,opacity,visibility,clipPath'});
    heroRunning=false;
  }
  function heroEntrance(){
    clearHero();if(disallowed())return;
    heroRunning=true;
    const name=$$('.hero-name-word'),parts=[];
    // Split only Latin text. Tamil and Hindi greetings remain intact to preserve shaping.
    if(SP){try{name.forEach(n=>{const instance=SP.create(n,{type:'chars',aria:'none',charsClass:'hero-char'});splitters.push(instance);parts.push(instance.chars);});}catch(_){splitters.forEach(s=>s.revert());splitters=[];parts.length=0;}}
    if(!parts.length)parts.push(...name.map(n=>[n]));
    heroTimeline=G.timeline({defaults:{ease:'power4.out'},onComplete:clearHero});
    heroTimeline.fromTo('.portrait-frame',{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.12},0)
      .fromTo('.portrait-image-stack',{scale:1.045,transformOrigin:'50% 15%'},{scale:1,duration:1.35},0)
      .fromTo('.hero-topline',{y:18,opacity:0},{y:0,opacity:1,duration:.7},.1);
    parts.forEach((chars,i)=>heroTimeline.fromTo(chars,{yPercent:115,rotateZ:i?-5:5,opacity:0},{yPercent:0,rotateZ:0,opacity:1,stagger:.033,duration:.82},.16+i*.13));
    heroTimeline.fromTo('.hero-location',{y:13,opacity:0},{y:0,opacity:1,duration:.56},.51)
      .fromTo('.hero-details .hero-enter-item',{y:24,opacity:0},{y:0,opacity:1,duration:.7,stagger:.085},.42)
      .fromTo('.hero-foot',{y:15,opacity:0},{y:0,opacity:1,duration:.55},.64);
  }
  function introDraw(progress,phase){
    const c=$('#intro-wave'),ctx=c?.getContext('2d');
    if(!ctx)return;const w=c.width,h=c.height;
    ctx.clearRect(0,0,w,h);ctx.lineWidth=.8;ctx.strokeStyle='#526878';
    ctx.beginPath();ctx.moveTo(0,h*.53);ctx.lineTo(w,h*.53);ctx.stroke();
    ctx.lineWidth=1.6;ctx.strokeStyle='#ff9d73';ctx.beginPath();
    const end=Math.max(1,Math.round(w*progress));
    for(let x=0;x<=end;x+=2){
      const t=x/w,env=Math.exp(-Math.pow((t-.57)*4.8,2));
      const y=h*.53+Math.sin(t*Math.PI*29+phase)*env*h*.32+Math.sin(t*Math.PI*9-phase)*h*.045;
      x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();ctx.fillStyle='#ffd5bc';
    if(end<w)ctx.fillRect(end-1,h*.53-1,3,3);
  }
  engine.playEntrance=(setGreeting,done)=>{
    if(disallowed())return false;
    introTimeline?.kill();exitTimeline?.kill();clearHero();stopScroll();entrancePlaying=true;
    G.set('.intro-center',{clearProps:'transform,opacity'});G.set('.intro-language-line',{opacity:1});
    const intro=$('#intro'),word=$('#greeting'),drawState={progress:0,phase:0};
    G.set(intro,{clipPath:'inset(0 0 0 0)',y:0});
    G.set('.intro-shutter',{scaleY:0});
    G.set('.intro-aperture',{clipPath:'inset(0 100% 0 0)'});
    G.set('.intro-v5 .signal-track',{scaleX:0});
    G.set('.intro-registration',{rotate:0});
    G.set(word,{yPercent:0,opacity:1,skewY:0});
    word.classList.remove('name-final');setGreeting(0);
    introDraw(0,0);
    introTimeline=G.timeline({defaults:{ease:'power3.out'},onComplete:done});
    introTimeline.fromTo('.intro-top,.intro-bottom',{opacity:0,y:10},{opacity:1,y:0,duration:.42,stagger:.08},0)
      .fromTo(word,{yPercent:105,skewY:4,opacity:0},{yPercent:0,skewY:0,opacity:1,duration:.38},.035)
      .to(drawState,{progress:1,phase:2.5,duration:2.04,ease:'none',onUpdate:()=>introDraw(drawState.progress,drawState.phase)},0)
      .to('.intro-v5 .signal-track',{scaleX:1,duration:2.04,ease:'none'},0)
      .to('.intro-registration',{rotation:135,duration:1.95,ease:'power2.inOut'},0);
    [1,2,3].forEach((i)=>{
      const at=.42+(i-1)*.5;
      introTimeline.to(word,{yPercent:-112,skewY:-4,opacity:0,duration:.15,ease:'power2.in'},at)
        .call(()=>{setGreeting(i);word.classList.toggle('name-final',i===3);},null,at+.16)
        .fromTo(word,{yPercent:105,skewY:5,opacity:0},{yPercent:0,skewY:0,opacity:1,duration:.32},at+.17);
    });
    introTimeline.to('.intro-language-line',{opacity:.5,duration:.24},1.9);
    introTimeline.to('.intro-aperture',{clipPath:'inset(0 0 0 0)',duration:.42,ease:'power4.inOut'},2.04)
      .to('.intro-center',{xPercent:-4,opacity:0,duration:.3,ease:'power2.in'},2.10);
    // Reset only the animated center, not user focus or the application's lifecycle.
    return true;
  };
  engine.exitEntrance=(done)=>{
    introTimeline?.kill();introTimeline=null;entrancePlaying=false;
    const intro=$('#intro');
    if(disallowed()){
      exitTimeline?.kill();clearHero();G.set(intro,{clearProps:'transform,clipPath'});G.set('.intro-center',{clearProps:'transform,opacity'});G.set('.intro-language-line',{clearProps:'opacity'});done();engine.start();return;
    }
    // The curtain and portrait reveal share one coordinated handoff.
    heroEntrance();
    exitTimeline=G.timeline({defaults:{ease:'power4.inOut'},onComplete:()=>{
      G.set(intro,{clearProps:'transform,clipPath'});
      G.set('.intro-center',{clearProps:'transform,opacity'});G.set('.intro-language-line',{clearProps:'opacity'});
      G.set('.intro-v5 .intro-top,.intro-v5 .intro-bottom',{clearProps:'transform,opacity'});
      done();engine.start();
    }});
    exitTimeline.to(intro,{clipPath:'inset(0% 0% 100% 0%)',duration:.69},0)
      .to('.intro-shutter',{scaleY:.18,duration:.4},0);
  };
  // Dynamic archive layouts use their own one-shot observer. Parent cards
  // belong to Flip, while the two child layers own the entry reveal.
  function stopArchiveReveal(){
    archiveObserver?.disconnect();archiveObserver=null;
    const kids=$$('.lab-projects .archive-thumb,.lab-projects .lab-card-copy');
    G.killTweensOf(kids);
    if(kids.length)G.set(kids,{clearProps:'opacity,transform,clipPath'});
  }
  function observeArchive(){
    archiveObserver?.disconnect();archiveObserver=null;
    if(disallowed()||!started||entrancePlaying||!('IntersectionObserver' in window))return;
    const grid=$('#project-grid');
    if(!grid||grid.dataset.view!=='gallery')return;
    archiveObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        const card=entry.target;archiveObserver?.unobserve(card);
        if(archiveSeen.has(card)||disallowed())return;
        archiveSeen.add(card);
        const media=$('.archive-thumb',card),copy=$('.lab-card-copy',card);
        if(media)G.fromTo(media,{clipPath:'inset(7% 5% 5% 5% round 3px)',opacity:.78},{clipPath:'inset(0% 0% 0% 0% round 3px)',opacity:1,duration:.72,ease:'power3.out',clearProps:'clipPath,opacity'});
        if(copy)G.fromTo(copy,{y:14,opacity:.7},{y:0,opacity:1,duration:.56,ease:'power3.out',delay:.09,clearProps:'transform,opacity'});
      });
    },{threshold:.12,rootMargin:'0px 0px -12px 0px'});
    $$('.project-card',grid).forEach(card=>{if(!archiveSeen.has(card))archiveObserver.observe(card);});
  }
  function stopScroll(){
    engine.scrollReady=false;
    root.classList.remove('v54-scroll');
    try{scrollContext?.revert()}catch(_){}scrollContext=null;
    stopArchiveReveal();
    if(lenis){G.ticker.remove(lenisTick);lenis.destroy();lenis=null;}
  }
  function lenisTick(time){lenis?.raf(time*1000);}
  function createScroll(){
    stopScroll();if(disallowed()||!started||entrancePlaying)return;
    root.classList.add('v54-scroll');
    scrollContext=G.context(()=>{
      if(desktop.matches){
        // Preserve the approved hero at rest; give the portrait and name
        // explicitly different travel distances only after scrolling begins.
        G.to('.hero-nameplate',{y:-46,x:0,ease:'none',scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.6}});
        G.to('.hero-details',{y:-24,opacity:1,ease:'none',scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.55}});
        G.to('.hero-topline',{y:-18,ease:'none',scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.55}});
        G.to('.portrait-moving',{yPercent:3,scale:1.065,ease:'none',transformOrigin:'50% 20%',scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.65}});
      }
      // Section titles get a restrained foreground wipe. No clones or
      // duplicate hidden text, and the base page remains visible without JS.
      $$('.work-heading h2,.archive-head h2,.about-grid h2,.section-heading h2,.contact-left h2,.skills-heading h3').forEach(title=>{
        G.fromTo(title,{y:22,clipPath:'inset(0% 0% 18% 0%)',opacity:.72},{y:0,clipPath:'inset(0% 0% 0% 0%)',opacity:1,duration:.72,ease:'power3.out',immediateRender:false,
          scrollTrigger:{trigger:title,start:'top 91%',toggleActions:'play none none none',once:true}});
      });
      // Stagger individual content inside each existing reveal area; focusable
      // parent elements and links never get hidden or trapped.
      $$('.facts,.skills-list,.services>div,.timeline').forEach(group=>{
        const items=[...group.children];
        if(items.length)G.fromTo(items,{y:12,opacity:.78},{y:0,opacity:1,stagger:.075,duration:.55,clearProps:'transform,opacity',ease:'power3.out',immediateRender:false,
          scrollTrigger:{trigger:group,start:'top 89%',toggleActions:'play none none none',once:true}});
      });
      if(projectsReady){
        $$('.feature-card').forEach(card=>{
          const shot=$('.feature-shot',card),img=$('.shot-window img',card),title=$('.feature-content h3',card);
          const copy=$$('.feature-meta,.feature-content>p,.feature-highlights',card),line=$('.feature-stage-line',card);
          if(shot)G.fromTo(shot,{clipPath:'inset(8% 7% 15% 7%)',opacity:.66},{clipPath:'inset(0% 0% 0% 0%)',opacity:1,ease:'none',
            scrollTrigger:{trigger:card,start:'top 95%',end:'top 34%',scrub:.65,invalidateOnRefresh:true}});
          if(img&&desktop.matches)G.fromTo(img,{scale:1.075},{scale:1,ease:'none',
            scrollTrigger:{trigger:card,start:'top 90%',end:'top 26%',scrub:.7,invalidateOnRefresh:true}});
          if(title)G.fromTo(title,{clipPath:'inset(0% 0% 24% 0%)',y:24,opacity:.68},{clipPath:'inset(0% 0% 0% 0%)',y:0,opacity:1,ease:'power2.out',
            scrollTrigger:{trigger:card,start:'top 93%',end:'top 48%',scrub:.45,invalidateOnRefresh:true}});
          if(copy.length)G.fromTo(copy,{y:12,opacity:.76},{y:0,opacity:1,stagger:.075,duration:.65,clearProps:'transform,opacity',ease:'power3.out',immediateRender:false,
            scrollTrigger:{trigger:card,start:'top 73%',toggleActions:'play none none none',once:true}});
          if(line)G.fromTo(line,{scaleX:0,transformOrigin:'left center'},{scaleX:1,ease:'none',scrollTrigger:{trigger:card,start:'top 95%',end:'top 40%',scrub:.4}});
          if(desktop.matches){
            const visual=$('.feature-visual',card);
            if(visual)G.fromTo(visual,{y:42},{y:-37,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:.65}});
          }
        });
      }
    },$('#main'));
    engine.scrollReady=true;
    observeArchive();
    if(desktop.matches&&fine.matches&&window.Lenis){
      // Lenis smooths wheel only. Anchors, touch, keyboard and scrollbar remain native.
      try{lenis=new window.Lenis({autoRaf:false,lerp:.115,smoothWheel:true,syncTouch:false,anchors:{offset:-88},stopInertiaOnNavigate:true});
        lenis.on('scroll',ST.update);G.ticker.add(lenisTick);
      }catch(_){lenis=null;}
    }
    ST.refresh();
  }
  function refreshSoon(){clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{if(started&&!disallowed())ST.refresh();},150);}
  engine.start=()=>{
    if(!started){
      started=true;
      addEventListener('resize',refreshSoon,{passive:true});
      if(document.fonts)document.fonts.ready.then(refreshSoon);
    }
    createScroll();
  };
  engine.onProjects=()=>{projectsReady=true;if(started&&!entrancePlaying)createScroll();};
  engine.onMotion=()=>{
    if(disallowed()){
      introTimeline?.kill();exitTimeline?.kill();clearHero();stopScroll();
      flipAnimation?.progress(1);flipAnimation=null;
    }else if(started&&!entrancePlaying){createScroll();}
  };
  desktop.addEventListener('change',()=>{if(started&&!entrancePlaying)createScroll();});
  fine.addEventListener('change',()=>{if(started&&!entrancePlaying)createScroll();});
  engine.beforeArchive=(grid)=>{
    stopArchiveReveal();
    if(!FL||disallowed())return null;
    flipAnimation?.progress(1);flipAnimation=null;
    const rows=$$('.project-card',grid);return rows.length?FL.getState(rows):null;
  };
  engine.afterArchive=(grid,state)=>{
    if(disallowed())return;
    const rows=$$('.project-card',grid);
    if(FL&&state&&rows.length)flipAnimation=FL.from(state,{targets:rows,duration:.48,ease:'power3.inOut',absolute:false,prune:true,stagger:.014});
    observeArchive();refreshSoon();
  };
})();
