/* Growth Library: free website review inquiry (articles only).
   - One inline form near the end of every article (rendered in the HTML).
   - One non-modal prompt after real reading: 60% scroll depth AND 15 seconds
     of active reading. Once per browsing session (shared with the newsletter
     popup), dismissals remembered 7 days, never again after a sent request,
     never while someone is typing in another form.
   Submissions go to the same Web3Forms intake as the demo form. Success is
   shown only when Web3Forms confirms it. No personal data goes to analytics,
   and nobody is subscribed to email marketing. */
(function(){
  'use strict';
  var ENDPOINT='https://api.web3forms.com/submit';
  var KEY_SENT='ca_review_sent';
  var KEY_DISMISSED='ca_review_dismissed_at';
  var KEY_SESSION='ca_popup_seen';          // shared with newsletter.js
  var KEY_NL_SESSION='ca_nl_seen';
  var COOLDOWN_MS=7*24*60*60*1000;
  var DEPTH=0.6, ACTIVE_MS=15000, IDLE_MS=30000;
  var EMAIL_RE=/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

  var art=document.querySelector('[data-review-article]');
  if(!art)return;
  var ctx={
    title:art.getAttribute('data-review-title')||document.title,
    category:art.getAttribute('data-review-category')||'',
    variant:art.getAttribute('data-review-variant')||'review_default',
    headline:art.getAttribute('data-review-headline')||'Want us to take a look at your website?',
    url:location.origin+location.pathname
  };

  function store(kind){try{return kind==='session'?window.sessionStorage:window.localStorage;}catch(e){return null;}}
  function get(k,kind){var s=store(kind);try{return s?s.getItem(k):null;}catch(e){return null;}}
  function set(k,v,kind){var s=store(kind);try{if(s)s.setItem(k,v);}catch(e){}}
  function track(event,extra){
    window.dataLayer=window.dataLayer||[];
    var p={event:event,review_variant:ctx.variant,article_category:ctx.category};
    if(extra)for(var k in extra)p[k]=extra[k];
    window.dataLayer.push(p);
  }
  function attribution(){
    try{return JSON.parse(get('ca_attr','session')||'{}')||{};}catch(e){return {};}
  }
  function normaliseUrl(v){
    v=(v||'').trim();
    if(!v)return '';
    if(!/^https?:\/\//i.test(v))v='https://'+v;
    return v.slice(0,300);
  }

  /* ── Form binding (inline form and the prompt share it) ── */
  function bind(form,where,onDone){
    var btn=form.querySelector('[type="submit"]');
    var label=btn?btn.innerHTML:'';
    var err=form.querySelector('[data-review-error]');
    var name=form.querySelector('[name="name"]');
    var email=form.querySelector('[name="email"]');
    var site=form.querySelector('[name="website"]');
    var sending=false,started=false;
    function fail(msg,field){
      if(err){err.textContent=msg;err.hidden=!msg;}
      [name,email].forEach(function(f){if(f)f.setAttribute('aria-invalid',f===field?'true':'false');});
      if(field)field.focus();
    }
    form.addEventListener('input',function(){
      if(!started){started=true;track('review_form_start',{form_location:where});}
      if(err&&!err.hidden)fail('');
    });
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(sending)return;
      var n=(name.value||'').trim(),m=(email.value||'').trim().toLowerCase();
      if(!n){fail('Enter your name.',name);return;}
      if(!m||!EMAIL_RE.test(m)){fail('Enter a valid email address so we can send your review.',email);return;}
      fail('');
      sending=true;btn.disabled=true;btn.textContent='Sending…';form.setAttribute('aria-busy','true');
      var a=attribution();
      var payload={
        access_key:form.querySelector('[name="access_key"]').value,
        subject:'New Website Review Request (Growth Library)',
        from_name:'Contractor Arsenal Growth Library',
        botcheck:(form.querySelector('[name="botcheck"]')||{}).checked?'1':'',
        name:n,email:m,website:normaliseUrl(site&&site.value),
        request_type:'Website review',
        lead_source:'Growth Library',
        form_location:where,
        cta_variation:ctx.variant,
        article_title:ctx.title,
        article_url:ctx.url,
        article_category:ctx.category,
        marketing_consent:'No (review inquiry only)'
      };
      ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','msclkid','referrer','landing_page'].forEach(function(k){if(a[k])payload[k]=String(a[k]).slice(0,300);});
      fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)})
        .then(function(r){return r.json().catch(function(){return {};});})
        .then(function(d){
          if(!d||!d.success)throw new Error('not sent');
          set(KEY_SENT,'1');
          track('review_submit_success',{form_location:where});
          onDone();
        })
        .catch(function(){
          track('review_submit_error',{form_location:where});
          sending=false;btn.disabled=false;btn.innerHTML=label;form.removeAttribute('aria-busy');
          fail('Your request was not sent. Please try again, or email hello@contractorarsenal.com.');
        });
    });
  }

  function showDone(scope){
    var f=scope.querySelector('[data-review-form]'),d=scope.querySelector('[data-review-done]');
    if(f)f.hidden=true;
    if(d){d.hidden=false;d.focus({preventScroll:true});}
  }

  /* Inline form */
  var inline=document.querySelector('[data-review-inline]');
  if(inline){
    if(get(KEY_SENT)==='1')showDone(inline);
    var inlineForm=inline.querySelector('[data-review-form]');
    if(inlineForm)bind(inlineForm,'inline',function(){showDone(inline);syncSent();});
  }
  function syncSent(){if(prompt&&prompt.open)closePrompt(true);}

  /* ── Prompt ── */
  var prompt=null,returnFocus=null;
  if(get(KEY_SENT)==='1')return;
  var dismissed=parseInt(get(KEY_DISMISSED)||'0',10);
  if(dismissed&&Date.now()-dismissed<COOLDOWN_MS)return;
  if(get(KEY_SESSION,'session')==='1'||get(KEY_NL_SESSION,'session')==='1')return;
  if(typeof HTMLDialogElement!=='function')return;
  var source=inline&&inline.querySelector('[data-review-form]');
  if(!source)return;

  function build(){
    prompt=document.createElement('dialog');
    prompt.className='rvw-pop';
    prompt.setAttribute('aria-labelledby','rvw-pop-title');
    prompt.setAttribute('aria-describedby','rvw-pop-desc');
    var key=source.querySelector('[name="access_key"]').value;
    prompt.innerHTML=
      '<button type="button" class="nl-close rvw-x" data-review-close aria-label="Close website review prompt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+
      '<div class="rvw-pop-in">'+
        '<p class="rvw-kicker">Free website review</p>'+
        '<h2 class="rvw-title" id="rvw-pop-title" tabindex="-1"></h2>'+
        '<p class="rvw-desc" id="rvw-pop-desc">Tell us a little about your business and we\'ll show you what we would improve.</p>'+
        '<form class="rvw-form" data-review-form novalidate>'+
          '<input type="hidden" name="access_key" value="">'+
          '<input type="checkbox" name="botcheck" class="nl-hp" tabindex="-1" aria-hidden="true">'+
          '<div class="nl-field"><label for="rvw-p-name">Name</label><input id="rvw-p-name" name="name" type="text" autocomplete="name" maxlength="80" required></div>'+
          '<div class="nl-field"><label for="rvw-p-email">Email</label><input id="rvw-p-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" required></div>'+
          '<div class="nl-field"><label for="rvw-p-site">Website URL <span class="rvw-opt">(optional)</span></label><input id="rvw-p-site" name="website" type="text" inputmode="url" autocomplete="url" autocapitalize="none" maxlength="300" placeholder="yourcompany.com"></div>'+
          '<p class="nl-error" role="alert" data-review-error hidden></p>'+
          '<button type="submit" class="btn btn-accent btn-block rvw-submit">Get My Free Website Review</button>'+
          '<button type="button" class="rvw-keep" data-review-close>Keep Reading</button>'+
          '<p class="rvw-fine">We reply about your website only. This does not sign you up for emails.</p>'+
        '</form>'+
        '<div class="rvw-done" data-review-done hidden tabindex="-1">'+
          '<p class="rvw-kicker">Request received</p>'+
          '<h2 class="rvw-title">Thanks. We\'ll take a <em>look.</em></h2>'+
          '<p class="rvw-desc">We will review your website and reply by email with what we would improve.</p>'+
          '<button type="button" class="btn btn-outline rvw-continue" data-review-close>Keep Reading</button>'+
        '</div>'+
      '</div>';
    prompt.querySelector('[name="access_key"]').value=key;
    prompt.querySelector('#rvw-pop-title').textContent=ctx.headline;
    document.body.appendChild(prompt);
    Array.prototype.forEach.call(prompt.querySelectorAll('[data-review-close]'),function(b){b.addEventListener('click',function(){closePrompt(false);});});
    prompt.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();closePrompt(false);}});
    bind(prompt.querySelector('[data-review-form]'),'popup',function(){
      showDone(prompt);
      if(inline)showDone(inline);
    });
  }

  function closePrompt(silent){
    if(!prompt||!prompt.open)return;
    var sent=get(KEY_SENT)==='1';
    if(!sent&&!silent){set(KEY_DISMISSED,String(Date.now()));track('review_popup_dismiss');}
    var done=function(){
      prompt.classList.remove('is-closing');prompt.close();
      if(returnFocus&&document.contains(returnFocus)&&returnFocus.focus)returnFocus.focus({preventScroll:true});
    };
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    prompt.classList.add('is-closing');
    reduce?done():setTimeout(done,160);
  }

  /* Never interrupt someone typing in a form, using the menu, or in another dialog. */
  function busy(){
    var a=document.activeElement;
    if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return true;
    if(document.body.classList.contains('nav-open'))return true;
    if(document.querySelector('dialog[open]'))return true;
    return false;
  }
  function open(){
    if(document.hidden||busy()){setTimeout(open,2500);return;}
    if(get(KEY_SENT)==='1'||get(KEY_SESSION,'session')==='1'||get(KEY_NL_SESSION,'session')==='1')return;
    if(!prompt)build();
    returnFocus=document.activeElement;
    set(KEY_SESSION,'1','session');
    prompt.show(); /* non-modal: the article stays readable and scrollable */
    prompt.querySelector('#rvw-pop-title').focus({preventScroll:true});
    track('review_popup_view');
  }

  /* Engagement: 60% depth reached and 15s of active reading (visible tab,
     interaction within the last 30s). Both must be true. */
  var active=0,lastAct=Date.now(),reached=false,fired=false,q=false;
  function depth(){
    var d=document.documentElement,total=Math.max(d.scrollHeight,document.body.scrollHeight);
    return total>0?(window.pageYOffset+window.innerHeight)/total:0;
  }
  function check(){
    if(fired)return;
    if(reached&&active>=ACTIVE_MS){fired=true;clearInterval(tick);open();}
  }
  function act(){lastAct=Date.now();}
  window.addEventListener('scroll',function(){
    act();
    if(q)return;q=true;
    requestAnimationFrame(function(){q=false;if(window.pageYOffset>0&&depth()>=DEPTH){reached=true;check();}});
  },{passive:true});
  ['keydown','pointermove','pointerdown','touchstart'].forEach(function(t){window.addEventListener(t,act,{passive:true});});
  var tick=setInterval(function(){
    if(document.hidden||Date.now()-lastAct>IDLE_MS)return;
    active+=1000;check();
  },1000);
})();
