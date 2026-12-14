/* Contractor Arsenal - shared site behaviour (deferred on every page).
   Everything here is progressive: with JS off, every section is visible,
   device previews show their default view, filters stay hidden and the
   demos show static example content. No network requests. */
(function(){
  var doc=document,root=doc.documentElement;
  var REDUCE=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO='IntersectionObserver' in window;
  function all(sel,scope){return Array.prototype.slice.call((scope||doc).querySelectorAll(sel));}

  /* ── Reveal ([data-rv]): hidden state is gated on html.js in CSS ── */
  (function(){
    var els=all('[data-rv]');
    if(!els.length)return;
    if(!hasIO||REDUCE){els.forEach(function(el){el.classList.add('is-in','visible');});return;}
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in','visible');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.12});
    els.forEach(function(el){io.observe(el);});
    // Safety net: never leave content hidden if an observer callback is missed.
    setTimeout(function(){els.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<window.innerHeight)el.classList.add('is-in','visible');});},2500);
  })();

  /* ── Device preview toggles ([data-dev] + [data-dev-btn]) ── */
  all('[data-dev]').forEach(function(dev){
    var btns=all('[data-dev-btn]',dev);
    btns.forEach(function(b){
      b.addEventListener('click',function(){
        dev.setAttribute('data-view',b.getAttribute('data-dev-btn'));
        btns.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false');});
      });
    });
  });

  /* ── Work page trade filter ── */
  (function(){
    var bar=doc.querySelector('[data-wk-filter]'),list=doc.querySelector('[data-wk-list]');
    if(!bar||!list)return;
    var items=all('[data-wk-item]',list),btns=all('button[data-wk]',bar);
    var live=doc.querySelector('[data-wk-status]');
    bar.hidden=false;
    function apply(key){
      var n=0;
      items.forEach(function(it){var on=key==='all'||it.getAttribute('data-wk-item')===key;it.hidden=!on;if(on)n++;});
      btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-wk')===key?'true':'false');});
      if(live)live.textContent='Showing '+n+(n===1?' project':' projects');
    }
    btns.forEach(function(b){b.addEventListener('click',function(){apply(b.getAttribute('data-wk'));});});
  })();

  /* ── Search demo: cycles example searches (illustration only) ── */
  all('[data-sdemo]').forEach(function(box){
    var q=box.querySelector('[data-sdemo-q]'),items=all('[data-sdemo-item]',box);
    if(!q||items.length<2)return;
    var i=0;items[0].classList.add('is-on');
    if(REDUCE)return;
    var running=false,timer=0;
    function type(text,done){
      var k=0;q.textContent='';
      (function step(){q.textContent=text.slice(0,++k);if(k<text.length)timer=setTimeout(step,38);else timer=setTimeout(done,1900);})();
    }
    function next(){
      if(!running)return;
      items[i].classList.remove('is-on');
      i=(i+1)%items.length;items[i].classList.add('is-on');
      type(items[i].textContent,next);
    }
    function start(){if(running)return;running=true;timer=setTimeout(next,1600);}
    function stop(){running=false;clearTimeout(timer);}
    if(hasIO){new IntersectionObserver(function(e){e[0].isIntersecting?start():stop();}).observe(box);}else start();
    items.forEach(function(it,n){it.addEventListener('click',function(){stop();items[i].classList.remove('is-on');i=n;it.classList.add('is-on');q.textContent=it.textContent;});});
  });

  /* ── Article table of contents: highlight the section being read ── */
  (function(){
    var links=all('.art-toc a[href^="#"]');
    if(!links.length||!hasIO)return;
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
    var heads=Object.keys(map).map(function(id){return doc.getElementById(id);}).filter(Boolean);
    var io=new IntersectionObserver(function(en){
      en.forEach(function(e){
        if(e.isIntersecting){links.forEach(function(a){a.classList.remove('is-current');a.removeAttribute('aria-current');});var a=map[e.target.id];if(a){a.classList.add('is-current');a.setAttribute('aria-current','location');}}
      });
    },{rootMargin:'-20% 0px -70% 0px'});
    heads.forEach(function(h){io.observe(h);});
  })();

  /* ── Lead capture demonstration ([data-ld]) ──
     Mirrors typed example info into a mock "new lead" notification.
     It never submits anywhere: the form has no action and submit is blocked. */
  all('[data-ld]').forEach(function(form){
    var scope=form.closest('[data-ld-scope]')||doc;
    var card=scope.querySelector('[data-ld-card]');
    function sync(){
      all('[data-ld-field]',form).forEach(function(f){
        var key=f.getAttribute('data-ld-field'),val=(f.value||'').trim();
        all('[data-ld-show="'+key+'"]',scope).forEach(function(o){o.textContent=val||o.getAttribute('data-ld-default')||'';});
      });
      var stamp=scope.querySelector('[data-ld-time]');
      if(stamp){var d=new Date();stamp.textContent=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});}
    }
    form.addEventListener('input',sync);
    form.addEventListener('change',sync);
    form.addEventListener('submit',function(e){
      e.preventDefault();sync();
      if(card){card.classList.remove('is-sent');void card.offsetWidth;card.classList.add('is-sent');}
      var st=scope.querySelector('[data-ld-status]');
      if(st)st.textContent='Demonstration only. Nothing was sent. This is how the lead would arrive.';
    });
    sync();
  });

  /* ── Mobile sticky CTA on long pages ([data-mcta]); homepage uses home.js ── */
  (function(){
    var bar=doc.querySelector('[data-mcta]');
    if(!bar||doc.querySelector('script[src$="home.js"]')||!hasIO)return;
    var first=doc.querySelector('main > header, main > section, main > article'),end=doc.querySelector('.close');
    if(!first)return;
    var past=false,q=false;
    function sync(){
      var atEnd=end?end.getBoundingClientRect().top<window.innerHeight:false;
      var on=past&&!atEnd;
      bar.classList.toggle('is-on',on);
      bar.setAttribute('aria-hidden',on?'false':'true');
      all('a',bar).forEach(function(a){a.tabIndex=on?0:-1;});
    }
    new IntersectionObserver(function(e){past=!e[0].isIntersecting;sync();}).observe(first);
    window.addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(function(){q=false;sync();});}},{passive:true});
    sync();
  })();

  root.classList.add('site-ready');
})();
