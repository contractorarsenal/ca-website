/* Contractor Arsenal homepage interactions (loaded with defer, index.html only).
   Every effect here is an enhancement: the HTML is complete without it.
   Animation frames run only while something is actually moving. */
(function(){
  'use strict';
  var mm=window.matchMedia?function(q){return window.matchMedia(q).matches;}:function(){return false;};
  var REDUCE=mm('(prefers-reduced-motion: reduce)');
  var FINE=mm('(hover:hover) and (pointer:fine)');
  var hasIO='IntersectionObserver' in window;

  /* ── Reveal ([data-rv]) ── */
  (function(){
    var els=document.querySelectorAll('[data-rv]');
    if(!hasIO||REDUCE){Array.prototype.forEach.call(els,function(el){el.classList.add('is-in','visible');});return;}
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in','visible');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.12});
    Array.prototype.forEach.call(els,function(el){io.observe(el);});
  })();

  /* ── Hero portfolio arc ──
     pos is a float index; cards sit on a shallow curve around it. Dragging
     maps pixels to index, release hands the velocity to a critically damped
     spring that settles on the nearest card. Vertical scrolling stays native
     (touch-action:pan-y), and only sideways wheel gestures move the arc. */
  (function(){
    var root=document.querySelector('[data-pf]');
    if(!root)return;
    var stage=root.querySelector('[data-pf-stage]');
    var track=root.querySelector('[data-pf-track]');
    var items=Array.prototype.slice.call(root.querySelectorAll('[data-pf-item]'));
    var cards=items.map(function(li){return li.querySelector('.pf-card');});
    var N=items.length;if(!N)return;
    var info=root.querySelector('[data-pf-info]');
    var elCount=root.querySelector('[data-pf-count]'),elName=root.querySelector('[data-pf-name]'),elMeta=root.querySelector('[data-pf-meta]');
    var elCase=root.querySelector('[data-pf-case]'),elLive=root.querySelector('[data-pf-live]');

    var pos=0,target=0,vel=0,raf=0,last=0,spread=REDUCE?1:0,introT=0;
    var tilt={x:0,y:0,tx:0,ty:0},hover=-1,drag=null,justDragged=false,wheelTimer=0;
    var W=0,mobile=false,spacing=1,center=0,infoTimer=0;

    function mod(n){return ((n%N)+N)%N;}
    function wrapD(d){d=mod(d);return d>N/2?d-N:d;}
    function measure(){
      W=items[0].getBoundingClientRect().width||items[0].offsetWidth;
      mobile=window.innerWidth<=720;
      spacing=W*(mobile?.84:.7);
    }

    function layout(){
      for(var i=0;i<N;i++){
        var d=wrapD(i-pos),ad=Math.abs(d),s=d<0?-1:1;
        var far=mobile?1.7:2.7,fade=mobile?.7:.8;
        var x=s*(Math.min(ad,1)*spacing+Math.max(ad-1,0)*spacing*(mobile?.6:.74))*spread;
        var z=(-ad*(mobile?110:170)-Math.max(ad-1,0)*50)*spread-(1-spread)*Math.min(ad,3)*40;
        var ry=-s*Math.min(ad,2.6)*(mobile?12:17)*spread;
        var y=Math.pow(ad,1.55)*(mobile?10:18)*spread;
        var sc=1-Math.min(ad,3)*.045;
        var op=ad<far?1:Math.max(0,1-(ad-far)/fade);
        if(i===hover&&ad>.5&&!drag){z+=60;y-=10;}
        op*=i===mod(Math.round(pos))?1:Math.min(1,spread*1.4);
        var st=items[i].style;
        st.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,'+z.toFixed(1)+'px) rotateY('+ry.toFixed(2)+'deg) scale('+sc.toFixed(3)+')';
        st.opacity=op.toFixed(3);
        st.zIndex=String(100-Math.round(ad*10));
        st.visibility=op<.01?'hidden':'';
      }
      track.style.transform=(tilt.x||tilt.y)?'rotateX('+tilt.y.toFixed(2)+'deg) rotateY('+tilt.x.toFixed(2)+'deg)':'';
    }

    function setInfo(i){
      var li=items[i];
      var apply=function(){
        elCount.innerHTML='<b>'+('0'+(i+1)).slice(-2)+'</b> / '+('0'+N).slice(-2);
        elName.textContent=li.getAttribute('data-name').replace(/&amp;/g,'&');
        elMeta.textContent=li.getAttribute('data-meta').replace(/&amp;/g,'&');
        elCase.href=li.getAttribute('data-case');elCase.setAttribute('data-cta-label',elName.textContent);
        elLive.href=li.getAttribute('data-live');elLive.setAttribute('data-cta-label',elName.textContent);
        info.classList.remove('is-swapping');
      };
      clearTimeout(infoTimer);
      if(REDUCE){apply();return;}
      info.classList.add('is-swapping');
      infoTimer=setTimeout(apply,200);
    }

    function updateCenter(){
      var c=mod(Math.round(pos));
      if(c===center)return;
      center=c;
      items.forEach(function(li,i){
        li.classList.toggle('is-center',i===c);
        cards[i].tabIndex=i===c?0:-1;
        li.setAttribute('aria-label',(i+1)+' of '+N);
      });
      setInfo(c);
    }

    function tick(t){
      raf=0;
      var dt=last?Math.min(40,t-last):16;last=t;
      if(spread<1){introT+=dt;var p=Math.min(1,introT/1100);spread=1-Math.pow(1-p,4);}
      if(!drag&&!wheelTimer){
        if(REDUCE){pos=target;vel=0;}
        else{
          var a=(target-pos)*.00009-vel*.019;
          vel+=a*dt;pos+=vel*dt;
          if(Math.abs(target-pos)<.0008&&Math.abs(vel)<.00005){pos=target;vel=0;}
        }
      }
      tilt.x+=(tilt.tx-tilt.x)*.08;tilt.y+=(tilt.ty-tilt.y)*.08;
      if(Math.abs(tilt.tx-tilt.x)<.01)tilt.x=tilt.tx;
      if(Math.abs(tilt.ty-tilt.y)<.01)tilt.y=tilt.ty;
      layout();updateCenter();
      if(drag||spread<1||pos!==target||tilt.x!==tilt.tx||tilt.y!==tilt.ty)kick();
      else last=0;
    }
    function kick(){if(!raf)raf=requestAnimationFrame(tick);}

    function go(delta){target=Math.round(target)+delta;kick();}
    function goTo(i){target=Math.round(pos)+wrapD(i-Math.round(pos));kick();}

    /* drag / swipe */
    stage.addEventListener('pointerdown',function(e){
      if(e.button!==0)return;
      drag={x:e.clientX,y:e.clientY,p:pos,t:performance.now(),lx:e.clientX,moved:false,id:e.pointerId};
      vel=0;
    });
    stage.addEventListener('pointermove',function(e){
      if(FINE&&!drag&&!REDUCE){
        var r=stage.getBoundingClientRect();
        tilt.tx=((e.clientX-r.left)/r.width-.5)*5;
        tilt.ty=-((e.clientY-r.top)/r.height-.5)*3;
        kick();
      }
      if(!drag||e.pointerId!==drag.id)return;
      var dx=e.clientX-drag.x;
      if(!drag.moved){
        if(Math.abs(dx)<6)return;
        if(Math.abs(e.clientY-drag.y)>Math.abs(dx)){drag=null;return;}
        drag.moved=true;root.classList.add('is-dragging');
        try{stage.setPointerCapture(e.pointerId);}catch(_){}
      }
      var now=performance.now(),ddt=Math.max(1,now-drag.t);
      var np=drag.p-dx/spacing;
      vel=vel*.6+((np-pos)/ddt)*.4;
      pos=np;drag.t=now;
      kick();
    });
    function endDrag(){
      if(!drag)return;
      if(drag.moved){
        justDragged=true;setTimeout(function(){justDragged=false;},0);
        var proj=pos+Math.max(-3,Math.min(3,vel*170));
        target=Math.round(proj);
      }
      drag=null;root.classList.remove('is-dragging');kick();
    }
    stage.addEventListener('pointerup',endDrag);
    stage.addEventListener('pointercancel',endDrag);
    stage.addEventListener('dragstart',function(e){e.preventDefault();});
    stage.addEventListener('pointerleave',function(){if(!drag){tilt.tx=0;tilt.ty=0;kick();}});

    /* sideways wheel / trackpad swipe only; vertical wheel scrolls the page */
    stage.addEventListener('wheel',function(e){
      if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.2)return;
      e.preventDefault();
      pos+=e.deltaX/spacing;vel=0;target=pos;
      clearTimeout(wheelTimer);
      wheelTimer=setTimeout(function(){wheelTimer=0;target=Math.round(pos);kick();},140);
      kick();
    },{passive:false});

    /* clicks: a side card comes to the centre; the centre card opens its case study */
    cards.forEach(function(a,i){
      a.addEventListener('click',function(e){
        if(justDragged){e.preventDefault();return;}
        if(i!==mod(Math.round(target))){e.preventDefault();goTo(i);}
      });
      a.addEventListener('keydown',function(e){
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
        e.preventDefault();go(e.key==='ArrowRight'?1:-1);
        var n=mod(Math.round(target));
        cards[n].tabIndex=0;cards[n].focus({preventScroll:true});
      });
      if(FINE){
        items[i].addEventListener('mouseenter',function(){hover=i;kick();});
        items[i].addEventListener('mouseleave',function(){if(hover===i){hover=-1;kick();}});
      }
    });
    root.querySelector('[data-pf-prev]').addEventListener('click',function(){go(-1);});
    root.querySelector('[data-pf-next]').addEventListener('click',function(){go(1);});

    var rt=0;
    window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){measure();layout();},120);});
    measure();
    center=-1;updateCenter();
    root.classList.add('is-ready');
    /* start the fan-out once the page has painted, never before first paint */
    requestAnimationFrame(function(){layout();if(!REDUCE)setTimeout(kick,120);});
  })();

  /* ── The build story ──
     Wide screens: one sticky stage, its state follows whichever step is at
     the reading line. Narrow screens and reduced motion: every step gets its
     own copy of the stage, which plays from the previous state into its own
     when it scrolls into view (or is simply shown in its final state). */
  (function(){
    var sec=document.querySelector('[data-build]');
    if(!sec)return;
    var stage=sec.querySelector('[data-stage]');
    var steps=Array.prototype.slice.call(sec.querySelectorAll('.build-step'));
    var rail=Array.prototype.slice.call(sec.querySelectorAll('[data-rail] span'));
    var figsBuilt=false,inline=false,active=-1,ticking=false,near=false;

    function buildFigures(){
      if(figsBuilt)return;figsBuilt=true;
      var io=hasIO&&!REDUCE?new IntersectionObserver(function(en){
        en.forEach(function(e){
          if(!e.isIntersecting)return;
          var st=e.target.firstChild;
          st.setAttribute('data-s',st.getAttribute('data-next'));
          io.unobserve(e.target);
        });
      },{threshold:.4}):null;
      steps.forEach(function(step,i){
        var fig=step.querySelector('[data-bs-fig]');
        if(!fig)return;
        var c=stage.cloneNode(true);
        c.removeAttribute('data-stage');
        c.setAttribute('data-next',String(i+1));
        c.setAttribute('data-s',String(io?i:i+1));
        fig.appendChild(c);
        if(io)io.observe(fig);
      });
    }
    function setActive(n){
      if(n===active)return;active=n;
      stage.setAttribute('data-s',String(n));
      steps.forEach(function(s,i){s.classList.toggle('is-active',i===n-1);});
      rail.forEach(function(r,i){r.classList.toggle('is-on',i===n-1);r.classList.toggle('is-done',i<n-1);});
    }
    function measure(){
      ticking=false;
      if(inline)return;
      var line=window.innerHeight*.55,n=0;
      for(var i=0;i<steps.length;i++){if(steps[i].getBoundingClientRect().top<line)n=i+1;}
      if(n===0&&sec.getBoundingClientRect().top<window.innerHeight*.6)n=1;
      setActive(n);
    }
    function onScroll(){if(near&&!ticking){ticking=true;requestAnimationFrame(measure);}}
    function setMode(){
      inline=REDUCE||mm('(max-width:900px)');
      sec.classList.toggle('is-inline',inline);
      if(inline){buildFigures();}
      else{active=-1;measure();}
    }
    stage.setAttribute('data-s','0');
    setMode();
    if(hasIO){new IntersectionObserver(function(e){near=e[0].isIntersecting;if(near)onScroll();},{rootMargin:'200px 0px'}).observe(sec);}
    else near=true;
    window.addEventListener('scroll',onScroll,{passive:true});
    var rt=0;
    window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(setMode,150);});
  })();

  /* ── Service rows: hover preview that trails the cursor (fine pointers) ── */
  (function(){
    if(!FINE)return;
    var rows=document.querySelectorAll('[data-svc] .svc-row');
    Array.prototype.forEach.call(rows,function(row){
      var raf=0,x=0,dy=0;
      function paint(){raf=0;row.style.setProperty('--pv-x',x+'px');row.style.setProperty('--pv-dy',dy+'px');}
      row.addEventListener('mouseenter',function(){if(window.innerWidth>900)row.classList.add('is-pv');});
      row.addEventListener('mouseleave',function(){row.classList.remove('is-pv');});
      row.addEventListener('mousemove',function(e){
        var r=row.getBoundingClientRect();
        x=Math.max(170,Math.min(r.width-170,e.clientX-r.left+190));
        dy=REDUCE?0:(e.clientY-(r.top+r.height/2))*.35;
        if(!raf)raf=requestAnimationFrame(paint);
      });
    });
  })();

  /* ── Mobile sticky CTA: after the hero, hidden again at the closing CTA ── */
  (function(){
    var bar=document.querySelector('[data-mcta]'),hero=document.querySelector('.hero'),end=document.querySelector('.close');
    if(!bar||!hero||!hasIO)return;
    var pastHero=false,mq=false;
    function sync(){
      var atEnd=end?end.getBoundingClientRect().top<window.innerHeight:false;
      var on=pastHero&&!atEnd;
      bar.classList.toggle('is-on',on);
      bar.setAttribute('aria-hidden',on?'false':'true');
      Array.prototype.forEach.call(bar.querySelectorAll('a'),function(a){a.tabIndex=on?0:-1;});
    }
    new IntersectionObserver(function(e){pastHero=!e[0].isIntersecting;sync();}).observe(hero);
    window.addEventListener('scroll',function(){if(!mq){mq=true;requestAnimationFrame(function(){mq=false;sync();});}},{passive:true});
    sync();
  })();
})();
