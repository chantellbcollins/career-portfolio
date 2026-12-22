/* The one global header behavior, footer, cookie bar and Google Analytics setup for every page.
   Change them here only. Each page loads this file with <script src="site.js" defer></script>.
   It carries its own styles, so it looks the same whatever CSS a page uses. */
(function(){
  var GA_ID='G-Y9PWLV04RR';
  var CONSENT_KEY='cc-consent';
  var EVENTS={cta_schedule_call_clicked:'click_book_calendar',cta_linkedin_clicked:'click_linkedin_profile'};

  var css=
    'html{overflow-y:scroll}'+ // short pages keep the scrollbar, so they line up with long ones
    '#siteFooter{box-sizing:border-box;max-width:1024px;margin:0 auto;padding:96px 24px;text-align:left}'+
    '#siteFooter,#consentBanner{font:400 16px/24px Inter,system-ui,-apple-system,sans-serif;color:#2f241d}'+
    '#siteFooter p,#consentBanner p{margin:0;font:inherit;color:inherit}'+
    '#siteFooter .sf-bold{font-weight:700}'+
    '#siteFooter a,#siteFooter button,#consentBanner a{font:inherit;color:#8c6121;text-decoration:underline;background:none;border:0;padding:0;cursor:pointer}'+
    '#siteFooter a:hover,#siteFooter button:hover,#consentBanner a:hover{color:#96482c}'+
    '#consentBanner{position:fixed;left:0;right:0;bottom:0;z-index:50;display:none;background:#f0eae6;border-top:1px solid #92725c;text-align:left}'+
    '#consentBanner .sf-row{box-sizing:border-box;max-width:1024px;margin:0 auto;padding:16px 24px;display:flex;flex-direction:column;gap:16px}'+
    '@media (min-width:640px){#consentBanner .sf-row{flex-direction:row;align-items:center;gap:24px}#consentBanner .sf-row p{flex:1}}'+
    '#consentBanner .sf-actions{display:flex;gap:8px;flex-shrink:0}'+
    '#consentBanner .sf-actions button{font:inherit;padding:16px;border-radius:8px;border:1px solid #92725c;background:transparent;color:#2f241d;cursor:pointer}'+
    '#consentBanner .sf-actions button:hover{background:rgba(146,114,92,.4)}'+
    '#consentBanner .sf-actions #consentAccept{background:#8c6121;border-color:#8c6121;color:#fff}'+
    '#consentBanner .sf-actions #consentAccept:hover{background:#f8f4f2;color:#8c6121}'+
    '#siteFooter a:focus-visible,#siteFooter button:focus-visible,#consentBanner a:focus-visible,#consentBanner button:focus-visible{outline:2px solid #8c6121;outline-offset:2px}';

  var style=document.createElement('style');
  style.textContent=css;
  document.head.appendChild(style);

  document.body.insertAdjacentHTML('beforeend',
    '<footer id="siteFooter"><p><span class="sf-bold">&copy; 2026 Chantell Collins, <a href="design-system">design system</a> included.</span> '+
    'A few clicks get tracked here once you accept cookies. Timer settings are cleared when you close the tab. '+
    'See <a href="privacy">privacy policy</a> or <button type="button" id="cookieSettingsBtn">cookie settings</button>.</p></footer>'+
    '<div id="consentBanner" role="region" aria-label="Cookie notice">'+
      '<div class="sf-row" id="consentMain">'+
        '<p>Cookies count page visits, booking clicks and LinkedIn clicks. See the <a href="privacy">privacy page</a>.</p>'+
        '<div class="sf-actions"><button type="button" id="consentReject">Reject</button><button type="button" id="consentAccept">Accept</button></div>'+
      '</div>'+
      '<div class="sf-row" id="consentConfirm" role="status" style="display:none"></div>'+
    '</div>');

  // Header: off screen until the page has scrolled 100px, then it slides in and stays.
  // A page too short to scroll that far shows it from the start.
  var header=document.getElementById('siteHeader');
  if(header){
    var short=false;
    var updateHeader=function(){
      var on=short||scrollY>100;
      header.classList.toggle('-translate-y-full',!on);
      header.classList.toggle('translate-y-0',on);
    };
    var measure=function(){
      var root=document.documentElement;
      root.classList.remove('short-page');
      short=root.scrollHeight-innerHeight<=100;
      root.classList.toggle('short-page',short);
      updateHeader();
    };
    measure();
    addEventListener('load',measure);
    addEventListener('resize',measure);
    addEventListener('scroll',updateHeader,{passive:true});
  }

  // Google Analytics 4 in basic consent mode: nothing loads until a visitor accepts.
  function loadGA(){
    window['ga-disable-'+GA_ID]=false;
    if(window.gaLoaded){window.gtag('consent','update',{analytics_storage:'granted'});return}
    window.gaLoaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted'});
    window.gtag('js',new Date());
    window.gtag('config',GA_ID);
    var s=document.createElement('script');
    s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(s);
  }
  function stopGA(){
    window['ga-disable-'+GA_ID]=true;
    if(window.gaLoaded)window.gtag('consent','update',{analytics_storage:'denied'});
    // Delete the Google Analytics cookies now, on this host and on each parent domain.
    document.cookie.split('; ').forEach(function(c){
      var name=c.split('=')[0],parts=location.hostname.split('.');
      if(!/^_ga(_|$)/.test(name))return;
      var end=name+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      document.cookie=end;
      for(;parts.length>1;parts.shift())document.cookie=end+';domain=.'+parts.join('.');
    });
  }
  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('[data-t]');
    if(el&&EVENTS[el.dataset.t]&&window.gaLoaded)window.gtag('event',EVENTS[el.dataset.t]);
  },true);

  var banner=document.getElementById('consentBanner'),
      main=document.getElementById('consentMain'),
      done=document.getElementById('consentConfirm'),
      timer=0;
  // The bar is fixed to the bottom, so reserve its height to keep content visible.
  function reserve(){document.body.style.paddingBottom=banner.offsetHeight+'px'}
  function show(){main.style.display='';done.style.display='none';banner.style.display='block';reserve()}
  function hide(){banner.style.display='none';document.body.style.paddingBottom=''}
  function choose(value,message){
    try{localStorage.setItem(CONSENT_KEY,value)}catch(e){}
    if(value==='granted')loadGA();else stopGA();
    main.style.display='none';done.textContent=message;done.style.display='';reserve();
    setTimeout(hide,1100);
  }
  document.getElementById('consentAccept').addEventListener('click',function(){choose('granted','Cookies accepted.')});
  document.getElementById('consentReject').addEventListener('click',function(){choose('denied','Cookies rejected.')});
  document.getElementById('cookieSettingsBtn').addEventListener('click',show);
  addEventListener('resize',function(){
    if(banner.style.display!=='block')return;
    clearTimeout(timer);timer=setTimeout(reserve,150);
  });

  var saved=null;
  try{saved=localStorage.getItem(CONSENT_KEY)}catch(e){}
  if(saved==='granted')loadGA();else if(saved!=='denied')show();
})();
