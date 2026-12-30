/* الهوية (الاسم + الشعار): تُقرأ من إعدادات الأدمن المخزّنة في localStorage وتُطبَّق على كل الصفحات:
   الهبوط، تسجيل الدخول، إنشاء الحساب، فضاء الزبون، لوحة الأدمن.
   مستقلة عن store.js حتى تعمل في صفحة الهبوط. */
(function(){
var KEY='safariyat_db_v1',DEF='سفريات',ICON='<i class="fa-solid fa-plane-departure"></i>';
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function conf(){var s=null;try{s=(JSON.parse(localStorage.getItem(KEY))||{}).settings}catch(e){}s=s||{};return{name:(s.name||'').trim()||DEF,logo:s.logo||'',design:s.design||null}}
var css=document.createElement('style');
css.textContent='.logo .bimg,.clogo .bimg{width:38px;height:38px;border-radius:11px;object-fit:contain;background:#fff;padding:3px;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.18)}.clogo .bimg{width:52px;height:52px;border-radius:14px}';
document.head.appendChild(css);
var t0=document.title,d0=(document.querySelector('meta[name=description]')||{}).content;
function texts(){/* يلفّ كلمة «سفريات» في النص الثابت بوسم span ليسهل تبديلها لاحقاً */
 if(document.body.dataset.bnw)return;document.body.dataset.bnw=1;
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;
  if(!n.nodeValue.includes(DEF)||/^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(p.nodeName)||p.closest('.logo,.clogo,[data-bn]'))return 2;return 1}}),L=[],n;
 while(n=w.nextNode())L.push(n);
 L.forEach(function(n){var f=document.createDocumentFragment();n.nodeValue.split(DEF).forEach(function(part,i){if(i){var s=document.createElement('span');s.dataset.bn=1;s.style.display='inline';s.textContent=DEF;f.appendChild(s)}f.appendChild(document.createTextNode(part))});n.parentNode.replaceChild(f,n)})}

