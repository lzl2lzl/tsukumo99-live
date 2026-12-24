(function(){
  "use strict";
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function makeLoader(){
    var el=document.createElement("div");
    el.className="page-loader";
    el.setAttribute("aria-hidden","true");
    el.innerHTML='<div class="page-loader__fx" aria-hidden="true"><span class="page-loader__beam b1"></span><span class="page-loader__beam b2"></span><span class="page-loader__beam b3"></span><span class="page-loader__glow"></span></div><svg class="page-loader__word" viewBox="70 -6 620 292" fill="none" aria-hidden="true"><g transform="translate(40,70)"><g transform="skewX(-13)" stroke="#fff4f7" stroke-width="46" stroke-linecap="butt" stroke-linejoin="miter" fill="none"><path class="page-loader__draw" pathLength="1" d="M104 194 L104 0 C224 0 258 58 258 97 C258 136 224 194 104 194"></path><path class="page-loader__draw" pathLength="1" d="M300 76 L300 194" style="animation-delay:.2s"></path><path class="page-loader__draw" pathLength="1" d="M356 18 L508 18 L366 194 L520 194" style="animation-delay:.35s"></path></g><rect class="page-loader__pop" x="262" y="30" width="46" height="46" transform="rotate(45 285 53) skewX(-13)" fill="#fff4f7" style="animation-delay:.55s"></rect><g class="page-loader__pop" transform="skewX(-13) rotate(12 512 -22)" fill="#fff4f7" style="animation-delay:.68s"><rect x="470" y="-64" width="84" height="84" rx="16" fill="none" stroke="#fff4f7" stroke-width="11"></rect><circle cx="491" cy="-43" r="8"></circle><circle cx="533" cy="-43" r="8"></circle><circle cx="512" cy="-22" r="8"></circle><circle cx="491" cy="-1" r="8"></circle><circle cx="533" cy="-1" r="8"></circle></g></g></svg><div class="page-loader__gate"><b>请复制链接，用浏览器打开</b><span>Copy the link &amp; open it in your browser</span></div>';
    return el;
  }
  if(!window.frameElement?.classList.contains("site-page")){
    var loader=makeLoader();
    document.body.prepend(loader);
    window.setTimeout(function(){loader.classList.add("is-leaving");window.setTimeout(function(){loader.remove();},reduce?170:420);},reduce?80:800);
  }

  var embedded=window.frameElement?.classList.contains("site-page");
  var conserveData=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType);

  // The site mix has its own levels so the standalone LIVE samples stay unchanged.
  var interactionSoundLayers={
    core:{src:"assets/audio/site-tap.mp3"},
    bubble:{src:"assets/audio/site-light.mp3"},
    violet:{src:"assets/audio/site-return.mp3"}
  };
  // Keep one audio element alive while the standalone HTML pages change.
  var player=embedded
    ? window.parent.DiZPlayer : createPlayer();
  window.DiZPlayer=player;
  function createPlayer(){
    var music=window.DiZMusic||new Audio();
    music.preload=conserveData?"none":"metadata";
    music.loop=true;
    music.volume=.35;
    // Match the page's early request when data saver skips preloading.
    if(!music.src)music.src="assets/audio/site-bgm.mp3?v=thukumo-original";
    var state={
      music:music,muted:true,musicEnabled:false,released:false,position:null,
      render:null,navigate:navigate,connectLights:connectLights
    };
    function connectLights(){
      if(reduce||location.protocol==="file:"||!window.AudioContext)return;
      try{
        if(!state.context){
          var context=new AudioContext();
          var analyser=context.createAnalyser();
          analyser.fftSize=1024;
          var source=context.createMediaElementSource(music);
          source.connect(context.destination);
          source.connect(analyser);
          state.context=context;
          state.analyser=analyser;
          state.samples=new Float32Array(analyser.fftSize);
        }
        if(state.context.state==="suspended"||state.context.state==="interrupted")state.context.resume().catch(function(){});
      }catch(error){
        // Keep native audio and timed sweeps when analysis is unavailable.
      }
    }
    var frame=null;
    var sections=new Map();
    function pagePath(path){return path.replace(/\/$/,"/index.html");}
    var initialPath=pagePath(location.pathname);
    var pending=null;
    var preparing=null;
    function sectionFrame(url){
      var el=document.createElement("iframe");
      el.className="site-page";
      el.dataset.path=url.pathname;
      el.hidden=true;
      el.title=document.title;
      el.src=url.href;
      return el;
    }
    state.isLoading=function(){
      return !!(pending||preparing||(!music.paused&&!music.error&&music.readyState<3));
    };
    // Warm the News and Goods lists only. Never preload a checkout.
    state.prepareSection=function(url){
      if(state.isLoading()||sections.has(url.pathname)||initialPath===url.pathname||document.hidden)return;
      var el=sectionFrame(url);
      preparing=el;
      function prepared(){
        el.removeEventListener("dizready",prepared);
        el.removeEventListener("load",prepared);
        if(preparing!==el)return;
        preparing=null;
        if(el.contentDocument?.querySelector(".sound-toggle")&&el.contentWindow.DiZLanguage){
          sections.set(url.pathname,el);
        }else el.remove();
      }
      el.addEventListener("dizready",prepared);
      el.addEventListener("load",prepared);
      document.body.append(el);
    };
    var initialTitle=document.title;
    var initialLanguage=window.DiZLanguage.get();
    var initialScroll=0;
    var navigationId=0;

    function showPage(url,push){
      if(push&&pending&&pending.src===url.href)return;
      var request=++navigationId;
      var language=url.searchParams.get("lang")||window.DiZLanguage.get();
      var path=pagePath(url.pathname);
      if(pending){
        document.documentElement.removeAttribute("aria-busy");
        pending.remove();
        pending=null;
      }
      var reusable=/\/(index|news|ticket|profile|shop)\.html$/.test(path);
      var useInitial=reusable&&path===initialPath&&language===initialLanguage;
      var next=useInitial?null:sections.get(path);
      if(next&&next.contentWindow.DiZLanguage.get()!==language){
        sections.delete(path);
        if(next!==frame)next.remove();
        next=null;
      }

      function activate(){
        if(request!==navigationId)return;
        if(push&&url.href!==location.href)history.pushState(null,"",url.href);
        var page=next?next.contentDocument:document;
        var view=next?next.contentWindow:window;
        if(!frame)initialScroll=window.scrollY;
        if(frame&&frame!==next){
          if(sections.get(frame.dataset.path)===frame)frame.hidden=true;
          else frame.remove();
        }
        frame=next;
        document.body.classList.toggle("music-host",!!next);
        document.body.classList.remove("menu-open");
        if(next){
          next.hidden=false;
          document.title=next.title=page.title;
          next.focus();
        }else{
          document.title=initialTitle;
          window.scrollTo(0,initialScroll);
        }
        state.sound=page.querySelector(".sound-toggle");
        state.lights.classList.toggle("hero-stage",!!page.querySelector("#hero"));
        state.language=view.DiZLanguage.get();
        document.documentElement.lang=page.documentElement.lang;
        state.render();
        if(push&&url.hash==="#hero"&&page.getElementById("hero"))view.scrollTo({top:0,behavior:"instant"});
        view.dispatchEvent(new view.CustomEvent("dizsectionshow",{detail:{viaLink:!!push}}));
      }

      if(useInitial||next){
        activate();
        return;
      }
      if(preparing){
        if(preparing.src===url.href)next=preparing;
        else preparing.remove();
        preparing=null;
      }
      if(!next)next=sectionFrame(url);
      pending=next;
      document.documentElement.setAttribute("aria-busy","true");
      function ready(){
        next.onload=null;
        next.removeEventListener("dizready",ready);
        if(pending===next)pending=null;
        if(request!==navigationId){
          next.remove();
          return;
        }
        document.documentElement.removeAttribute("aria-busy");
        if(!next.contentWindow.DiZLanguage||!next.contentDocument.querySelector(".sound-toggle")){
          next.remove();
          location.replace(url.href);
          return;
        }
        if(reusable)sections.set(path,next);
        activate();
      };
      // A section can be used once its scripts have run. Images need not block it.
      next.addEventListener("dizready",ready);
      next.onload=ready;
      if(!next.isConnected)document.body.append(next);
    }
    function navigate(href){
      var url=new URL(href,location.href);
      if(url.protocol==="file:"||url.origin!==location.origin||
         !/\/(index|profile|news|ticket|shop|product|checkout)\.html$/.test(url.pathname)){
        location.assign(url.href);
        return;
      }
      if(!frame)initialLanguage=window.DiZLanguage.get();
      showPage(url,true);
    }
    window.addEventListener("popstate",function(){
      if(frame||pending||pagePath(location.pathname)!==initialPath)showPage(new URL(location.href));
    });
    function update(){
      if(state.render)state.render();
    }
    music.addEventListener("waiting",update);
    music.addEventListener("playing",update);
    music.addEventListener("pause",update);
    music.addEventListener("error",update);
    return state;
  }
  window.DiZNavigate=function(href){
    stopInteractionSound();
    player.navigate(new URL(href,location.href).href);
  };
  var activeSound=null;
  function rewindSound(audio){
    try{audio.pause();}catch(error){}
    try{if(audio.readyState>0)audio.currentTime=0;}catch(error){}
  }
  function stopInteractionSound(){
    if(!activeSound)return;
    rewindSound(activeSound);
    activeSound=null;
  }
  window.DiZPlayInteractionSound=function(name){
    if(player.muted)return;
    try{
      var layer=interactionSoundLayers[name];
      if(!layer.audio){
        layer.audio=new Audio(layer.src);
        layer.audio.preload="auto";
      }
      if(activeSound&&activeSound!==layer.audio)rewindSound(activeSound);
      activeSound=layer.audio;
      rewindSound(activeSound);
      var promise=activeSound.play();
      if(promise&&typeof promise.catch==="function")promise.catch(function(){});
    }catch(error){}
  };
  document.addEventListener("visibilitychange",function(){
    if(document.hidden)stopInteractionSound();
  });

  (function initAudioControls(){
    var burger=document.querySelector(".topbar #burger");
    if(!burger)return;
    var music=player.music;
    var labels={
      cn:["取消全局静音","全局静音","播放音乐","暂停音乐","音乐加载失败，点击重试"],
      jp:["ミュート解除","すべて消音","音楽を再生","音楽を一時停止","再試行"],
      en:["Unmute all sounds","Mute all sounds","Play music","Pause music","Retry music"]
    };
    var sound=document.createElement("button");
    sound.type="button";
    sound.className="sound-toggle";
    sound.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="muted" d="M16 9l6 6m0-6-6 6"/><path class="audible" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg>';
    burger.before(sound);
    if(!player.deck){
      player.sound=sound;
      player.language=window.DiZLanguage.get();
    }
    sound.addEventListener("click",function(){
      stopInteractionSound();
      player.toggleMute();
    });
    document.addEventListener("dizlanguagechange",function(){
      player.language=window.DiZLanguage.get();
      player.render();
      if(window.frameElement?.classList.contains("site-page")){
        window.parent.history.replaceState(null,"",location.href);
        window.parent.document.documentElement.lang=document.documentElement.lang;
      }
    });
    if(player.deck)return;

    var deck=document.createElement("button");
    deck.type="button";
    deck.className="music-disc";
    deck.innerHTML='<span class="record"></span><span class="disc-symbol"></span>';
    var lights=document.createElement("div");
    lights.className="concert-lights";
    lights.classList.toggle("hero-stage",!!document.querySelector("#hero"));
    lights.addEventListener("animationend",function(event){
      if(event.animationName==="stage-respond")lights.classList.remove("cheering");
    });
    lights.setAttribute("aria-hidden","true");
    lights.innerHTML='<i></i><i></i><i></i><i></i><i></i><i></i>';
    player.deck=deck;
    player.lights=lights;
    document.body.append(lights,deck);

    function label(control,text){
      control.title=text;
      control.setAttribute("aria-label",text);
    }
    function render(){
      var copy=labels[player.language]||labels.cn;
      var playing=!music.paused&&!music.error;
      label(player.sound,copy[player.muted?0:1]);
      player.sound.dataset.enabled=String(!player.muted);
      label(deck,copy[music.error?4:playing?3:2]);
      deck.classList.toggle("playing",playing);
      deck.classList.toggle("buffering",playing&&music.readyState<3);
      deck.classList.toggle("failed",!!music.error);
      lights.classList.toggle("on",player.musicEnabled&&!music.error);
      if(playing&&music.readyState>=3&&!reduce&&!lightFrame)lightFrame=requestAnimationFrame(pulse);
    }
    var lightFrame=0,lastPulse=0;
    var intensity=0;
    var recentPeak=.08;
    function pulse(now){
      lightFrame=0;
      if(music.paused||music.error||music.readyState<3||!lights.isConnected)return;
      if(!player.analyser)return;
      if(now-lastPulse>=32){
        lastPulse=now;
        var samples=player.samples;
        player.analyser.getFloatTimeDomainData(samples);
        var power=0;
        for(var i=0;i<samples.length;i++)power+=samples[i]*samples[i];
        var level=Math.sqrt(power/samples.length);
        recentPeak=Math.max(.01,level,recentPeak*.992);
        var target=Math.pow(level/recentPeak,2);
        intensity+=(target-intensity)*(target > intensity ? .42 : .09);
        lights.style.opacity=String(.42+intensity*.58);
      }
      lightFrame=requestAnimationFrame(pulse);
    }
    // Retry once only when playback is requested and no data has arrived for 8s.
    var stallTimer=0,retried=false;
    function clearStall(){
      clearTimeout(stallTimer);
      stallTimer=0;
    }
    function watchBuffer(){
      clearStall();
      if(retried||player.muted||!player.musicEnabled||music.paused||music.error||music.readyState>=3)return;
      stallTimer=setTimeout(function(){
        if(player.muted||!player.musicEnabled||music.paused||music.readyState>=3)return;
        retried=true;
        restartStream();
        music.play().catch(render);
      },8000);
    }
    function restartStream(){
      var position=music.currentTime;
      music.load();
      if(position>0)music.currentTime=position;
    }
    music.addEventListener("waiting",watchBuffer);
    music.addEventListener("progress",function(){if(stallTimer)watchBuffer();});
    music.addEventListener("playing",clearStall);
    music.addEventListener("pause",clearStall);
    music.addEventListener("error",clearStall);
    function play(){
      retried=false;
      if(music.error)restartStream();
      player.musicEnabled=true;
      player.connectLights();
      music.play().catch(render);
      watchBuffer();
      render();
    }
    function unmute(){
      player.muted=false;
      if(!player.released){
        player.released=true;
        player.musicEnabled=true;
        deck.classList.add("release");
      }
      if(player.musicEnabled)play();
    }
    player.toggleMute=function(){
      if(player.muted)unmute();
      else{
        player.muted=true;
        music.pause();
      }
      render();
    };

    var drag=null;
    var moved=false;
    var trail=null;
    var points=[];
    var lifetime=380;
    // Smooth adjacent samples with midpoint quadratics. Fill each ribbon once
    // so overlapping line caps never form bright dots along the gesture.
    function trailEdges(now){
      var edges=[];
      var first=points[0];
      var x=first.x,y=first.y,time=first.time;
      for(var i=1;i<points.length;i++){
        var control=points[i-1],next=points[i];
        var end=i===points.length-1?next:{
          x:(control.x+next.x)/2,y:(control.y+next.y)/2,time:(control.time+next.time)/2
        };
        var steps=Math.max(2,Math.ceil(Math.hypot(end.x-x,end.y-y)/5));
        for(var j=0;j<=steps;j++){
          var t=j/steps,u=1-t;
          var dx=u*(control.x-x)+t*(end.x-control.x);
          var dy=u*(control.y-y)+t*(end.y-control.y);
          var length=Math.hypot(dx,dy);
          if(length<.001)continue;
          var stamp=u*u*time+2*u*t*control.time+t*t*end.time;
          var life=Math.max(0,Math.min(1,1-(now-stamp)/lifetime));
          var radius=life*life*(5+Math.min(7,next.speed*3));
          edges.push({
            x:u*u*x+2*u*t*control.x+t*t*end.x,
            y:u*u*y+2*u*t*control.y+t*t*end.y,
            nx:-dy*radius/length,ny:dx*radius/length
          });
        }
        x=end.x;y=end.y;time=end.time;
      }
      return edges;
    }
    function paintRibbon(ctx,edges,scale,color){
      ctx.beginPath();
      for(var point of edges)ctx.lineTo(point.x+point.nx*scale,point.y+point.ny*scale);
      for(var i=edges.length-1;i>=0;i--){
        var edge=edges[i];
        ctx.lineTo(edge.x-edge.nx*scale,edge.y-edge.ny*scale);
      }
      ctx.closePath();
      ctx.fillStyle=color;
      ctx.fill();
    }
    function drawTrail(now){
      var last=points[points.length-1];
      if(now-last.time>=lifetime){
        trail.remove();
        trail=null;
        points=[];
        return;
      }
      while(points.length>3&&now-points[2].time>lifetime)points.shift();
      var ctx=trail.getContext("2d");
      ctx.clearRect(0,0,innerWidth,innerHeight);
      var edges=trailEdges(now);
      ctx.globalAlpha=Math.min(1,1-(now-last.time)/lifetime);
      ctx.shadowColor="#ff003e";
      ctx.shadowBlur=18;
      paintRibbon(ctx,edges,1,"#ff003d88");
      ctx.shadowBlur=0;
      paintRibbon(ctx,edges,.44,"#ff155caa");
      paintRibbon(ctx,edges,.12,"#ffcadc");
      requestAnimationFrame(drawTrail);
    }
    function traceDisc(x,y){
      if(reduce)return;
      var now=performance.now();
      if(!trail){
        trail=document.createElement("canvas");
        trail.className="disc-trail";
        trail.setAttribute("aria-hidden","true");
        var scale=Math.min(devicePixelRatio,2);
        trail.width=innerWidth*scale;
        trail.height=innerHeight*scale;
        trail.getContext("2d").scale(scale,scale);
        document.body.insertBefore(trail,deck);
        requestAnimationFrame(drawTrail);
      }
      var prev=points[points.length-1];
      if(!prev||prev.drag!==drag){
        prev={x:drag.centerX,y:drag.centerY,time:drag.time};
        points=[prev];
      }
      var distance=Math.hypot(x-prev.x,y-prev.y);
      var speed=distance/Math.max(1,now-prev.time);
      if(prev.speed!==undefined)speed=prev.speed*.7+speed*.3;
      points.push({x:x,y:y,time:now,drag:drag,speed:speed});
      drag.centerX=x;
      drag.centerY=y;
      drag.time=now;
    }
    function place(x,y){
      var radius=deck.offsetWidth/2;
      var width=Math.max(1,innerWidth-radius*2-16);
      var height=Math.max(1,innerHeight-radius*2-16);
      var left=Math.max(0,Math.min(width,x-8));
      var top=Math.max(0,Math.min(height,y-8));
      deck.style.left=(left+8)+"px";
      deck.style.top=(top+8)+"px";
      deck.style.bottom="auto";
      player.position={x:left/width,y:top/height};
      return {x:left+8+radius,y:top+8+radius};
    }
    function restorePosition(){
      if(!player.position)return;
      place(8+player.position.x*(innerWidth-deck.offsetWidth-16),
            8+player.position.y*(innerHeight-deck.offsetHeight-16));
    }
    restorePosition();
    window.addEventListener("resize",restorePosition);
    deck.addEventListener("pointerdown",function(e){
      if(!e.isPrimary||e.button!==0)return;
      var rect=deck.getBoundingClientRect();
      drag={
        id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,
        centerX:rect.left+rect.width/2,centerY:rect.top+rect.height/2,time:performance.now()
      };
      moved=false;
      deck.setPointerCapture(e.pointerId);
    });
    deck.addEventListener("pointermove",function(e){
      if(!drag||drag.id!==e.pointerId)return;
      var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!moved&&Math.hypot(dx,dy)<7)return;
      moved=true;
      var center=place(drag.left+dx,drag.top+dy);
      traceDisc(center.x,center.y);
    });
    deck.addEventListener("lostpointercapture",function(){drag=null;});
    deck.addEventListener("click",function(e){
      if(moved&&e.detail!==0)return;
      if(player.muted){
        player.musicEnabled=true;
        unmute();
      }else if(music.paused||music.error)play();
      else{
        player.musicEnabled=false;
        music.pause();
      }
      render();
    });
    player.render=render;
    render();
  })();

  // Load wave frames offscreen. A slow or failed request must never replace
  // the last good pose, even on a returning visit without the intro preload.
  var cheerFrames={};
  function getCheerFrame(n){
    if(!cheerFrames[n]){
      var img=new Image();
      img.alt="";
      img.fetchPriority="low";
      img.onerror=function(){
        if(img.src.endsWith(".webp"))img.src="assets/cheer-frame-"+n+".png";
        else delete cheerFrames[n];
      };
      img.src="assets/cheer-frame-"+n+".webp";
      cheerFrames[n]=img;
    }
    return cheerFrames[n];
  }

  // Utsugi plays three quiet taps, then one louder tap.
  (function initCheerSounds(){
    var cheer=document.getElementById("cheer");
    var still=document.getElementById("cheerImg");
    if(!cheer||!still)return;

    var cheerLayers=["bubble","bubble","bubble","core"];
    var soundStep=0;
    var lastTap=0;
    var resetTimer=0;

    function waveVisual(){
      if(cheer.classList.contains("waving")||!still.naturalWidth)return;
      var frames=[0,1,2,3,3,5,6].map(function(n){return n?getCheerFrame(n):still;});
      var tick=0;
      cheer.classList.add("waving");
      var timer=setInterval(function(){
        var frame=frames[tick++%frames.length];
        if(tick===frames.length*2){
          clearInterval(timer);
          frame=still;
          cheer.classList.remove("waving");
        }
        var current=cheer.querySelector("img");
        if(frame!==current&&frame.complete&&frame.naturalWidth){
          cheer.replaceChild(frame,current);
        }
      },80);
    }
    window.__tsukumoWaveCheerVisual=waveVisual;

    function playCheerSound(){
      if(player.muted)return;
      var now=Date.now();
      if(now-lastTap>2400)soundStep=0;
      lastTap=now;
      window.DiZPlayInteractionSound(cheerLayers[soundStep]);
      cheer.dataset.soundLayer=String(soundStep+1);
      soundStep=(soundStep+1)%cheerLayers.length;
      window.clearTimeout(resetTimer);
      resetTimer=window.setTimeout(function(){
        soundStep=0;
        cheer.removeAttribute("data-sound-layer");
      },2400);
    }

    window.wave=function(){
      // The visual response must never depend on mobile audio support. Some
      // browsers throw while a WAV element is still loading, so animate first
      // and isolate every audio failure from the interaction.
      var wasWaving=cheer.classList.contains("waving");
      waveVisual();
      if(!wasWaving&&!reduce&&player.lights.classList.contains("on")){
        player.lights.classList.add("cheering");
      }
      playCheerSound();
    };

    // Native buttons emit a detail=0 click for keyboard and assistive-tech
    // activation; pointer taps are already handled by the drag-aware code.
    cheer.addEventListener("click",function(event){
      if(event.detail===0)window.wave();
    });
  })();

  // Allow a little touch wobble before treating a tap as a drag.
  (function initCheerPointerGesture(){
    var cheer=document.getElementById("cheer");
    if(!cheer||cheer.dataset.pointerGesture==="3")return;
    cheer.dataset.pointerGesture="3";
    var gesture=null;
    var tapSlop=10;
    var lastPointerWaveAt=0;
    var suppressClickUntil=0;

    // Centres of the five lights in each of the seven wave frames.
    var poses=[
      [[.19,.52],[.26,.48],[.32,.5],[.37,.52],[.82,.47]],
      [[.22,.61],[.26,.60],[.32,.61],[.37,.62],[.80,.58]],
      [[.22,.22],[.27,.15],[.32,.20],[.38,.18],[.84,.14]],
      [[.21,.21],[.29,.16],[.34,.18],[.39,.19],[.80,.15]],
      [[.21,.21],[.29,.16],[.34,.18],[.39,.19],[.80,.15]],
      [[.19,.36],[.26,.35],[.32,.34],[.36,.38],[.81,.35]],
      [[.21,.55],[.27,.53],[.32,.54],[.37,.56],[.82,.51]]
    ];
    var colors=["#85f2ff","#ff335e","#fff2ff","#ff9d90","#cf7aff"];
    var exposure=null;
    var historyPoints=[];
    var exposureUntil=0;
    var exposureTime=260;

    function tipGlow(ctx,x,y,r,color,alpha){
      var g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(.32,color+"85");
      g.addColorStop(1,color+"00");
      ctx.globalAlpha=alpha;
      ctx.fillStyle=g;
      ctx.fillRect(x-r,y-r,2*r,2*r);
    }

    function drawExposure(now){
      var rect=cheer.getBoundingClientRect();
      var frame=/cheer-frame-([0-6])/.exec(cheer.querySelector("img").src);
      var pose=poses[frame?Number(frame[1]):0];
      if(now<exposureUntil)historyPoints.unshift({x:rect.left,y:rect.top,time:now,pose:pose});
      while(historyPoints.length&&now-historyPoints[historyPoints.length-1].time>=exposureTime)historyPoints.pop();
      if(!historyPoints.length){
        exposure.remove();
        exposure=null;
        return;
      }
      var ctx=exposure.getContext("2d");
      ctx.clearRect(0,0,innerWidth,innerHeight);
      ctx.lineCap="round";
      var scale=rect.width/120;
      var fade=1-(now-historyPoints[0].time)/exposureTime;
      colors.forEach(function(color,index){
        var x=rect.left+pose[index][0]*rect.width;
        var y=rect.top+pose[index][1]*rect.height;
        tipGlow(ctx,x,y,16*scale,color,.82*fade);
        var previous=Infinity;
        for(var sample of historyPoints){
          if(previous-sample.time<48)continue;
          previous=sample.time;
          var k=1-(now-sample.time)/exposureTime;
          var tip=sample.pose[index];
          var a=sample.x+tip[0]*rect.width,b=sample.y+tip[1]*rect.height;
          ctx.strokeStyle=color;
          ctx.lineWidth=3*scale;
          ctx.globalAlpha=.85*k;
          ctx.beginPath();
          ctx.moveTo(a,b);
          ctx.lineTo(sample.x+rect.width*(index===4 ? .75 : .29),sample.y+rect.height*.67);
          ctx.stroke();
          tipGlow(ctx,a,b,9*scale,color,k);
        }
      });
      requestAnimationFrame(drawExposure);
    }
    function lightSticks(now){
      exposureUntil=now+400;
      if(exposure)return;
      exposure=document.createElement("canvas");
      exposure.className="cheer-exposure";
      exposure.setAttribute("aria-hidden","true");
      var scale=Math.min(devicePixelRatio,2);
      exposure.width=innerWidth*scale;
      exposure.height=innerHeight*scale;
      exposure.getContext("2d").scale(scale,scale);
      document.body.append(exposure);
      requestAnimationFrame(drawExposure);
    }
    function detectShake(x,y){
      var now=performance.now();
      var last=gesture.sample;
      var dx=x-last.x,dy=y-last.y;
      var distance=Math.hypot(dx,dy);
      if(distance<18)return;
      var fast=distance/Math.max(1,now-last.time)>.28;
      var previous=gesture.direction;
      if(fast&&previous&&now-last.time<155&&now-gesture.lastReversal>105&&
         (dx*previous.x+dy*previous.y)/distance<-.45){
        lightSticks(now);
        gesture.lastReversal=now;
      }
      gesture.direction=fast?{x:dx/distance,y:dy/distance}:null;
      gesture.sample={x:x,y:y,time:now};
    }

    function finishPointer(pointerId){
      try{if(cheer.hasPointerCapture(pointerId))cheer.releasePointerCapture(pointerId);}catch(error){}
      gesture=null;
    }

    cheer.addEventListener("pointerdown",function(event){
      if(event.pointerType==="mouse"&&event.button!==0)return;
      var rect=cheer.getBoundingClientRect();
      gesture={
        pointerId:event.pointerId,
        startX:event.clientX,
        startY:event.clientY,
        offsetX:event.clientX-rect.left,
        offsetY:event.clientY-rect.top,
        sample:{x:rect.left,y:rect.top,time:performance.now()},
        lastReversal:-Infinity,
        moved:false
      };
      try{cheer.setPointerCapture(event.pointerId);}catch(error){}
      event.stopImmediatePropagation();
    },true);

    cheer.addEventListener("pointermove",function(event){
      if(!gesture||gesture.pointerId!==event.pointerId)return;
      var distance=Math.hypot(event.clientX-gesture.startX,event.clientY-gesture.startY);
      if(!gesture.moved&&distance>=tapSlop)gesture.moved=true;
      if(gesture.moved){
        var width=cheer.offsetWidth,height=cheer.offsetHeight;
        var x=Math.max(4,Math.min(innerWidth-width-4,event.clientX-gesture.offsetX));
        var y=Math.max(4,Math.min(innerHeight-height-4,event.clientY-gesture.offsetY));
        if(!reduce)detectShake(x,y);
        cheer.style.left=x+"px";
        cheer.style.top=y+"px";
        cheer.style.right="auto";
        cheer.style.bottom="auto";
      }
      event.stopImmediatePropagation();
    },true);

    cheer.addEventListener("pointerup",function(event){
      if(!gesture||gesture.pointerId!==event.pointerId)return;
      var shouldWave=!gesture.moved;
      finishPointer(event.pointerId);
      event.stopImmediatePropagation();
      if(shouldWave&&typeof window.wave==="function"){
        lastPointerWaveAt=Date.now();
        window.wave();
      }else{
        suppressClickUntil=Date.now()+700;
      }
    },true);

    cheer.addEventListener("pointercancel",function(event){
      if(!gesture||gesture.pointerId!==event.pointerId)return;
      finishPointer(event.pointerId);
      event.stopImmediatePropagation();
    },true);
    cheer.addEventListener("lostpointercapture",function(event){
      if(gesture&&gesture.pointerId===event.pointerId)gesture=null;
    });

    // A semantic click is the most reliable activation signal across Android,
    // iOS and in-app browsers. Use it as a fallback when a browser drops the
    // pointerup event, while de-duplicating the normal pointerup + click pair.
    cheer.addEventListener("click",function(event){
      if(event.detail===0)return;
      var now=Date.now();
      if(now<suppressClickUntil){event.preventDefault();return;}
      if(now-lastPointerWaveAt<700)return;
      if(typeof window.wave==="function")window.wave();
    },true);
  })();

  // One visit clock belongs to the persistent player, not to each cached section.
  (function initCheerDiscovery(){
    var cheer=document.getElementById("cheer");
    var still=document.getElementById("cheerImg");
    if(!cheer||!still)return;
    function sync(){
      cheer.hidden=!(player.cheerReady&&still.complete&&still.naturalWidth);
      cheer.classList.toggle("cheer-ready",!cheer.hidden);
    }
    // A failed cached image is also "complete" and may have fired error
    // before this script ran. Try the PNG, then one delayed retry.
    var attempts=0;
    function recover(){
      sync();
      if(attempts===0){
        attempts++;
        still.src="assets/cheer-still.png";
      }else if(attempts===1){
        attempts++;
        setTimeout(function(){still.src="assets/cheer-still.webp?retry=1";},2500);
      }
    }
    still.addEventListener("load",sync);
    still.addEventListener("error",recover);
    if(still.complete&&!still.naturalWidth)recover();
    window.addEventListener("dizsectionshow",sync);
    if(embedded){sync();return;}

    var key="tsukumo99-cheer-discovery-v1";
    var returning=window.DiZLanguage.hadSavedLanguage;
    try{
      returning=returning||localStorage.getItem(key)==="1";
      localStorage.setItem(key,"1");
    }catch(error){}
    player.cheerReady=returning||reduce||conserveData;
    sync();
    if(player.cheerReady)return;

    // Decode at low priority, away from initial page and music startup.
    function wait(ms){return new Promise(function(resolve){setTimeout(resolve,ms);});}
    async function warm(){
      await wait(5000);
      var images=[];
      for(var n of [1,2,3,5,6]){
        while(document.hidden||player.isLoading())await wait(600);
        var img=getCheerFrame(n);
        await img.decode();
        images.push(img);
      }
      return images;
    }

    function enter(images){
      if(document.hidden){
        document.addEventListener("visibilitychange",function(){enter(images);},{once:true});
        return;
      }
      var view=document.querySelector(".site-page:not([hidden])")?.contentWindow||window;
      var page=view.document;
      var actor=page.getElementById("cheer");
      if(!actor||document.documentElement.hasAttribute("aria-busy")||
         page.body.matches(".menu-open")||page.querySelector(".payment-confirm-dialog[open]")){
        setTimeout(enter,400,images);
        return;
      }
      player.cheerReady=true;
      var pose=actor.querySelector("img");
      if(!pose.complete||!pose.naturalWidth)return;
      actor.hidden=false;
      actor.classList.add("cheer-ready");
      if(!images||!actor.animate||!view.__tsukumoWaveCheerVisual)return;

      var rect=actor.getBoundingClientRect();
      var travel=view.innerWidth-rect.left+12;
      var drop=Math.min(view.innerHeight*.18,145);
      var steps=[];
      for(var i=0;i<=12;i++){
        var remaining=1-i/12;
        var x=travel*remaining*remaining;
        var y=-drop*remaining*remaining-(i%2?12:0);
        var angle=i===12?0:(i%2?-5:3);
        steps.push({transform:"translate("+x+"px,"+y+"px) rotate("+angle+"deg)"});
      }
      actor.classList.add("cheer-entering");
      var walk=actor.animate(steps,{duration:2300});
      view.__tsukumoWaveCheerVisual();
      var encore=setTimeout(function(){
        if(actor.getClientRects().length&&!view.frameElement?.hidden){
          view.__tsukumoWaveCheerVisual();
        }
      },1160);
      function stopWalk(){
        clearTimeout(encore);
        actor.classList.remove("cheer-entering");
        view.removeEventListener("pointerdown",interruptWalk,true);
        if(walk.playState!=="finished")walk.cancel();
        images.length=0;
      }
      walk.onfinish=stopWalk;
      function interruptWalk(e){if(actor.contains(e.target))stopWalk();}
      view.addEventListener("pointerdown",interruptWalk,true);
      var disc=player.deck;
      if(disc&&!disc.matches(":active")){
        var bounce=disc.animate([
          {transform:"translateY(0)"},{transform:"translateY(-17px) rotate(-9deg)"},
          {transform:"translateY(0)"},{transform:"translateY(-7px) rotate(4deg)"},{transform:"translateY(0)"}
        ],{duration:900,delay:1280,easing:"ease-in-out"});
        function stopBounce(){bounce.cancel();}
        disc.addEventListener("pointerdown",stopBounce,{capture:true,once:true});
        bounce.onfinish=function(){disc.removeEventListener("pointerdown",stopBounce,true);};
      }
    }
    var delay=wait(Math.max(0,30000-performance.now()));
    Promise.all([warm().catch(function(){return null;}),delay]).then(function(ready){enter(ready[0]);});
  })();

  document.addEventListener("click",function(event){
    var link=event.target.closest("a[href]");
    if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    var url;
    try{url=new URL(link.href,window.location.href);}catch(error){return;}
    if(url.origin!==window.location.origin||link.getAttribute("href").startsWith("#")||link.target==="_blank"||link.hasAttribute("download")||url.protocol==="mailto:"||url.protocol==="tel:")return;
    event.preventDefault();
    document.body.classList.remove("menu-open");
    window.DiZNavigate(url.href);
  },true);

  document.addEventListener("DOMContentLoaded",function(){
    if(embedded){
      window.frameElement.dispatchEvent(new Event("dizready"));
      if(!window.frameElement)return;
    }
    if(conserveData||location.protocol==="file:")return;
    // Start low-priority requests only for destinations the visitor can see.
    var warmed=new Set();
    function prefetch(href){
      if(warmed.has(href))return;
      warmed.add(href);
      var hint=document.createElement("link");
      hint.rel="prefetch";
      hint.href=href;
      document.head.append(hint);
    }
    function warmLink(link){
      if(!link||player.isLoading()||link.origin!==location.origin||warmed.has(link.href)||
         !/\/(news|ticket|shop|profile)\.html$/.test(link.pathname))return;
      if(/\/(news|shop)\.html$/.test(link.pathname)){
        player.prepareSection(new URL(link.href));
        return;
      }
      prefetch(link.href);
      if(link.pathname.endsWith("/ticket.html"))prefetch("booking-20260830m.js?v=20261222g");
    }
    if(window.IntersectionObserver){
      var timers=new Map();
      var observer=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          var link=entry.target;
          clearTimeout(timers.get(link));
          timers.delete(link);
          if(!entry.isIntersecting)return;
          function prepareVisible(){
            timers.delete(link);
            if(!link.getClientRects().length||document.hidden||window.frameElement?.hidden)return;
            if(player.isLoading()){
              timers.set(link,setTimeout(prepareVisible,500));
              return;
            }
            warmLink(link);
          }
          timers.set(link,setTimeout(prepareVisible,250));
        });
      });
      document.querySelectorAll("a.more,a.portal-preview").forEach(function(link){observer.observe(link);});
    }
    document.addEventListener("pointerover",function(event){
      if(event.pointerType==="mouse")warmLink(event.target.closest("a[href]"));
    },{passive:true});
  },{once:true});
})();
