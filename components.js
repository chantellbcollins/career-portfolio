/* Behavior for the carousel (.scr) and the topic list (.topics).
   Used by index.html and design-system.html. */
(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)'),wide=matchMedia('(min-width:53.75em)');

  // Carousel: the list scrolls natively. The arrows move one view, and the counter counts views.
  document.querySelectorAll('[data-scr]').forEach(function(s){
    var ul=s.querySelector('ul'),items=[].slice.call(ul.children),pos=s.querySelector('[data-pos]'),
        say=s.querySelector('[data-say]'),arrows=[].slice.call(s.querySelectorAll('[data-d]')); // not every button: a build has its own
    function off(e){return e.offsetLeft-items[0].offsetLeft}
    function max(){return ul.scrollWidth-ul.clientWidth}
    function per(){return Math.max(1,Math.floor((ul.clientWidth+40)/(off(items[1])||1)))}
    function views(){return Math.ceil(items.length/per())}
    function view(){
      if(max()>4&&ul.scrollLeft>=max()-4)return views()-1;
      var b=0;items.forEach(function(e,i){if(off(e)<=ul.scrollLeft+8)b=i});
      return Math.floor(b/per());
    }
    function sync(){
      var v=view(),n=views(),p=per(),a=Math.max(1,Math.min(v*p+1,items.length-p+1)),z=Math.min(items.length,a+p-1); // the last view is always full
      var words=(z>a?a+' to '+z:a)+' of '+items.length;
      pos.textContent=(v+1)+'/'+n;
      if(say.textContent!==words)say.textContent=words;
      // aria-disabled, not disabled: a disabled button would drop keyboard focus at the end.
      arrows[0].setAttribute('aria-disabled',v===0);
      arrows[1].setAttribute('aria-disabled',v===n-1);
    }
    function go(d){
      var e=items[Math.max(0,Math.min(views()-1,view()+d))*per()];
      ul.scrollTo({left:off(e),behavior:calm.matches?'auto':'smooth'});
    }
    arrows.forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.d)})});
    ul.addEventListener('keydown',function(e){
      if(e.target!==ul||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
      e.preventDefault();go(e.key==='ArrowRight'?1:-1);
    });
    ul.addEventListener('scroll',sync,{passive:true});
    addEventListener('resize',sync);
    sync();
  });

  // Topic list: one panel open at a time. Below 860px a second tap closes it.
  document.querySelectorAll('[data-topics]').forEach(function(x){
    var btns=[].slice.call(x.querySelectorAll('button[aria-controls]'));
    function open(k){
      btns.forEach(function(b,i){
        b.setAttribute('aria-expanded',i===k);
        document.getElementById(b.getAttribute('aria-controls')).hidden=i!==k;
      });
    }
    btns.forEach(function(b,i){
      b.addEventListener('click',function(){
        open(b.getAttribute('aria-expanded')==='true'&&!wide.matches?-1:i);
        // Keep the tapped topic below the fixed header when a long panel above it closes.
        if(b.getBoundingClientRect().top<128)b.scrollIntoView({block:'start'});
      });
    });
    wide.addEventListener('change',function(){
      if(wide.matches&&!btns.some(function(b){return b.getAttribute('aria-expanded')==='true'}))open(0);
    });
  });
})();
