/* الفاتورة القابلة للطباعة — مشتركة بين الأدمن والزبون.
   تأخذ اسم الوكالة وشعارها وبياناتها من الإعدادات (S.settings) وتُفتح فوق الصفحة ثم تُطبع أو تُحفظ PDF
   (من نافذة الطباعة اختر «حفظ كـ PDF»). تتطلب store.js */
(function(){
var CUR='د.ج',PM={cash:'نقداً',baridimob:'بريدي موب',bank_transfer:'تحويل بنكي (BIC)',card:'بطاقة',online:'عبر الإنترنت',other:'أخرى'},
IS={paid:'مدفوعة',partially_paid:'مدفوعة جزئياً',unpaid:'غير مدفوعة',cancelled:'ملغاة'},
PS={completed:'مؤكدة',pending:'بانتظار التأكيد',failed:'مرفوضة'};
function n(x){return Number(x||0).toLocaleString('fr-FR')}
function d(x){return String(x||'').slice(0,10)}
/* تاريخ ووقت دقيق بالتوقيت المحلي؛ السجلات القديمة المحفوظة بتاريخ فقط تبقى بلا ساعة */
function dt(x){x=String(x||'');if(x.indexOf('T')<0)return x||'—';var z=new Date(x),p=function(v){return String(v).padStart(2,'0')};return z.getFullYear()+'-'+p(z.getMonth()+1)+'-'+p(z.getDate())+' '+p(z.getHours())+':'+p(z.getMinutes())+':'+p(z.getSeconds())}
/* كل معلومات الرحلة: المواعيد والانطلاق والخدمات والبرنامج */
function tripBlock(S,b,t){var TRN={plane:'طائرة',bus:'حافلة',ship:'باخرة',car:'سيارة'},ML={b:'فطور',l:'غداء',d:'عشاء'},
 cat=(S.cats||[]).find(function(c){return c[0]==t.cat}),days=t.dep&&t.ret?Math.round((new Date(t.ret)-new Date(t.dep))/864e5):0,
 inc=Object.keys(t.sv||{}).filter(function(k){return !t.sv[k]}).map(function(k){return S.svc[k]}),
 ex=(b.sv||[]).map(function(k){return S.svc[k]+' (+'+n(t.sv&&t.sv[k])+' '+CUR+' للشخص)'}),
 rows=[['الرحلة',t.title],['التصنيف',cat&&cat[1]],['الوجهة',(S.dest||{})[t.dest]],['النوع',t.scope=='intl'?'خارج الوطن':'داخل الوطن'],['وسيلة النقل',TRN[t.tr]],['مكان الانطلاق',t.from],['الحضور للتجمع',t.meetT],['المغادرة',d(t.dep)+' '+(t.depT||'')],['العودة',d(t.ret)+' '+(t.retT||'')],['المدة',days?(days+1)+' أيام / '+days+' ليالٍ':''],['الخدمات المشمولة',inc.join('، ')],['الخدمات الإضافية',ex.join('، ')],['طلبات خاصة',b.req],['تاريخ ووقت الحجز',dt(b.date)],['الوصف',t.desc]];
 var h='<h3 class="sec acc">معلومات الرحلة</h3><table>'+rows.filter(function(r){return r[1]}).map(function(r){return'<tr><th>'+r[0]+'<td>'+esc(r[1])+'</tr>'}).join('')+'</table>';
 if((t.it||[]).length)h+='<h3 class="sec acc">برنامج الرحلة</h3><table><tr><th>اليوم<th>البرنامج<th>الوجبات<th>الإقامة</tr>'+t.it.map(function(x,i){return'<tr><td>'+(i+1)+'<td><b>'+esc(x.title||x)+'</b>'+(x.acts||[]).map(function(a){return'<div class="mt">'+esc((a.time?a.time+' — ':'')+a.text)+'</div>'}).join('')+'<td>'+esc((x.meals||[]).map(function(m){return ML[m]}).join('، '))+'<td>'+esc(x.stay||'')+'</tr>'}).join('')+'</table>';
 return h}
function paxBlock(b){return'<h3 class="sec acc">المسافرون ('+b.n+')</h3><table><tr><th>#<th>الاسم الكامل<th>تاريخ الميلاد<th>جواز السفر<th>الصفة</tr>'+b.pp.map(function(x,i){return'<tr><td>'+(i+1)+'<td>'+esc((x[0]+' '+x[1]).trim()||'—')+'<td>'+esc(x[2]||'—')+'<td>'+esc(x[3]||'—')+'<td>'+(x[4]?'صاحب الحجز':'مرافق')+'</tr>'}).join('')+'</table>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var CSS='#invdoc{position:fixed;inset:0;z-index:9999;background:rgba(10,20,15,.65);overflow:auto;padding:20px 12px;direction:rtl;font-family:inherit}'+
'#invdoc .ibar{max-width:820px;margin:0 auto 12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}'+
'#invdoc .ipaper{max-width:820px;margin:0 auto;background:#fff;border-radius:12px;padding:38px 42px;position:relative;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35);font-size:14px;line-height:1.7;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
'#invdoc .ipaper,#invdoc .ipaper *{color:#16231d;box-sizing:border-box}'+
'#invdoc .ipaper .acc{color:var(--g7,#14744f)}#invdoc .ipaper .mt{color:#62736a}'+
'#invdoc .ih{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;padding-bottom:18px;border-bottom:3px solid var(--g7,#14744f)}'+
'#invdoc .ibrand{display:flex;gap:12px;align-items:center}#invdoc .ibrand img{height:60px;max-width:170px;object-fit:contain}'+
'#invdoc .ibrand .ic{width:54px;height:54px;border-radius:14px;background:var(--g7,#14744f);display:grid;place-items:center}#invdoc .ibrand .ic i{color:#fff;font-size:24px}'+
'#invdoc .ibrand b{font-size:22px;display:block}#invdoc .ibrand small{display:block;font-size:12.5px}'+
'#invdoc .imeta{text-align:left;min-width:200px}#invdoc .imeta h2{font-size:26px;margin:0 0 4px;letter-spacing:.5px}#invdoc .imeta div{font-size:13px}'+
'#invdoc .ig{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:20px 0}#invdoc .ig h4{font-size:12.5px;margin:0 0 6px;letter-spacing:.3px}'+
'#invdoc table{width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:13.5px}#invdoc th{background:#eef4f0;text-align:right;padding:8px 10px;font-size:12.5px;border:0}'+
'#invdoc td{padding:8px 10px;border-bottom:1px solid #e3e9e5;background:transparent;text-align:right}#invdoc tr:hover td{background:transparent}#invdoc .ipaper td.num,#invdoc .ipaper th.num{text-align:left}'+
'#invdoc h3.sec{font-size:15px;margin:22px 0 4px}'+
'#invdoc .tot{margin:14px 0 0 auto;width:300px;max-width:100%}#invdoc .tot div{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed #d6e0da}#invdoc .tot .g{font-size:17px;font-weight:700;border-bottom:0;border-top:2px solid var(--g7,#14744f);margin-top:4px;padding-top:8px}'+
'#invdoc .stamp{position:absolute;top:150px;left:36px;transform:rotate(-14deg);border:3px solid;border-radius:10px;padding:2px 18px;font-size:26px;font-weight:700;opacity:.22;pointer-events:none}'+
'#invdoc .stamp.paid{border-color:#14744f}#invdoc .ipaper .stamp.paid{color:#14744f}#invdoc .stamp.cancelled{border-color:#c0392b}#invdoc .ipaper .stamp.cancelled{color:#c0392b}'+
'#invdoc .ifoot{margin-top:26px;padding-top:12px;border-top:1px solid #e3e9e5;font-size:12.5px;text-align:center}'+
'@media(max-width:640px){#invdoc .ipaper{padding:22px 16px}#invdoc .ih,#invdoc .ig{display:block}#invdoc .imeta{text-align:right;margin-top:12px}#invdoc .ig>div{margin-bottom:12px}#invdoc .ipaper{font-size:13px}}'+
'@media print{body>*:not(#invdoc){display:none!important}html,body{background:#fff!important;display:block!important;min-height:0!important}#invdoc{position:static;background:none;padding:0;overflow:visible;display:block}#invdoc .ibar{display:none!important}#invdoc .ipaper{box-shadow:none;border-radius:0;max-width:none;padding:0}@page{size:A4;margin:14mm}}';

window.openInvoice=function(bid){
 var S=STORE.get(),b=S.bookings.find(function(x){return x.id==bid});if(!b)return;
 var inv=S.inv.find(function(i){return i.b==bid})||{no:'—',date:b.date,st:'unpaid'},t=S.trips.find(function(x){return x.id==b.trip})||{title:'—',dest:0,dep:'',ret:''},
 c=S.clients.find(function(x){return x.id_client==b.cl})||{first_name:'',last_name:'',email:'',phone:'',address:''},
 g=Object.assign({name:'سفريات',logo:''},S.settings||{}),pays=S.pay.filter(function(p){return p.b==bid&&p.st!='failed'}),paid=STORE.paidOf(S,bid),
 off=S.offers.find(function(o){return o.id_offer==b.offer}),
 st=['cancelled','rejected','expired'].includes(b.status)?'cancelled':paid>=b.total?'paid':paid>0?'partially_paid':'unpaid',
 base=b.unit*b.n,extra=Math.max(0,b.sub-base),
 contact=[g.address,g.phone&&('هاتف: '+g.phone),g.email,g.rc&&('السجل التجاري: '+g.rc),g.nif&&('NIF: '+g.nif)].filter(Boolean);
 var h='<div class="ibar"><button class="btn" onclick="window.print()"><i class="fa-solid fa-print"></i> طباعة / حفظ PDF</button><button class="btn o" onclick="closeInvoice()">إغلاق</button></div>'+
 '<div class="ipaper">'+(st=='paid'?'<div class="stamp paid">مدفوعة</div>':st=='cancelled'?'<div class="stamp cancelled">ملغاة</div>':'')+
 '<div class="ih"><div class="ibrand">'+(g.logo?'<img src="'+esc(g.logo)+'" alt="">':'<div class="ic"><i class="fa-solid fa-plane-departure"></i></div>')+'<div><b>'+esc(g.name)+'</b>'+contact.map(function(x){return'<small class="mt">'+esc(x)+'</small>'}).join('')+'</div></div>'+
 '<div class="imeta"><h2 class="acc">فاتورة</h2><div><b>'+esc(inv.no)+'</b></div><div class="mt">تاريخ الإصدار: '+dt(inv.date)+'</div><div class="mt">تاريخ الطباعة: '+dt(new Date().toISOString())+'</div><div class="mt">رقم الحجز: '+esc(b.code)+'</div><div>الحالة: <b>'+IS[st]+'</b></div></div></div>'+
 '<div class="ig"><div><h4 class="acc">فاتورة إلى</h4><b>'+esc(c.first_name+' '+c.last_name)+'</b><div class="mt">'+esc(c.email||'')+'</div><div class="mt"><bdi>'+esc(c.phone||'')+'</bdi></div><div class="mt">'+esc(c.address||'')+'</div></div>'+
 '</div>'+tripBlock(S,b,t)+paxBlock(b)+
 '<table><tr><th>البيان<th class="num">الكمية<th class="num">سعر الوحدة<th class="num">المبلغ</tr>'+
 '<tr><td>رحلة «'+esc(t.title)+'»<td class="num">'+b.n+'<td class="num">'+n(b.unit)+' '+CUR+'<td class="num">'+n(base)+' '+CUR+'</tr>'+
 (extra?'<tr><td>خدمات إضافية مختارة<td class="num">—<td class="num">—<td class="num">'+n(extra)+' '+CUR+'</tr>':'')+
 (b.disc>0?'<tr><td>خصم'+(off?' («'+esc(off.offer_name)+'»)':'')+'<td class="num">—<td class="num">—<td class="num">- '+n(b.disc)+' '+CUR+'</tr>':'')+'</table>'+
 '<div class="tot"><div><span>المجموع الفرعي</span><span>'+n(b.sub)+' '+CUR+'</span></div><div><span>الخصم</span><span>- '+n(b.disc)+' '+CUR+'</span></div><div><span>الإجمالي</span><b>'+n(b.total)+' '+CUR+'</b></div><div><span>المدفوع</span><span>'+n(paid)+' '+CUR+'</span></div><div class="g"><span>المتبقي</span><span class="acc">'+n(Math.max(0,b.total-paid))+' '+CUR+'</span></div></div>'+
 (pays.length?'<h3 class="sec acc">الدفعات</h3><table><tr><th>التاريخ<th>الطريقة<th>المرجع<th>الحالة<th class="num">المبلغ</tr>'+pays.map(function(p){return'<tr><td>'+dt(p.date)+'<td>'+(PM[p.m]||'')+'<td>'+esc(p.ref)+'<td>'+(PS[p.st]||p.st)+'<td class="num">'+n(p.amt)+' '+CUR+'</tr>'}).join('')+'</table>':'')+
 '<div class="ifoot mt">'+(g.note?esc(g.note)+'<br>':'')+'شكراً لثقتكم بـ '+esc(g.name)+(g.hours?' — ساعات العمل: '+esc(g.hours):'')+'</div></div>';
 closeInvoice();
 if(!document.getElementById('invcss')){var s=document.createElement('style');s.id='invcss';s.textContent=CSS;document.head.appendChild(s)}
 var o=document.createElement('div');o.id='invdoc';o.innerHTML=h;o.addEventListener('click',function(e){if(e.target===o)closeInvoice()});document.body.appendChild(o)};
window.closeInvoice=function(){var o=document.getElementById('invdoc');if(o)o.remove()};
addEventListener('keydown',function(e){if(e.key=='Escape')closeInvoice()});
})();
