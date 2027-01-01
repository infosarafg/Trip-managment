/* الشريط الجانبي — مشترك بين واجهة الزبون وواجهة الأدمن.
   الحاسوب: مخفي دائماً، يخرج عند تمرير الفأرة على الحافة اليمنى ويدخل عند ابتعادها (بلا زر).
   الجوال: يُفتح بزر ☰ فوق الصفحة مع خلفية معتمة. */
(function(){
var R=document.documentElement,K='sb_closed',mq=matchMedia('(max-width:860px)');
R.classList.add('sb-closed');var tm;
function aside(){return document.querySelector('aside')}
function sync(){var b=document.querySelector('.burger'),a=aside();if(!b||!a)return;b.setAttribute('aria-expanded',String(mq.matches?a.classList.contains('open'):!R.classList.contains('sb-closed')))}
window.toggleSB=function(force){var a=aside();if(!a)return;
 if(mq.matches){a.classList.toggle('open',typeof force=='boolean'?force:undefined)}
 else{peek(typeof force=='boolean'?force:!R.classList.contains('sb-peek'))}
 sync()};
function peek(on){clearTimeout(tm);if(mq.matches||!R.classList.contains('sb-closed'))return;if(on)R.classList.add('sb-peek');else tm=setTimeout(function(){R.classList.remove('sb-peek')},320)}
document.addEventListener('DOMContentLoaded',function(){var a=aside();if(!a)return;
 var h=document.createElement('div');h.id='sbh';h.onmouseenter=function(){peek(1)};h.onmouseleave=function(){peek(0)};a.after(h);
 a.addEventListener('mouseenter',function(){peek(1)});a.addEventListener('mouseleave',function(){peek(0)});
 var k=document.createElement('div');k.id='sbk';k.onclick=function(){toggleSB(false)};h.after(k);
 var x=document.createElement('button');x.className='sbx';x.setAttribute('aria-label','إخفاء القائمة');x.innerHTML='<i class="fa-solid fa-xmark"></i>';x.onclick=function(){toggleSB(false)};a.insertBefore(x,a.firstChild);
 a.addEventListener('click',function(e){if(mq.matches&&e.target.closest('nav a'))a.classList.remove('open')});
 new MutationObserver(sync).observe(a,{attributes:true,attributeFilter:['class']});sync()});
document.addEventListener('keydown',function(e){if(e.key=='Escape'&&mq.matches)toggleSB(false)});
mq.addEventListener&&mq.addEventListener('change',function(){var a=aside();a&&a.classList.remove('open');sync()});
})();
