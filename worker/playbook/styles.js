/* Styles for the Playbook pages. Dark, minimal, DOTCOMJAY: the same black, red accent,
   Barlow Condensed display type and Inter body text as the /learn pages. Loaded after /styles.css,
   which supplies the fonts, design tokens and .btn. */

const BASE = `
:root{--pb-bg:#0B0B0B;--pb-panel:#141414;--pb-panel-2:#1B1B1B;--pb-line:rgba(255,255,255,.1);--pb-line-2:rgba(255,255,255,.18);--pb-text:#F4F4F4;--pb-muted:rgba(255,255,255,.74);--pb-faint:rgba(255,255,255,.58);--pb-red:#D92727;--pb-red-hi:#E2453D;--pb-top:64px;}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;}
body.pa,body.pb{margin:0;background:var(--pb-bg);color:var(--pb-text);font-family:var(--sans);}
.pa ::selection,.pb ::selection{background:var(--pb-red);color:#fff;}
.pa a:focus-visible,.pb a:focus-visible,.pa button:focus-visible,.pb button:focus-visible,.pb summary:focus-visible,.pb input:focus-visible{outline:2px solid #fff;outline-offset:3px;}
.btn .arrow{transition:transform .2s var(--ease);}
.btn:hover .arrow{transform:translateX(3px);}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important;}}
`;

export const LOGIN_CSS = BASE + `
.pa-wrap{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.25rem;padding:2rem 1.1rem;background:radial-gradient(ellipse 70% 50% at 50% 0%,rgba(217,39,39,.16),transparent 70%),var(--pb-bg);}
.pa-card{width:min(420px,100%);padding:2rem 1.5rem 1.6rem;border:1px solid var(--pb-line-2);border-top:4px solid var(--pb-red);border-radius:14px;background:var(--pb-panel);text-align:center;}
.pa-logo{display:block;height:30px;width:auto;margin:0 auto 1.4rem;}
.pa-eyebrow{font-size:.72rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--pb-red-hi);}
.pa-title{margin-top:.5rem;font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:clamp(2rem,8vw,2.5rem);line-height:.95;color:#fff;}
.pa-by{margin-top:.35rem;font-size:.9rem;font-weight:600;color:var(--pb-muted);}
.pa-text{margin-top:1rem;font-size:.98rem;line-height:1.55;color:var(--pb-muted);}
.pa-error{margin-top:1rem;padding:.7rem .85rem;border-radius:var(--r-md);background:rgba(217,39,39,.2);border:1px solid var(--pb-red-hi);font-size:.92rem;font-weight:600;color:#fff;text-align:left;}
.pa-form{margin-top:1.2rem;display:grid;gap:.5rem;text-align:left;}
.pa-form label{font-size:.82rem;font-weight:700;color:rgba(255,255,255,.82);}
.pa-field{position:relative;}
.pa-field input{width:100%;min-height:52px;padding:.7rem 4.6rem .7rem .9rem;font:400 17px/1.3 var(--sans);color:var(--ink);background:#fff;border:2px solid #fff;border-radius:var(--r-md);}
.pa-field input:focus{outline:none;border-color:var(--pb-red-hi);}
.pa-field input[aria-invalid="true"]{border-color:var(--pb-red-hi);}
.pa-show{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:44px;min-width:60px;border:0;border-radius:var(--r-sm);background:transparent;font:700 .82rem var(--sans);color:#555;cursor:pointer;}
.pa-show:hover{color:#111;}
.pa-btn{margin-top:.6rem;width:100%;min-height:52px;}
.pa-btn:disabled{opacity:.6;cursor:not-allowed;}
.pa-help{margin-top:1rem;font-size:.84rem;line-height:1.5;color:var(--pb-faint);}
.pa-foot{font-size:.84rem;color:var(--pb-faint);}
.pa-foot a{color:rgba(255,255,255,.75);}
.pa-foot a:hover{color:#fff;}
`;

