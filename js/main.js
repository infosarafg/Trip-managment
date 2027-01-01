const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}$('#th').innerHTML=`<i class="fa-solid fa-${t=='dark'?'sun':'moon'}"></i>`}
let t0;try{t0=localStorage.getItem('theme')}catch(e){}setTheme(t0||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#th').onclick=()=>setTheme(document.documentElement.dataset.theme=='dark'?'light':'dark');
$('#yr').textContent=new Date().getFullYear();
const nav=$('#nav'),sc=()=>nav.classList.toggle('sc',scrollY>40);addEventListener('scroll',sc,{passive:true});sc();
$('#bg').onclick=()=>$('#menu').classList.toggle('open');$$('#menu a').forEach(a=>a.onclick=()=>$('#menu').classList.remove('open'));
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,v=$('.hero video');if(rm&&v)v.pause();

const U='https://images.unsplash.com/',LT=[
{id:1,cat:'ثقافية',dest:'إسطنبول',loc:'إسطنبول، تركيا',title:'جولة إسطنبول الثقافية',img:'photo-1540959733332-eab4deabeeaf',dep:'2027-01-20',ret:'2027-01-26',price:85000,cap:30,res:22,status:'available',desc:'جولة بين المساجد التاريخية والأسواق والبوسفور.',sv:[['نقل',0],['فندق',18000],['وجبات',9000],['مرشد سياحي',6000]],it:['الوصول والاستقبال','آيا صوفيا والسلطان أحمد','رحلة البوسفور']},
{id:2,cat:'دينية',dest:'مكة المكرمة',loc:'مكة المكرمة، السعودية',title:'عمرة الشتاء',img:'photo-1591604129939-f1efa4d9f7fa',dep:'2027-02-10',ret:'2027-02-20',price:260000,cap:40,res:40,status:'full',desc:'برنامج عمرة كامل بإقامة قريبة من الحرم.',sv:[['نقل',0],['فندق',0],['تأمين سفر',4000]],it:['الإحرام والوصول','العمرة','زيارة المدينة المنورة']},
{id:5,cat:'سياحة',dest:'دبي',loc:'دبي، الإمارات',title:'دبي في 5 أيام',img:'photo-1512453979798-5ea266f8880c',dep:'2026-09-10',ret:'2026-09-15',price:190000,cap:20,res:20,status:'completed',desc:'برج خليفة والصحراء والمراكز التجارية.',sv:[['فندق',30000]],it:['الوصول','برج خليفة','سفاري']},
{id:4,cat:'مغامرة',dest:'جانت',loc:'جانت، الجزائر',title:'مغامرة الصحراء',img:'photo-1509316785289-025f5b846b35',dep:'2027-04-02',ret:'2027-04-07',price:72000,cap:16,res:5,status:'available',desc:'تخييم ومسارات في طاسيلي ناجر مع مرشد.',sv:[['نقل',0],['وجبات',7000],['مرشد سياحي',5000],['تأمين سفر',3000]],it:['الوصول إلى جانت','مسار طاسيلي','ليلة تحت النجوم']},
{id:6,cat:'سياحة',dest:'باريس',loc:'باريس، فرنسا',title:'عطلة باريس الرومانسية',img:'photo-1502602898657-3e91760cbb34',dep:'2027-05-12',ret:'2027-05-18',price:230000,cap:20,res:7,status:'available',desc:'برج إيفل ونهر السين والمتاحف في أجواء رومانسية.',sv:[['نقل',0],['فندق',35000],['تأمين سفر',4000]],it:['الوصول إلى باريس','برج إيفل ونهر السين','متحف اللوفر','يوم في فرساي']},
{id:3,cat:'استجمام',dest:'تونس',loc:'تونس، تونس',title:'عطلة تونس الهادئة',img:'photo-1590059390492-d54ec4f0b4d6',dep:'2027-03-05',ret:'2027-03-09',price:48000,cap:25,res:9,status:'available',desc:'استجمام على الساحل وزيارة سيدي بوسعيد.',sv:[['فندق',12000],['وجبات',6000],['أنشطة عائلية',2500]],it:['الوصول','سيدي بوسعيد','يوم حر على الشاطئ']}];
const fn=x=>Number(x).toLocaleString('fr-FR'),fd=x=>new Date(x).toLocaleDateString('fr-FR'),nt=t=>Math.round((new Date(t.ret)-new Date(t.dep))/864e5),st=r=>'★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r));
let DBS=null;try{DBS=JSON.parse(localStorage.getItem('safariyat_db_v1'))}catch(e){}
/* آراء الزبائن من المخزن، مربوطة برحلات هذه الصفحة حسب العنوان */
if(DBS&&DBS.rev){const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');const l=DBS.rev.map(r=>{const d=DBS.trips.find(t=>t.id==r.trip),m=d&&LT.find(t=>t.title==d.title);return m&&{...r,trip:m.id,c:h(r.c),who:h(r.who)}}).filter(Boolean);REVIEWS.splice(0,REVIEWS.length,...l)}
const inDB=t=>!DBS||DBS.trips.some(x=>x.title==t.title),revLink=t=>inDB(t)?`<a class="btn s o" href="client-dashboard.html?rev=${encodeURIComponent(t.title)}#trips">أضف رأيك</a>`:'';
const lt=id=>LT.find(t=>t.id==id),rv=id=>REVIEWS.filter(x=>x.trip==id),av=l=>l.length?l.reduce((a,x)=>a+x.r,0)/l.length:0;
const seatsL=t=>t.cap-t.res,okT=t=>t.status=='available'&&seatsL(t)>0,incl=t=>t.sv.filter(s=>!s[1]).map(s=>s[0]),optl=t=>t.sv.filter(s=>s[1]>0);
function card(t){const l=rv(t.id),s=seatsL(t),ok=okT(t),inc=incl(t);
return `<article class="tc rv" data-dest="${t.dest}"><div class="ti"><img src="${U+t.img}?auto=format&fit=crop&w=900&q=70" alt="${t.title}" loading="lazy" onerror="this.remove()"><span class="ct">${t.cat}</span>${ok&&s<=5?`<span class="urg">بقي ${s} مقاعد فقط</span>`:!ok?`<span class="urg off">${t.status=='full'?'اكتمل العدد':'انتهت'}</span>`:''}</div>
<div class="tb"><div class="tt2"><h3>${t.title}</h3>${l.length?`<span class="rt">★ ${av(l).toFixed(1)} <small>(${l.length})</small></span>`:''}</div>
<div class="mt"><span><i class="fa-solid fa-location-dot"></i> ${t.loc}</span></div><p class="ds">${t.desc}</p>
<div class="fx"><div><small>المغادرة</small><b>${fd(t.dep)}</b></div><div><small>العودة</small><b>${fd(t.ret)}</b></div><div><small>المدة</small><b>${nt(t)+1} أيام / ${nt(t)} ليالٍ</b></div><div><small>المقاعد</small><b>${ok?s+' من '+t.cap:'اكتمل العدد'}</b></div></div>
<div class="tbar"><i style="width:${Math.round(t.res/t.cap*100)}%"></i></div>
<div class="inc"><small>يشمل:</small>${inc.length?inc.map(x=>`<span><i class="fa-solid fa-check"></i>${x}</span>`).join(''):'<span>الخدمات حسب اختيارك</span>'}</div>
<div class="pr"><div><small>ابتداءً من</small><b>${fn(t.price)} <em>د.ج</em></b></div><div class="ba"><button class="btn s o" onclick="openT(${t.id})">التفاصيل</button>${revLink(t)}${ok?'<a class="btn s" href="register.html">احجز</a>':''}</div></div></div></article>`}
$('#tg').innerHTML=LT.map(card).join('');
function openT(id){const t=lt(id),l=rv(id),ok=okT(t),o=optl(t),m=$('#md');
m.innerHTML=`<div class="mb"><div class="mh"><h3>${t.title}</h3><button class="ib x" onclick="closeT()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
<p>${t.desc}</p><div class="mt" style="margin:8px 0"><span><i class="fa-solid fa-location-dot"></i> ${t.loc}</span><span><i class="fa-regular fa-calendar"></i> ${fd(t.dep)} ← ${fd(t.ret)}</span><span><i class="fa-regular fa-clock"></i> ${nt(t)+1} أيام / ${nt(t)} ليالٍ</span><span><i class="fa-solid fa-users"></i> ${ok?seatsL(t)+' مقعد متاح من '+t.cap:'اكتمل العدد'}</span></div>
<h4>برنامج الرحلة</h4><div class="tl2">${t.it.map((x,i)=>`<div><b>اليوم ${i+1}</b>${x}</div>`).join('')}</div>
<h4>ماذا تشمل الرحلة؟</h4><div class="inc">${incl(t).map(x=>`<span><i class="fa-solid fa-check"></i>${x}</span>`).join('')||'<span>لا خدمات مشمولة، تختار ما يناسبك</span>'}</div>
${o.length?`<h4>خدمات اختيارية بسعر إضافي</h4><div class="inc">${o.map(([k,p])=>`<span>${k}: +${fn(p)} د.ج</span>`).join('')}</div>`:''}
<h4>آراء المسافرين ${l.length?`<span class="rt">★ ${av(l).toFixed(1)} · ${l.length} رأي</span>`:''}</h4>${l.map(x=>`<div class="ri2"><div><b>${x.who}</b><span class="sr">${st(x.r)}</span></div><p>${x.c}</p></div>`).join('')||'<p class="ds">لا توجد آراء بعد لهذه الرحلة.</p>'}
<div class="pr"><div><small>ابتداءً من</small><b>${fn(t.price)} <em>د.ج</em></b><small>للشخص الواحد</small></div>${ok?'<a class="btn" href="register.html">احجز الآن</a>':'<a class="btn o" href="register.html">سجّل لتعرف الموعد القادم</a>'}</div></div>`;
m.classList.add('on');document.body.style.overflow='hidden'}
function closeT(){$('#md').classList.remove('on');document.body.style.overflow=''}
$('#md').onclick=e=>{if(e.target.id=='md')closeT()};addEventListener('keydown',e=>{if(e.key=='Escape')closeT()});
/* آراء المسافرين حسب نوع الرحلة */
let RC='';const cats=[...new Set(LT.map(t=>t.cat))];
function drawR(){$('#rch').innerHTML=[''].concat(cats).map(c=>{const l=REVIEWS.filter(x=>!c||lt(x.trip).cat==c);return `<button class="${RC==c?'on':''}" onclick="RC='${c}';drawR()">${c||'الكل'} <small>★ ${av(l).toFixed(1)} · ${l.length}</small></button>`}).join('');
$('#tsg').innerHTML=REVIEWS.filter(x=>!RC||lt(x.trip).cat==RC).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(x=>`<figure class="ts"><div class="sr">${st(x.r)}</div><blockquote>${x.c}</blockquote><figcaption><span class="av">${x.who[0]}</span><div><b>${x.who}</b><small>${lt(x.trip).title} · ${lt(x.trip).cat}</small></div></figcaption></figure>`).join('')}
drawR();
$$('.rv').forEach((e,i)=>e.style.setProperty('--d',(i%4)*.08+'s'));
function count(el){const to=+el.dataset.c,p=el.dataset.p||'',t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString('fr-FR')+p;if(k<1)requestAnimationFrame(f)})(t0)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');e.target.querySelectorAll?.('[data-c]').forEach(count);if(e.target.dataset.c)count(e.target);io.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));
function filt(d){let n=0;$$('.tc').forEach(c=>{const ok=!d||c.dataset.dest==d;c.classList.toggle('h',!ok);if(ok)n++});$('#em').classList.toggle('on',!n);$('#tn').textContent=d?`الرحلات المتاحة إلى ${d}`:'رحلات مختارة بعناية وبأسعار واضحة.'}
$('#sf').onsubmit=e=>{e.preventDefault();filt($('#sd').value);$('#trips').scrollIntoView({behavior:rm?'auto':'smooth'})};
$$('[data-go]').forEach(a=>a.onclick=()=>{$('#sd').value=a.dataset.go;filt(a.dataset.go)});
$('#rs').onclick=e=>{e.preventDefault();$('#sd').value='';filt('')};
