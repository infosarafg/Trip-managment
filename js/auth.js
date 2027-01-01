/* صفحتا الدخول والتسجيل. الاتصال بالخادم موضح بتعليقات TODO (الحقول تطابق جدول Clients) */
const $=s=>document.querySelector(s),RE={em:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,ph:/^\+?[\d\s]{9,16}$/};
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}$('#th').innerHTML=`<i class="fa-solid fa-${t=='dark'?'sun':'moon'}"></i>`}
let t0;try{t0=localStorage.getItem('theme')}catch(e){}setTheme(t0||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#th').onclick=()=>setTheme(document.documentElement.dataset.theme=='dark'?'light':'dark');
document.querySelectorAll('[data-eye]').forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.eye),s=i.type=='password';i.type=s?'text':'password';b.innerHTML=`<i class="fa-regular fa-eye${s?'-slash':''}"></i>`});
const bad=(id,v)=>{const f=$('#'+id).closest('.f');f.classList.toggle('bad',!v);return v};
const err=m=>{const e=$('#erm');e.textContent=m;e.classList.toggle('on',!!m)};
function busy(b,on,txt){b.disabled=on;b.innerHTML=on?'<i class="fa-solid fa-spinner fa-spin"></i><span>جارٍ المعالجة…</span>':`<span>${txt}</span>`}
document.querySelectorAll('input').forEach(i=>i.addEventListener('input',()=>i.closest('.f')?.classList.remove('bad')));
const L=$('#lf');
if(L){if(location.search.includes('registered'))$('#okm').classList.add('on');
const show=v=>{document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id=='v-'+v))};
$('#fg').onclick=e=>{e.preventDefault();show('forgot')};$('#bk').onclick=e=>{e.preventDefault();show('login')};
L.onsubmit=e=>{e.preventDefault();err('');const ok=[bad('em',RE.em.test($('#em').value)),bad('pw',!!$('#pw').value)].every(Boolean);if(!ok)return;
busy($('#sb'),1);/* TODO: fetch('/api/login',{method:'POST',body:JSON.stringify({email,password,remember})}) */
setTimeout(()=>{const r=STORE.login($('#em').value,$('#pw').value);if(r.err){busy($('#sb'),0,'تسجيل الدخول');err(r.err);return}location.href=r.role=='admin'?'admin-dashboard.html':'client-dashboard.html'},700)};
<<<<<<< HEAD
$('#ff').onsubmit=e=>{e.preventDefault();if(!bad('fe',RE.em.test($('#fe').value)))return;const b=$('#ff .btn'),ok=$('#fok');busy(b,1);fetch('/api/password-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('#fe').value})}).then(r=>{if(!r.ok)throw 0;ok.textContent='إذا كان هذا البريد مسجّلاً فستصلك رسالة خلال دقائق. تحقق أيضاً من الرسائل غير المرغوبة.'}).catch(()=>{ok.textContent='تعذر الإرسال. تأكد من تشغيل server.py ثم حاول مجدداً.'}).finally(()=>{ok.classList.add('on');busy(b,0,'إرسال رابط الاستعادة')})}}
=======
$('#ff').onsubmit=e=>{e.preventDefault();if(!bad('fe',RE.em.test($('#fe').value)))return;/* TODO: POST /api/password-reset (جدول Password_Reset_Tokens) */$('#fok').classList.add('on')}}
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
const R=$('#rf');
if(R){const sc=p=>(p.length>=8)+(/[a-zA-Z\u0600-\u06FF]/.test(p)&&/\d/.test(p))+(/[^\w\s]/.test(p)||/[A-Z]/.test(p)&&/[a-z]/.test(p))+(p.length>=12);
$('#pw').oninput=e=>{const s=sc(e.target.value);$('#str').className='str s'+s;$('#sh').textContent=e.target.value?['ضعيفة جداً','ضعيفة','مقبولة','جيدة','قوية'][s]:'8 أحرف على الأقل مع حرف ورقم'};
R.onsubmit=e=>{e.preventDefault();err('');const p=$('#pw').value,v=[bad('fn',!!$('#fn').value.trim()),bad('ln',!!$('#ln').value.trim()),bad('em',RE.em.test($('#em').value)),bad('ph',RE.ph.test($('#ph').value.trim())),bad('pw',p.length>=8&&/[a-zA-Z\u0600-\u06FF]/.test(p)&&/\d/.test(p)),bad('pw2',p&&p==$('#pw2').value),bad('tm',$('#tm').checked)];
if(!v.every(Boolean)){document.querySelector('.bad input')?.focus();return}
busy($('#sb'),1);/* TODO: POST /api/register بحقول Clients: first_name,last_name,email,phone,password,address,date_of_birth */
setTimeout(()=>{const r=STORE.register({first_name:$('#fn').value,last_name:$('#ln').value,email:$('#em').value,phone:$('#ph').value,address:$('#ad').value,date_of_birth:$('#db').value,password:p});if(r.err){busy($('#sb'),0,'إنشاء الحساب');err(r.err);return}location.href='client-dashboard.html#home'},700)}}

const bv=$('#bgv');if(bv){if(matchMedia('(prefers-reduced-motion:reduce)').matches)bv.pause();else bv.play().catch(()=>{})}