export const PORTAL_CSS = BASE + `
/* Top bar */
.pb-top{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:.75rem;height:var(--pb-top);padding:0 clamp(.9rem,3vw,1.5rem);background:rgba(11,11,11,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--pb-line);}
.pb-brand{display:flex;align-items:center;gap:.75rem;color:#fff;text-decoration:none;min-width:0;}
.pb-brand img{height:26px;width:auto;flex:none;}
.pb-brand span{display:flex;flex-direction:column;line-height:1.05;min-width:0;}
.pb-brand b{font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:1.05rem;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pb-brand small{font-size:.72rem;color:var(--pb-faint);font-weight:600;}
.pb-logout{margin-left:auto;}
.pb-logout button{min-height:44px;padding:0 .9rem;border:1px solid var(--pb-line-2);border-radius:var(--r-md);background:transparent;color:rgba(255,255,255,.82);font:600 .85rem var(--sans);cursor:pointer;}
.pb-logout button:hover{border-color:#fff;color:#fff;}
.pb-menu{display:none;align-items:center;gap:.5rem;min-height:44px;min-width:44px;padding:0 .4rem;border:0;background:transparent;color:#fff;font:700 .85rem var(--sans);cursor:pointer;}
.pb-menu-i,.pb-menu-i::before,.pb-menu-i::after{display:block;width:18px;height:2px;background:#fff;border-radius:2px;position:relative;}
.pb-menu-i::before,.pb-menu-i::after{content:'';position:absolute;left:0;}
.pb-menu-i::before{top:-6px;}.pb-menu-i::after{top:6px;}

/* Layout */
.pb-shell{display:grid;grid-template-columns:290px minmax(0,1fr);min-height:calc(100svh - var(--pb-top));}
.pb-side{position:sticky;top:var(--pb-top);align-self:start;height:calc(100svh - var(--pb-top));overflow:auto;padding:1.1rem .85rem 2rem;border-right:1px solid var(--pb-line);background:#0E0E0E;overscroll-behavior:contain;}
.pb-main{min-width:0;padding:clamp(1.25rem,3vw,2.25rem) clamp(1.1rem,4vw,3.5rem) 3rem;}
.pb-side-home{display:block;padding:.65rem .7rem;border-radius:var(--r-md);font-weight:700;font-size:.92rem;color:#fff;text-decoration:none;}
.pb-side-home:hover,.pb-side a:hover{background:rgba(255,255,255,.06);}
.pb-side [aria-current="page"]{background:rgba(217,39,39,.16);box-shadow:inset 3px 0 0 var(--pb-red);}
.pb-side-prog{margin:.35rem .7rem 1rem;}
.pb-side-prog p{margin-top:.45rem;font-size:.76rem;color:var(--pb-faint);}
.pb-side-mod{border-top:1px solid var(--pb-line);}
.pb-side-mod summary{display:flex;align-items:center;gap:.6rem;padding:.75rem .7rem;cursor:pointer;list-style:none;border-radius:var(--r-md);}
.pb-side-mod summary::-webkit-details-marker{display:none;}
.pb-side-mod summary:hover{background:rgba(255,255,255,.05);}
.pb-side-n{font-family:var(--display);font-weight:800;font-size:.95rem;color:var(--pb-red-hi);}
.pb-side-t{flex:1;font-weight:700;font-size:.9rem;line-height:1.25;color:#fff;}
.pb-side-c{font-size:.72rem;color:var(--pb-faint);white-space:nowrap;}
.pb-side-mod ul{list-style:none;margin:0 0 .6rem;padding:0;}
.pb-side-mod a{display:flex;align-items:flex-start;gap:.55rem;padding:.5rem .7rem .5rem 1.05rem;border-radius:var(--r-md);font-size:.86rem;line-height:1.35;color:var(--pb-muted);text-decoration:none;}
.pb-side-lab{font-weight:700;color:#fff!important;}
.pb-tick{flex:none;width:14px;height:14px;margin-top:2px;border:1.5px solid rgba(255,255,255,.35);border-radius:50%;}
.is-done > .pb-tick,.pb-side a.is-done .pb-tick{border-color:var(--pb-red);background:var(--pb-red) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='4'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/10px no-repeat;}
.pb-scrim{display:none;}

/* Progress bars */
.pb-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;}
.pb-bar span{display:block;height:100%;width:0;background:var(--pb-red);border-radius:99px;transition:width .4s var(--ease);}
.pb-bar--lg{height:8px;}

/* Type */
.pb-eyebrow{font-size:.74rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--pb-red-hi);}
.pb-eyebrow span{color:var(--pb-muted);}
.pb-h1{margin-top:.7rem;font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:clamp(2.4rem,6vw,4.4rem);line-height:.92;letter-spacing:-.01em;color:#fff;text-wrap:balance;}
.pb-h1 em{font-style:normal;color:var(--pb-red-hi);display:block;}
.pb-h1--page{font-size:clamp(2rem,4.6vw,3.2rem);margin-top:.4rem;}
.pb-h2{font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:clamp(1.5rem,3vw,2rem);line-height:1;color:#fff;}
.pb-h3{margin:1.6rem 0 .7rem;font-family:var(--display);font-weight:700;text-transform:uppercase;font-size:1.2rem;letter-spacing:.02em;color:#fff;}
.pb-lede{margin-top:1rem;max-width:40rem;font-size:clamp(1.02rem,1.6vw,1.2rem);line-height:1.6;color:var(--pb-muted);}
.pb-lede--page{font-size:1.05rem;}
.pb-sub{margin:-.25rem 0 .85rem;max-width:40rem;color:var(--pb-muted);font-size:.95rem;line-height:1.55;}
.pb-fine{margin-top:1.5rem;max-width:44rem;font-size:.84rem;line-height:1.55;color:var(--pb-faint);}
.pb-btn{min-height:52px;padding-left:1.5rem;padding-right:1.25rem;}
.pb-btn--sm{min-height:44px;}
.pb-ghost{display:inline-flex;align-items:center;min-height:44px;padding:0 .4rem;border:0;background:transparent;font:700 .92rem var(--sans);color:#fff;text-decoration:underline;text-decoration-color:var(--pb-red-hi);text-underline-offset:4px;cursor:pointer;}

/* Dashboard */
.pb-hero{max-width:56rem;padding-bottom:2rem;}
.pb-hero-act{margin-top:1.6rem;display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1.25rem;}
.pb-continue-note{margin-top:.75rem;font-size:.86rem;color:var(--pb-faint);}
.pb-overall{margin-top:1.6rem;max-width:30rem;}
.pb-overall p{margin-top:.5rem;font-size:.86rem;color:var(--pb-muted);}
.pb-sec{padding:2rem 0;border-top:1px solid var(--pb-line);}
.pb-how{list-style:none;margin:1.2rem 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;counter-reset:how;}
.pb-how li{counter-increment:how;padding:1.1rem 1.1rem 1.2rem;border:1px solid var(--pb-line);border-radius:12px;background:var(--pb-panel);}
.pb-how li::before{content:counter(how,decimal-leading-zero);display:block;font-family:var(--display);font-weight:800;color:var(--pb-red-hi);font-size:1.1rem;}
.pb-how b{display:block;margin-top:.35rem;color:#fff;}
.pb-how span{display:block;margin-top:.35rem;font-size:.92rem;line-height:1.55;color:var(--pb-muted);}
.pb-mods{list-style:none;margin:1.2rem 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;}
.pb-mod{display:flex;flex-direction:column;padding:1.3rem 1.2rem 1.2rem;border:1px solid var(--pb-line);border-top:3px solid var(--pb-red);border-radius:12px;background:var(--pb-panel);}
.pb-mod-top{display:flex;justify-content:space-between;gap:1rem;font-size:.74rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--pb-red-hi);}
.pb-mod-c{color:var(--pb-faint);letter-spacing:.04em;}
.pb-mod h3{margin-top:.5rem;font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:1.6rem;line-height:1;color:#fff;}
.pb-mod p{margin-top:.55rem;font-size:.93rem;line-height:1.55;color:var(--pb-muted);}
.pb-mod .pb-bar{margin-top:auto;}
.pb-mod p + .pb-bar{margin-top:1rem;}
.pb-mod-meta{font-size:.8rem!important;color:var(--pb-faint)!important;}
.pb-mod-link{margin-top:.8rem;display:inline-flex;align-items:center;gap:.4rem;min-height:44px;font-weight:700;color:#fff;text-decoration:none;}
.pb-mod-link:hover{color:var(--pb-red-hi);}
.pb-res-teaser{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem 2rem;}
.pb-res-teaser p{margin-top:.5rem;max-width:36rem;color:var(--pb-muted);}

/* Articles */
.pb-article{max-width:42rem;}
.pb-article--wide{max-width:60rem;}
.pb-crumb{font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--pb-faint);}
.pb-crumb a{color:var(--pb-red-hi);text-decoration:none;}
.pb-meta{margin-top:.6rem;font-size:.86rem;color:var(--pb-faint);}
.pb-prose{margin-top:1.25rem;max-width:40rem;font-size:1.0625rem;line-height:1.65;color:rgba(255,255,255,.88);}
.pb-prose > * + *{margin-top:.85rem;}
.pb-prose > h3 + *{margin-top:.5rem;}
.pb-prose h3{margin-top:1.6rem;font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:1.35rem;line-height:1.05;color:#fff;}
.pb-prose ul,.pb-prose ol{padding-left:1.3rem;}
.pb-prose li + li{margin-top:.35rem;}
.pb-prose li::marker{color:var(--pb-red-hi);}
.pb-prose b{color:#fff;}
.pb-prose a,.pb-disclose a{color:#fff;text-decoration:underline;text-decoration-color:var(--pb-red-hi);text-underline-offset:3px;}
.pb-prose code{overflow-wrap:anywhere;padding:.1rem .35rem;border-radius:4px;background:rgba(255,255,255,.08);font-size:.92em;}
.pb-callout{padding:.85rem 1rem;border-left:3px solid var(--pb-red);border-radius:0 10px 10px 0;background:rgba(217,39,39,.1);}
.pb-note{font-size:.9rem;color:var(--pb-faint);font-style:italic;}
.pb-compare{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem;}
.pb-compare > div{padding:1rem;border:1px solid var(--pb-line);border-radius:12px;background:var(--pb-panel);font-size:.95rem;line-height:1.55;}
.pb-compare h4{font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:1.25rem;color:#fff;}
.pb-compare p{margin-top:.5rem;}
.pb-eg{color:var(--pb-faint);font-size:.88rem;}

/* Completion + pager */
.pb-done-row{margin-top:2rem;padding-top:1.25rem;border-top:1px solid var(--pb-line);}
.pb-done{display:inline-flex;align-items:center;gap:.7rem;min-height:52px;padding:0 1.2rem;border:1.5px solid var(--pb-line-2);border-radius:var(--r-md);background:transparent;color:#fff;font:700 .95rem var(--sans);cursor:pointer;}
.pb-done:hover{border-color:#fff;}
.pb-done-box{width:20px;height:20px;border:2px solid rgba(255,255,255,.5);border-radius:4px;}
.pb-done[aria-pressed="true"]{border-color:var(--pb-red);background:rgba(217,39,39,.14);}
.pb-done[aria-pressed="true"] .pb-done-box{border-color:var(--pb-red);background:var(--pb-red) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.5'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/14px no-repeat;}
.pb-pager{margin-top:1rem;display:grid;grid-template-columns:1fr 1fr;gap:.8rem;}
.pb-pager a{display:flex;flex-direction:column;gap:.2rem;padding:.9rem 1rem;border:1px solid var(--pb-line);border-radius:10px;color:#fff;text-decoration:none;font-weight:700;font-size:.95rem;line-height:1.3;}
.pb-pager a:hover{border-color:var(--pb-line-2);background:rgba(255,255,255,.03);}
.pb-pager small{font-size:.72rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--pb-red-hi);}
.pb-next{text-align:right;grid-column:2;}

/* Lab */
.pb-toc{margin-top:1rem;display:flex;flex-wrap:wrap;gap:.5rem;}
.pb-toc a{padding:.45rem .8rem;border:1px solid var(--pb-line);border-radius:99px;font-size:.82rem;font-weight:700;color:var(--pb-muted);text-decoration:none;}
.pb-toc a:hover{color:#fff;border-color:var(--pb-line-2);}
.pb-lab-sec{margin-top:2rem;padding-top:1.6rem;border-top:1px solid var(--pb-line);scroll-margin-top:calc(var(--pb-top) + 16px);}
.pb-lab-sec > .pb-h2{margin-bottom:.75rem;}
.pb-steps{margin:0;max-width:44rem;padding-left:1.4rem;display:grid;gap:.55rem;font-size:1.0625rem;line-height:1.6;color:rgba(255,255,255,.88);}
.pb-steps li::marker{color:var(--pb-red-hi);font-weight:800;}
.pb-io{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;}
.pb-io + .pb-io{margin-top:.75rem;}
.pb-io > div{padding:.9rem 1rem;border:1px solid var(--pb-line);border-radius:10px;background:var(--pb-panel);min-width:0;}
.pb-io-out{border-color:rgba(217,39,39,.35)!important;}
.pb-io span,.pb-sample span{font-size:.7rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--pb-red-hi);}
.pb-io-label{margin-top:.3rem;font-size:.85rem;font-weight:700;color:#fff;}
.pb-io pre,.pb-prompt pre,.pb-sample pre{margin-top:.5rem;white-space:pre-wrap;overflow-wrap:anywhere;font:400 .9rem/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:rgba(255,255,255,.86);}
.pb-prompt + .pb-prompt{margin-top:.75rem;}
.pb-prompt{border:1px solid var(--pb-line);border-radius:10px;background:var(--pb-panel);overflow:hidden;}
.pb-prompt-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.6rem .6rem .6rem 1rem;border-bottom:1px solid var(--pb-line);background:var(--pb-panel-2);}
.pb-prompt-head h4{font-weight:700;font-size:.95rem;color:#fff;}
.pb-prompt pre{margin:0;padding:1rem;max-height:420px;overflow:auto;}
.pb-copy{flex:none;min-height:44px;padding:0 .9rem;border:1px solid var(--pb-line-2);border-radius:var(--r-md);background:transparent;color:#fff;font:700 .82rem var(--sans);cursor:pointer;}
.pb-copy:hover{border-color:#fff;}
.pb-copy.is-copied{border-color:var(--pb-red);background:var(--pb-red);}
.pb-assign{padding:1.2rem 1.2rem 1.3rem;border:1px solid var(--pb-line);border-left:4px solid var(--pb-red);border-radius:10px;background:var(--pb-panel);}
.pb-assign h3{font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:1.35rem;color:#fff;}
.pb-assign p{margin-top:.5rem;max-width:44rem;font-size:1.0625rem;line-height:1.6;color:rgba(255,255,255,.88);}
.pb-checks{list-style:none;margin:0;padding:0;display:grid;gap:.5rem;}
.pb-checks label{display:flex;align-items:flex-start;gap:.75rem;min-height:44px;padding:.65rem .9rem;font-size:1rem;border:1px solid var(--pb-line);border-radius:10px;background:var(--pb-panel);cursor:pointer;line-height:1.45;}
.pb-checks input{flex:none;width:20px;height:20px;margin-top:1px;accent-color:var(--pb-red);}
.pb-checks input:checked + span{color:var(--pb-faint);text-decoration:line-through;text-decoration-color:rgba(255,255,255,.35);}
.pb-dl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem;}
.pb-dl a{display:flex;flex-direction:column;gap:.3rem;height:100%;padding:1rem 1.05rem;border:1px solid var(--pb-line);border-radius:10px;background:var(--pb-panel);color:#fff;text-decoration:none;}
.pb-dl a:hover{border-color:var(--pb-red);}
.pb-dl b{font-weight:700;}
.pb-dl span{font-size:.88rem;line-height:1.5;color:var(--pb-muted);}
.pb-dl em{margin-top:auto;padding-top:.4rem;font-style:normal;font-size:.78rem;color:var(--pb-red-hi);font-weight:700;}
.pb-disclose{padding:.9rem 1rem;border:1px solid var(--pb-line);border-radius:10px;background:var(--pb-panel);font-size:.88rem;line-height:1.55;color:var(--pb-muted);}
.pb-disclose b{color:#fff;}
.pb-tools{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem;}
.pb-tools li{display:flex;flex-direction:column;gap:.35rem;padding:1rem;border:1px solid var(--pb-line);border-radius:10px;background:var(--pb-panel);}
.pb-tools b{color:#fff;}
.pb-tools span{font-size:.88rem;line-height:1.5;color:var(--pb-muted);}
.pb-tools p{margin-top:auto;padding-top:.3rem;font-size:.86rem;}
.pb-tools a{color:#fff;font-weight:700;text-decoration:underline;text-decoration-color:var(--pb-red-hi);text-underline-offset:3px;}
.pb-tool-soon{color:var(--pb-faint)!important;font-style:italic;}
.pb-aff{display:inline-block;margin-left:.3rem;padding:.1rem .45rem;border:1px solid var(--pb-line-2);border-radius:99px;font-size:.7rem!important;color:var(--pb-muted);}

/* Workflow diagram */
.pb-flow{padding:1.2rem;border:1px solid var(--pb-line);border-radius:14px;background:radial-gradient(ellipse at 50% 0%,rgba(217,39,39,.1),transparent 70%),var(--pb-panel);}
.pb-flow-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem 1rem;}
.pb-flow-head h3{font-family:var(--display);font-weight:800;text-transform:uppercase;font-size:1.3rem;color:#fff;}
.pb-sim-badge{padding:.25rem .6rem;border:1px dashed rgba(255,255,255,.45);border-radius:99px;font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.85);}
.pb-flow-note{margin-top:.5rem;font-size:.86rem;line-height:1.5;color:var(--pb-faint);}
.pb-flow-nodes{list-style:none;margin:1.1rem 0 0;padding:0;display:flex;gap:1.6rem;overflow-x:auto;padding-bottom:.4rem;}
.pb-flow-li{position:relative;flex:1 0 140px;}
.pb-flow-li:not(:last-child)::after{content:'';position:absolute;top:50%;right:-1.25rem;width:.9rem;height:2px;background:rgba(255,255,255,.3);}
.pb-node{width:100%;height:100%;min-height:88px;display:flex;flex-direction:column;align-items:flex-start;gap:.35rem;padding:.75rem .8rem;border:1.5px solid var(--pb-line-2);border-radius:10px;background:#101010;color:#fff;text-align:left;cursor:pointer;transition:border-color .2s var(--ease),background .2s var(--ease),transform .2s var(--ease);}
.pb-node:hover{border-color:rgba(255,255,255,.5);}
.pb-node-k{font-size:.66rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--pb-faint);}
.pb-node-l{font-weight:700;font-size:.9rem;line-height:1.3;}
.pb-node--trigger .pb-node-k{color:#F2B84B;}
.pb-node--ai .pb-node-k{color:var(--pb-red-hi);}
.pb-node--tool .pb-node-k{color:#6FB3F2;}
.pb-node--human .pb-node-k{color:#7CD38A;}
.pb-node--output .pb-node-k{color:#C9A7F5;}
.pb-node[aria-pressed="true"]{border-color:var(--pb-red);background:rgba(217,39,39,.14);}
.pb-node.is-run{border-color:#fff;transform:translateY(-2px);}
.pb-node.is-past{border-color:rgba(217,39,39,.55);}
.pb-node-d{display:none;}
.pb-flow-panel{margin-top:1rem;padding:1rem 1.1rem;border:1px solid var(--pb-line);border-radius:10px;background:#0F0F0F;min-height:120px;}
.pb-flow-panel h4{font-weight:700;color:#fff;}
.pb-flow-panel .pb-panel-k{font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--pb-red-hi);}
.pb-flow-panel p{margin-top:.35rem;font-size:.94rem;line-height:1.55;color:var(--pb-muted);}
.pb-sample{margin-top:.7rem;padding:.7rem .8rem;border-radius:8px;background:rgba(255,255,255,.04);border:1px dashed rgba(255,255,255,.16);}
.pb-flow-ctrl{margin-top:1rem;display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1rem;}
html:not(.pbjs) .pb-node-d{display:block;margin-top:.5rem;font-size:.86rem;color:var(--pb-muted);}
html:not(.pbjs) .pb-flow-panel,html:not(.pbjs) .pb-flow-ctrl{display:none;}
html:not(.pbjs) .pb-flow-nodes{flex-direction:column;}

/* Tablet and phone */
@media(max-width:1100px){
  .pb-tools{grid-template-columns:repeat(2,minmax(0,1fr));}
}
@media(max-width:960px){
  .pb-menu{display:inline-flex;}
  .pb-shell{grid-template-columns:1fr;}
  .pb-side{position:fixed;z-index:40;top:var(--pb-top);left:0;bottom:0;height:auto;width:min(320px,86vw);transform:translateX(-102%);transition:transform .25s var(--ease);box-shadow:20px 0 40px rgba(0,0,0,.5);}
  .pb-side.is-open{transform:none;}
  .pb-scrim{position:fixed;z-index:35;inset:var(--pb-top) 0 0 0;background:rgba(0,0,0,.6);}
  .pb-scrim.is-open{display:block;}
  html:not(.pbjs) .pb-side{position:static;transform:none;width:auto;box-shadow:none;border-right:0;border-bottom:1px solid var(--pb-line);}
  .pb-how,.pb-compare{grid-template-columns:1fr;}
  .pb-side-mod summary,.pb-side-home{min-height:44px;}
  .pb-side-mod a{min-height:44px;align-items:center;padding-top:.6rem;padding-bottom:.6rem;}
  .pb-side-mod a .pb-tick{margin-top:0;}
  .pb-mods{grid-template-columns:1fr;}
}
@media(max-width:700px){
  .pb-io,.pb-dl,.pb-tools{grid-template-columns:1fr;}
  .pb-flow{padding:1rem .85rem;}
  .pb-flow-nodes{flex-direction:column;gap:1rem;overflow:visible;}
  .pb-flow-li{flex:none;}
  .pb-flow-li:not(:last-child)::after{top:auto;right:auto;left:1.4rem;bottom:-.85rem;width:2px;height:.7rem;}
  .pb-node{min-height:0;}
  .pb-pager{grid-template-columns:1fr;}
  .pb-next{grid-column:auto;text-align:left;}
  .pb-hero-act .pb-btn{width:100%;}
  .pb-brand small{display:none;}
  .pb-prompt-head{flex-wrap:wrap;}
  .pb-main{padding:1.1rem 1rem 2.5rem;}
  .pb-lab-sec{margin-top:1.6rem;padding-top:1.3rem;}
  .pb-sec{padding:1.6rem 0;}
  .pb-hero{padding-bottom:1.6rem;}
  .pb-prompt pre{max-height:340px;}
  .pb-flow-panel{min-height:0;}
  .pb-toc a{display:inline-flex;align-items:center;min-height:44px;padding:0 .9rem;}
}
@media(max-width:380px){
  .pb-brand img{display:none;}
  .pb-menu-t{display:none;}
  .pb-top{gap:.5rem;}
  .pb-logout button{padding:0 .7rem;}
}
`;