/* ===== التصميم: الألوان والأشكال والخط ===== */
var DD={color:'#14744f',accent:'#b8892f',radius:'soft',btn:'default',shadow:'soft',font:'plex'};
var FONTS={plex:['IBM Plex Sans Arabic','IBM+Plex+Sans+Arabic'],cairo:['Cairo','Cairo'],tajawal:['Tajawal','Tajawal'],almarai:['Almarai','Almarai']};
var RS={sharp:.25,soft:1,round:1.7};
function hex2hsl(h){h=String(h||'').replace('#','');if(h.length==3)h=h.replace(/./g,'$&$&');if(!/^[0-9a-f]{6}$/i.test(h))return[152,72,26];
 var r=parseInt(h.substr(0,2),16)/255,g=parseInt(h.substr(2,2),16)/255,b=parseInt(h.substr(4,2),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,hh=0,ss=0;
 if(d){ss=d/(1-Math.abs(2*l-1));hh=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;hh*=60;if(hh<0)hh+=360}
 return[Math.round(hh),Math.round(ss*100),Math.round(l*100)]}
function cl(x,a,b){return Math.max(a,Math.min(b,x))}
function hsl(h,s,l){return'hsl('+h+','+Math.round(s)+'%,'+Math.round(l)+'%)'}
function hsl2rgb(h,s,l){s/=100;l/=100;var k=function(n){return(n+h/30)%12},a=s*Math.min(l,1-l),f=function(n){return Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))))};return f(0)+','+f(8)+','+f(4)}
function isDef(d){return Object.keys(DD).every(function(k){return String(d[k]).toLowerCase()==String(DD[k]).toLowerCase()})}
window.applyDesign=function(d){d=Object.assign({},DD,d||{});var st=document.getElementById('dsn'),fl=document.getElementById('dsnf');
 if(isDef(d)){if(st)st.remove();if(fl)fl.remove();return}
 var c=hex2hsl(d.color),h=c[0],S=cl(c[1],8,85),L=cl(c[2],22,42),a=hex2hsl(d.accent),AL=cl(a[2],30,55),
 g7=hsl(h,S,L),g8=hsl(h,S,Math.max(12,L-6)),g9=hsl(h,S,Math.max(8,L-12)),g6=hsl(h,S,L+8),g5=hsl(h,Math.min(100,S+6),L+13),
 sand=hsl(a[0],cl(a[1],20,90),AL),sand2=hsl(a[0],cl(a[1],20,90),AL+14),prgb=hsl2rgb(h,Math.min(100,S+6),L+13),rs=RS[d.radius]||1,
 f=FONTS[d.font]||FONTS.plex,sh=d.shadow;
 var css=':root{--g9:'+g9+';--g8:'+g8+';--g7:'+g7+';--g6:'+g6+';--g5:'+g5+';--prgb:'+prgb+';--g1:'+hsl(h,Math.min(S,40),92)+';--tint0:'+hsl(h,Math.min(S,35),96)+';--line:'+hsl(h,Math.min(S,22),88)+';--ink:'+hsl(h,25,11)+';--mut:'+hsl(h,8,42)+
 ';--t1:'+hsl(h,Math.min(S+10,60),66)+';--t2:'+hsl(h,50,77)+';--t3:'+hsl(h,35,89)+';--t4:'+hsl(h,Math.min(S+15,70),56)+
 ';--gm:linear-gradient(135deg,'+g7+','+g5+');--gd:linear-gradient(135deg,'+g9+','+g8+' 55%,'+g7+');--sand:'+sand+';--sand2:'+sand2+';--gs:linear-gradient(135deg,'+sand2+','+sand+');--rs:'+rs+';--r:calc(10px*'+rs+')}'+
 '[data-theme=dark]{--g0:'+hsl(h,30,7)+';--bg:'+hsl(h,30,7)+';--bg2:'+hsl(h,28,10)+';--card:'+hsl(h,28,10.5)+';--g1:'+hsl(h,35,16)+';--line:'+hsl(h,22,19)+';--ink:'+hsl(h,20,92)+';--mut:'+hsl(h,10,62)+
 ';--dbg:'+hsl(h,30,7)+';--dbg2:'+hsl(h,28,10)+';--dcard:'+hsl(h,28,10.5)+';--dk1:'+hsl(h,35,16)+';--dline:'+hsl(h,22,19)+'}'+
 'body,button,input,select,textarea{font-family:\''+f[0]+'\',Cairo,sans-serif}';
 if(d.btn=='pill')css+='.btn,.tabs button,.seg button,.chp button,button.btn{border-radius:999px}';
 if(sh=='none')css+='*:not(:focus):not(:focus-within){box-shadow:none!important}';
 else if(sh=='strong')css+=':root{--sh:0 18px 42px -10px rgba('+prgb+',.5)}.card,.box,.stat,.tc,.fc,.trip,.credit{box-shadow:0 18px 42px -10px rgba('+prgb+',.5)}';
 if(!st){st=document.createElement('style');st.id='dsn';document.head.appendChild(st)}st.textContent=css;
 if(d.font!='plex'){if(!fl){fl=document.createElement('link');fl.id='dsnf';fl.rel='stylesheet';document.head.appendChild(fl)}fl.href='https://fonts.googleapis.com/css2?family='+f[1]+':wght@400;600;700&display=swap'}else if(fl)fl.remove()};
window.DESIGN_DEFAULT=DD;
window.applyBrand=function(){var c=conf();window.applyDesign(c.design);
 document.querySelectorAll('.logo,.clogo').forEach(function(el){var sm=el.querySelector('small');
  el.innerHTML=(c.logo?'<img class="bimg" src="'+esc(c.logo)+'" alt="">':ICON)+'<span class="bn">'+esc(c.name)+'</span>'+(sm?' '+sm.outerHTML:'')});
 texts();document.querySelectorAll('[data-bn]').forEach(function(s){s.textContent=c.name});
 document.title=t0.split(DEF).join(c.name);
 var m=document.querySelector('meta[name=description]');if(m&&d0)m.content=d0.split(DEF).join(c.name);
 if(c.logo){var l=document.querySelector('link[rel~=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}l.href=c.logo}};
function run(){window.applyBrand()}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',run);else run();
addEventListener('storage',function(e){if(e.key==KEY)window.applyBrand()});
})();
