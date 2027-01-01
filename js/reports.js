/* مركز التقارير والطباعة — واجهة الأدمن.
   كل تقرير يُفتح فوق الصفحة بشكل ورقة A4 ثم يُطبع أو يُحفظ PDF (من نافذة الطباعة اختر «حفظ كـ PDF»).
   يقرأ من نفس المخزن (STORE) ويأخذ اسم الوكالة وشعارها من الإعدادات. يتطلب store.js */
(function(){
'use strict';
var CUR='د.ج',
PM={cash:'نقداً',baridimob:'بريدي موب',bank_transfer:'تحويل بنكي (BIC)',card:'بطاقة',online:'عبر الإنترنت',other:'أخرى'},
BS={pending:'محجوز مؤقتاً',expired:'انتهت المهلة',confirmed:'مؤكد',rejected:'مرفوض',cancelled:'ملغى',completed:'مكتمل'},
TS={available:'متاحة',full:'مكتملة العدد',completed:'منتهية',cancelled:'ملغاة'},
PS={completed:'مؤكدة',pending:'بانتظار التأكيد',failed:'مرفوضة'},
CS={active:'نشط',inactive:'موقوف'},
SCN={domestic:'داخل الوطن',intl:'خارج الوطن'},
TRN={plane:'طائرة',bus:'حافلة',ship:'باخرة',car:'سيارة'},
MN=['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],
WD=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],
LIVE=['pending','confirmed','completed'],
OUT=['rejected','cancelled','expired'];

function n(x){return Number(x||0).toLocaleString('fr-FR')}
function m$(x){return'<span class="nw">'+n(x)+' '+CUR+'</span>'}
function d(x){return String(x||'').slice(0,10)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function g(id){var e=document.getElementById(id);return e?e.value:''}
function today(){return new Date().toISOString().slice(0,10)}
function msg(m){if(typeof toast=='function')toast(m);else alert(m)}
function ph(s){return s?'<bdi>'+esc(s)+'</bdi>':'—'}

/* ===== البيانات ===== */
function ctx(){
 var S=STORE.get(),X={S:S};
 X.C=function(id){return S.clients.find(function(c){return c.id_client==id})||{id_client:0,first_name:'(محذوف)',last_name:'',email:'',phone:''}};
 X.T=function(id){return S.trips.find(function(t){return t.id==id})||{id:0,title:'(رحلة محذوفة)',dep:'',ret:''}};
 X.cn=function(c){return(c.first_name+' '+(c.last_name||'')).trim()};
 X.paid=function(b){return S.pay.filter(function(p){return p.b==b.id&&p.st=='completed'}).reduce(function(a,p){return a+p.amt},0)};
 X.cat=function(id){var c=S.cats.find(function(x){return x[0]==id});return c?c[1]:'—'};
 X.agency=Object.assign({name:'سفريات',logo:'',phone:'',email:'',address:'',rc:'',nif:'',note:''},S.settings||{});
 return X}
function byMethod(pays){var m={};pays.forEach(function(p){var k=m[p.m]||(m[p.m]={c:0,s:0});k.c++;k.s+=p.amt});return m}

/* ===== أدوات التنسيق ===== */
function tbl(head,rows,foot){
 var h='<table class="rtb"><thead><tr>'+head.map(function(x){return'<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>';
 h+=rows.length?rows.map(function(r){return'<tr>'+r.map(function(c){return'<td>'+c+'</td>'}).join('')+'</tr>'}).join(''):'<tr><td colspan="'+head.length+'" class="em">لا توجد بيانات.</td></tr>';
 h+='</tbody>';
 if(foot)h+='<tfoot><tr>'+foot.map(function(c){return typeof c=='object'?'<td colspan="'+c.c+'">'+c.t+'</td>':'<td>'+c+'</td>'}).join('')+'</tr></tfoot>';
 return h+'</table>'}
function kv(a){return'<div class="kv">'+a.map(function(x){return'<div><span>'+x[0]+'</span><b>'+(x[1]===''||x[1]==null?'—':x[1])+'</b></div>'}).join('')+'</div>'}
function sts(a){return'<div class="rs">'+a.map(function(x){return'<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>'}).join('')+'</div>'}
function h3(t){return'<h3 class="rh">'+t+'</h3>'}
function methodTbl(map){
 var ks=Object.keys(map),tc=0,ts=0;
 var rows=ks.map(function(k){tc+=map[k].c;ts+=map[k].s;return[PM[k]||esc(k),n(map[k].c),m$(map[k].s)]});
 return tbl(['نوع الدفع','عدد الدفعات','المبلغ'],rows,ks.length?['الإجمالي',n(tc),m$(ts)]:null)}

/* ===== ورقة الطباعة ===== */
var CSS='#rpdoc{position:fixed;inset:0;z-index:9999;background:rgba(10,20,15,.65);overflow:auto;padding:20px 12px;direction:rtl;font-family:inherit}'+
'#rpdoc .rbar{max-width:900px;margin:0 auto 12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}'+
'#rpdoc .rpaper{max-width:900px;margin:0 auto;background:#fff;border-radius:12px;padding:34px 38px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-size:13.5px;line-height:1.65;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
'#rpdoc.land .rbar,#rpdoc.land .rpaper{max-width:1180px}'+
'#rpdoc .rpaper,#rpdoc .rpaper *{color:#16231d;box-sizing:border-box}'+
'#rpdoc .rh0{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;padding-bottom:14px;border-bottom:3px solid var(--g7,#14744f)}'+
'#rpdoc .rb{display:flex;gap:12px;align-items:center}#rpdoc .rb img{height:54px;max-width:160px;object-fit:contain}'+
'#rpdoc .rb .ic{width:50px;height:50px;border-radius:13px;background:var(--g7,#14744f);display:grid;place-items:center}#rpdoc .rb .ic i{color:#fff;font-size:22px}'+
'#rpdoc .rb b{font-size:20px;display:block}#rpdoc .rb small{display:block;font-size:12px;color:#62736a}'+
'#rpdoc .rt0{text-align:left;min-width:220px}#rpdoc .rt0 h2{font-size:22px;margin:0 0 3px;color:var(--g7,#14744f)}#rpdoc .rt0 div{font-size:12.5px;color:#62736a}'+
'#rpdoc .nw{white-space:nowrap}'+
'#rpdoc .rh{font-size:14.5px;margin:20px 0 6px;color:var(--g7,#14744f)}'+
'#rpdoc .kv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 18px;margin:12px 0;padding:12px 14px;border:1px solid #dfe8e2;border-radius:10px}'+
'#rpdoc .kv span{display:block;font-size:11.5px;color:#62736a}#rpdoc .kv b{font-weight:600}'+
'#rpdoc .rs{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}#rpdoc .rs div{flex:1;min-width:120px;padding:10px 12px;background:#eef4f0;border-radius:10px;text-align:center}#rpdoc .rs b{display:block;font-size:17px}#rpdoc .rs span{font-size:11.5px;color:#62736a}'+
'#rpdoc table.rtb{width:100%;border-collapse:collapse;margin:6px 0;font-size:12.5px}'+
'#rpdoc table.rtb th{background:#eef4f0;text-align:right;padding:7px 8px;font-size:12px;border:1px solid #d6e0da}'+
'#rpdoc table.rtb td{padding:6px 8px;border:1px solid #e3e9e5;background:transparent;text-align:right;vertical-align:top}'+
'#rpdoc table.rtb tr:hover td{background:transparent}#rpdoc table.rtb tfoot td{background:#f6faf7;font-weight:700}#rpdoc td.em{text-align:center;color:#62736a;padding:14px}'+
'#rpdoc .day{margin:6px 0;padding:6px 10px;border-right:3px solid var(--g7,#14744f);background:#f6faf7}#rpdoc .day small{display:block;color:#62736a}'+
'#rpdoc .rcal{display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid #d6e0da;border-right:1px solid #d6e0da;margin:8px 0}'+
'#rpdoc .rcal>div{border-left:1px solid #d6e0da;border-bottom:1px solid #d6e0da;padding:3px 4px;min-height:84px;font-size:11px;overflow:hidden}'+
'#rpdoc .rcal .w{min-height:0;background:#eef4f0;text-align:center;font-weight:700;font-size:12px;padding:5px 0}#rpdoc .rcal .o{background:#fafbfa}#rpdoc .rcal .dn{font-weight:700;color:#62736a;font-size:11.5px}'+
'#rpdoc .rcal .c{display:block;margin-top:2px;padding:0 4px;border-radius:4px;background:#dcebe2;line-height:1.5;font-size:10.5px}#rpdoc .rcal .c.r{background:#f6e7c8}#rpdoc .rcal .c.x{text-decoration:line-through;background:#f8dedb}'+
'#rpdoc .rf{margin-top:22px;padding-top:10px;border-top:1px solid #e3e9e5;font-size:11.5px;text-align:center;color:#62736a}'+
'@media(max-width:700px){#rpdoc .rpaper{padding:18px 14px}#rpdoc .rh0{display:block}#rpdoc .rt0{text-align:right;margin-top:10px}#rpdoc .kv{grid-template-columns:1fr 1fr}#rpdoc .rpaper{overflow-x:auto}}'+
'@media print{html body>*:not(#rpdoc){display:none!important}html body>#rpdoc{display:block!important}html,body{background:#fff!important;display:block!important;min-height:0!important}'+
'#rpdoc{position:static;background:none;padding:0;overflow:visible}#rpdoc .rbar{display:none!important}#rpdoc .rpaper{box-shadow:none;border-radius:0;max-width:none;padding:0}'+
'#rpdoc table.rtb{page-break-inside:auto}#rpdoc table.rtb tr{page-break-inside:avoid}#rpdoc table.rtb thead{display:table-header-group}#rpdoc .rh{page-break-after:avoid}}';

var CAPT=null,CURD=null;
function show(title,sub,body,land,X){
 X=X||ctx();var A=X.agency;
 if(CAPT){CAPT.push({title:title,sub:sub,body:body,land:land,X:X});return}
 CURD=[{title:title,sub:sub,body:body,land:land,X:X}];
 if(!document.getElementById('rpcss')){var s=document.createElement('style');s.id='rpcss';s.textContent=CSS;document.head.appendChild(s)}
 var pg=document.getElementById('rppage');if(!pg){pg=document.createElement('style');pg.id='rppage';document.head.appendChild(pg)}
 pg.textContent='@page{size:A4 '+(land?'landscape':'portrait')+';margin:12mm}';
 close();
 var el=document.createElement('div');el.id='rpdoc';if(land)el.className='land';
 var info=[A.phone?'هاتف: '+esc(A.phone):'',A.email?esc(A.email):'',A.address?esc(A.address):''].filter(Boolean).join(' · ');
 var leg=[A.rc?'RC: '+esc(A.rc):'',A.nif?'NIF: '+esc(A.nif):''].filter(Boolean).join(' · ');
 el.innerHTML='<div class="rbar"><button class="btn" onclick="RP.dl()"><i class="fa-solid fa-file-pdf"></i> تنزيل PDF</button><button class="btn o" onclick="RP.print()"><i class="fa-solid fa-print"></i> طباعة</button><button class="btn o" onclick="RP.close()"><i class="fa-solid fa-xmark"></i> إغلاق</button></div>'+
 '<div class="rpaper"><div class="rh0"><div class="rb">'+(A.logo?'<img src="'+esc(A.logo)+'" alt="">':'<div class="ic"><i class="fa-solid fa-plane-departure"></i></div>')+'<div><b>'+esc(A.name)+'</b>'+(info?'<small>'+info+'</small>':'')+(leg?'<small>'+leg+'</small>':'')+'</div></div>'+
 '<div class="rt0"><h2>'+title+'</h2>'+(sub?'<div>'+sub+'</div>':'')+'<div>تاريخ الطباعة: '+today()+'</div></div></div>'+
 body+'<div class="rf">'+(A.note?esc(A.note)+' · ':'')+esc(A.name)+' — '+title+'</div></div>';
 document.body.appendChild(el);el.scrollTop=0}
function close(){var e=document.getElementById('rpdoc');if(e)e.remove()}
document.addEventListener('keydown',function(e){if(e.key=='Escape')close()});

/* ===== 1) قائمة المسافرين وتفاصيل الرحلة ===== */
function tripSheet(id,prog){
 var X=ctx(),S=X.S,t=S.trips.find(function(x){return x.id==id});if(!t)return msg('اختر رحلة أولاً');
 if(prog===undefined)prog=1;
 var bs=S.bookings.filter(function(b){return b.trip==t.id&&LIVE.indexOf(b.status)>-1}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
 var ts=STORE.tripStats(S,t.id);var wl=(S.wait||[]).filter(function(w){return w.trip==t.id&&w.st=='waiting'}).length;
 var tot=0,pd=0,pax=0,i=0,prow=[],brow=[];
 bs.forEach(function(b){
  var c=X.C(b.cl),p=X.paid(b);if(b.status!='pending'){tot+=b.total;pd+=p;pax+=b.n}
  (b.pp||[]).forEach(function(x){i++;prow.push([i,esc((x[0]+' '+(x[1]||'')).trim()),d(x[2])||'—',esc(x[3])||'—',x[4]?'الحاجز':'مرافق',esc(X.cn(c)),ph(c.phone),esc(b.code),BS[b.status]])});
  brow.push([esc(b.code),esc(X.cn(c)),ph(c.phone),b.n,m$(b.total),m$(p),m$(b.total-p),BS[b.status],esc(b.req)||'—'])});
 var sv=Object.keys(t.sv||{}).map(function(k){return esc(S.svc[k]||k)+(t.sv[k]?' ('+m$(t.sv[k])+')':' (مشمولة)')}).join('، ');
 var body=kv([['الوجهة',esc(S.dest[t.dest]||'—')],['التصنيف',esc(X.cat(t.cat))],['النوع',SCN[t.scope]||'—'],
  ['وسيلة النقل',TRN[t.tr]||'—'],['مكان الانطلاق',esc(t.from)],['الحالة',TS[t.status]||esc(t.status)],
  ['تاريخ المغادرة',d(t.dep)+(t.depT?' — '+esc(t.depT):'')],['ساعة التجمع',esc(t.meetT)],['تاريخ العودة',d(t.ret)+(t.retT?' — '+esc(t.retT):'')],
  ['السعر للشخص',m$(t.price)],['المقاعد (مؤكد/الكل)',t.res+' / '+t.cap],['قائمة الانتظار',wl+' طلب']])+
  (sv?'<div style="margin:6px 0"><b>الخدمات:</b> '+sv+'</div>':'')+
  sts([['المسافرون المؤكدون',ts.conf],['دفعوا كاملاً',ts.paid],['محجوز مؤقتاً',ts.pend],['إجمالي المبالغ',m$(tot)],['المحصّل',m$(pd)],['المتبقي',m$(tot-pd)]])+
  h3('قائمة المسافرين')+tbl(['#','الاسم','تاريخ الميلاد','جواز السفر','الصفة','الحاجز','هاتف الحاجز','رقم الحجز','حالة الحجز'],prow)+
  h3('الحجوزات والمدفوعات')+tbl(['الحجز','الحاجز','الهاتف','المشاركون','الإجمالي','المدفوع','المتبقي','الحالة','طلبات خاصة'],brow,bs.length?[{t:'الإجمالي (المؤكد)',c:3},pax,m$(tot),m$(pd),m$(tot-pd),{t:'',c:2}]:null);
 if(prog){var days=DAYS(t);if(days.length)body+=h3('برنامج الرحلة')+days.map(function(x,k){
  return'<div class="day"><b>اليوم '+(k+1)+(x.title?' — '+esc(x.title):'')+'</b>'+(x.desc?'<small>'+esc(x.desc)+'</small>':'')+
  (x.acts&&x.acts.length?'<small>'+x.acts.map(function(a){return(a.time?esc(a.time)+' ':'')+esc(a.text)}).join(' • ')+'</small>':'')+
  ((x.meals&&x.meals.length)||x.stay?'<small>'+(x.meals&&x.meals.length?'الوجبات: '+x.meals.map(function(m){return MEALS[m][0]}).join('، ')+' ':'')+(x.stay?'· الإقامة: '+esc(x.stay):'')+'</small>':'')+'</div>'}).join('')}
 show('قائمة الرحلة والمسافرين','<b>'+esc(t.title)+'</b>',body,true,X)}

/* ===== 2) جدول الرحلات ===== */
function tripsTable(f){
 var X=ctx(),S=X.S;
 var l=S.trips.filter(function(t){return(!f.from||d(t.dep)>=f.from)&&(!f.to||d(t.dep)<=f.to)&&(!f.st||t.status==f.st)&&(!f.sc||t.scope==f.sc)}).sort(function(a,b){return String(a.dep).localeCompare(String(b.dep))});
 var tp=0,tc=0,tr=0;
 var rows=l.map(function(t){
  var bs=S.bookings.filter(function(b){return b.trip==t.id&&LIVE.indexOf(b.status)>-1}),c=bs.reduce(function(a,b){return a+X.paid(b)},0),v=bs.reduce(function(a,b){return a+b.total},0);
  tc+=c;tr+=v-c;tp+=bs.reduce(function(a,b){return a+b.n},0);
  return[esc(t.title),esc(S.dest[t.dest]||'—'),esc(X.cat(t.cat)),(SCN[t.scope]||'')+' · '+(TRN[t.tr]||''),esc(t.from)||'—',
   d(t.dep)+(t.depT?'<br>'+esc(t.depT):''),d(t.ret)+(t.retT?'<br>'+esc(t.retT):''),esc(t.meetT)||'—',m$(t.price),t.res+'/'+t.cap,m$(c),m$(v-c),TS[t.status]||esc(t.status)]});
 var sub=[f.from?'من '+f.from:'',f.to?'إلى '+f.to:'',f.st?'الحالة: '+TS[f.st]:'',f.sc?SCN[f.sc]:''].filter(Boolean).join(' · ')||'كل الرحلات';
 show('جدول الرحلات',sub,sts([['عدد الرحلات',l.length],['عدد المسافرين',tp],['المحصّل',m$(tc)],['المتبقي تحصيله',m$(tr)]])+
  tbl(['الرحلة','الوجهة','التصنيف','النوع والنقل','الانطلاق من','المغادرة','العودة','التجمع','السعر','المقاعد','المحصّل','المتبقي','الحالة'],rows),true,X)}

/* ===== 3) تقويم الرحلات ===== */
function calendar(ym){
 var X=ctx(),S=X.S;ym=ym||today().slice(0,7);
 var y=+ym.slice(0,4),m=+ym.slice(5,7),lead=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+1)%7,dim=new Date(Date.UTC(y,m,0)).getUTCDate(),rows=Math.ceil((lead+dim)/7),cells=WD.map(function(w){return'<div class="w">'+w+'</div>'}).join('');
 for(var i=0;i<rows*7;i++){
  var dn=i-lead+1,out=dn<1||dn>dim,ds=new Date(Date.UTC(y,m-1,dn)).toISOString().slice(0,10),h='';
  S.trips.forEach(function(t){var x=t.status=='cancelled'?' x':'';
   if(d(t.dep)==ds)h+='<span class="c'+x+'">✈ '+esc(t.title)+(t.depT?' '+esc(t.depT):'')+'</span>';
   else if(d(t.ret)==ds)h+='<span class="c r'+x+'">⚑ '+esc(t.title)+'</span>'});
  cells+='<div class="'+(out?'o':'')+'"><div class="dn">'+(out?'':dn)+'</div>'+(out?'':h)+'</div>'}
 var inM=S.trips.filter(function(t){return d(t.dep).slice(0,7)==ym||d(t.ret).slice(0,7)==ym}).sort(function(a,b){return String(a.dep).localeCompare(String(b.dep))});
 var body='<div class="rcal">'+cells+'</div><div style="font-size:11.5px">✈ مغادرة · ⚑ عودة · المشطوب = رحلة ملغاة</div>'+
  h3('رحلات هذا الشهر')+tbl(['الرحلة','الوجهة','المغادرة','ساعة التجمع','العودة','المقاعد','الحالة'],inM.map(function(t){
   return[esc(t.title),esc(S.dest[t.dest]||'—'),d(t.dep)+(t.depT?' — '+esc(t.depT):''),esc(t.meetT)||'—',d(t.ret)+(t.retT?' — '+esc(t.retT):''),t.res+'/'+t.cap,TS[t.status]||esc(t.status)]}));
 show('تقويم الرحلات',MN[m-1]+' '+y,body,true,X)}

/* ===== 4) الحجوزات ===== */
function bookings(f){
 var X=ctx(),S=X.S;
 var l=S.bookings.filter(function(b){var dt=d(b.date);return(!f.trip||b.trip==f.trip)&&(!f.st||b.status==f.st)&&(!f.from||dt>=f.from)&&(!f.to||dt<=f.to)}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))});
 var tt=0,tp=0,pax=0;
 var rows=l.map(function(b){var c=X.C(b.cl),p=X.paid(b),live=OUT.indexOf(b.status)<0;if(live){tt+=b.total;tp+=p;pax+=b.n}
  return[esc(b.code),d(b.date),esc(X.cn(c)),ph(c.phone),esc(X.T(b.trip).title),b.n,m$(b.total),m$(p),live?m$(b.total-p):'—',BS[b.status]]});
 var tn=f.trip?X.T(+f.trip).title:'';
 var sub=[tn?esc(tn):'',f.st?BS[f.st]:'',f.from?'من '+f.from:'',f.to?'إلى '+f.to:''].filter(Boolean).join(' · ')||'كل الحجوزات';
 show('تقرير الحجوزات',sub,sts([['عدد الحجوزات',l.length],['المسافرون (دون الملغاة)',pax],['الإجمالي',m$(tt)],['المحصّل',m$(tp)],['المتبقي',m$(tt-tp)]])+
  tbl(['الرقم','التاريخ','الحاجز','الهاتف','الرحلة','المشاركون','الإجمالي','المدفوع','المتبقي','الحالة'],rows),true,X)}

/* ===== 5) المدفوعات حسب النوع ===== */
function payments(f){
 var X=ctx(),S=X.S;
 var l=S.pay.filter(function(p){var dt=d(p.date);return(!f.from||dt>=f.from)&&(!f.to||dt<=f.to)&&(!f.m||p.m==f.m)&&(!f.st||p.st==f.st)}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
 var done=l.filter(function(p){return p.st=='completed'}),pend=l.filter(function(p){return p.st=='pending'}),
 rows=l.map(function(p){var b=S.bookings.find(function(x){return x.id==p.b})||{code:'—',trip:0,cl:p.cl};
  return[d(p.date),esc(p.ref)||'—',esc(X.cn(X.C(p.cl||b.cl))),esc(b.code),esc(X.T(b.trip).title),PM[p.m]||esc(p.m),PS[p.st]||esc(p.st),m$(p.amt)]});
 var body=sts([['عدد الدفعات',l.length],['المحصّل (المؤكد)',m$(done.reduce(function(a,p){return a+p.amt},0))],['بانتظار التأكيد',m$(pend.reduce(function(a,p){return a+p.amt},0))]])+
  h3('المحصّل حسب نوع الدفع (الدفعات المؤكدة)')+methodTbl(byMethod(done))+
  h3('كل الدفعات')+tbl(['التاريخ','المرجع','الزبون','الحجز','الرحلة','الطريقة','الحالة','المبلغ'],rows);
 var sub=[f.from?'من '+f.from:'',f.to?'إلى '+f.to:'',f.m?PM[f.m]:'',f.st?PS[f.st]:''].filter(Boolean).join(' · ')||'كل الفترات';
 show('تقرير المدفوعات',sub,body,false,X)}

/* ===== 6) كشف حساب زبون ===== */
function client(id){
 var X=ctx(),S=X.S,c=S.clients.find(function(x){return x.id_client==id});if(!c)return msg('اختر زبوناً أولاً');
 var bs=S.bookings.filter(function(b){return b.cl==c.id_client}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))}),
 ids=bs.map(function(b){return b.id}),ps=S.pay.filter(function(p){return ids.indexOf(p.b)>-1}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))}),
 tt=0,tp=0;
 var brow=bs.map(function(b){var p=X.paid(b),live=OUT.indexOf(b.status)<0;if(live){tt+=b.total;tp+=p}
  return[esc(b.code),esc(X.T(b.trip).title),d(X.T(b.trip).dep),b.n,m$(b.total),m$(p),live?m$(b.total-p):'—',BS[b.status]]});
 var prow=ps.map(function(p){var b=bs.find(function(x){return x.id==p.b})||{code:'—'};return[d(p.date),esc(p.ref)||'—',esc(b.code),PM[p.m]||esc(p.m),PS[p.st]||esc(p.st),m$(p.amt)]});
 var body=h3('معلومات الزبون')+kv([['الاسم',esc(X.cn(c))],['البريد',esc(c.email)],['الهاتف',ph(c.phone)],['العنوان',esc(c.address)],['تاريخ الميلاد',d(c.date_of_birth)],['تاريخ التسجيل',d(c.created_at)],['حالة الحساب',CS[c.status||'active']]])+
  sts([['عدد الحجوزات',bs.filter(function(b){return OUT.indexOf(b.status)<0}).length],['إجمالي الحجوزات',m$(tt)],['المدفوع',m$(tp)],['المتبقي عليه',m$(tt-tp)]])+
  h3('الحجوزات')+tbl(['الحجز','الرحلة','المغادرة','المشاركون','الإجمالي','المدفوع','المتبقي','الحالة'],brow)+
  h3('المدفوعات حسب النوع (المؤكدة)')+methodTbl(byMethod(ps.filter(function(p){return p.st=='completed'})))+
  h3('سجل الدفعات')+tbl(['التاريخ','المرجع','الحجز','الطريقة','الحالة','المبلغ'],prow);
 show('كشف حساب زبون','<b>'+esc(X.cn(c))+'</b>',body,false,X)}

/* ===== 7) معلومات الزبائن ===== */
function clients(f){
 var X=ctx(),S=X.S,q=(f.q||'').toLowerCase();
 var l=S.clients.filter(function(c){return(!f.st||(c.status||'active')==f.st)&&(!q||(c.first_name+' '+c.last_name+' '+c.email+' '+c.phone).toLowerCase().indexOf(q)>-1)});
 var tt=0,tp=0;
 var rows=l.map(function(c,i){var bs=S.bookings.filter(function(b){return b.cl==c.id_client&&OUT.indexOf(b.status)<0}),v=bs.reduce(function(a,b){return a+b.total},0),p=bs.reduce(function(a,b){return a+X.paid(b)},0);tt+=v;tp+=p;
  return[i+1,esc(X.cn(c)),esc(c.email),ph(c.phone),esc(c.address)||'—',d(c.date_of_birth)||'—',d(c.created_at)||'—',CS[c.status||'active'],bs.length,m$(v),m$(p),m$(v-p)]});
 show('قائمة الزبائن ومعلوماتهم',[f.st?CS[f.st]:'',q?'بحث: '+esc(f.q):''].filter(Boolean).join(' · ')||'كل الزبائن',
  sts([['عدد الزبائن',l.length],['إجمالي حجوزاتهم',m$(tt)],['المدفوع',m$(tp)],['المتبقي',m$(tt-tp)]])+
  tbl(['#','الزبون','البريد','الهاتف','العنوان','الميلاد','التسجيل','الحالة','الحجوزات','الإجمالي','المدفوع','المتبقي'],rows),true,X)}

/* ===== واجهة اختيار التقارير (تُعرض في صفحة «التقارير») ===== */
function page(){
 var S=STORE.get(),mo=today().slice(0,7),
 tripOpts=function(all){return(all?'<option value="">كل الرحلات':'')+S.trips.slice().sort(function(a,b){return String(b.dep).localeCompare(String(a.dep))}).map(function(t){return'<option value="'+t.id+'">'+esc(t.title)+' — '+d(t.dep)}).join('')},
 clOpts=S.clients.map(function(c){return'<option value="'+c.id_client+'">'+esc(c.first_name+' '+(c.last_name||''))}).join(''),
 sel=function(id,o,l){return'<select id="'+id+'" aria-label="'+l+'"><option value="">'+l+Object.keys(o).map(function(k){return'<option value="'+k+'">'+o[k]}).join('')+'</select>'},
 dt=function(a,b){return'<div class="two"><div><label>من تاريخ</label><input type="date" id="'+a+'"></div><div><label>إلى تاريخ</label><input type="date" id="'+b+'"></div></div>'},
 card=function(ic,t,desc,inner,k){return'<div class="card"><h3 class="h3"><i class="fa-solid '+ic+'"></i> '+t+'</h3><div class="meta" style="margin-bottom:8px">'+desc+'</div>'+inner+'<div class="acts" style="margin-top:12px"><button class="btn" onclick="RP.run(\''+k+'\',1)"><i class="fa-solid fa-file-pdf"></i> تنزيل PDF</button><button class="btn o" onclick="RP.run(\''+k+'\')"><i class="fa-solid fa-eye"></i> معاينة</button></div></div>'};
 return'<div class="sec"><h2>التقارير والطباعة</h2></div><div class="card rphero"><div><h3 class="h3" style="margin:0"><i class="fa-solid fa-file-pdf"></i> التقرير الشامل</h3><div class="meta">ملف PDF واحد مصمَّم: غلاف وملخص، جدول الرحلات، التقويم، قوائم المسافرين لكل رحلة، الحجوزات، المدفوعات بأنواعها، ومعلومات الزبائن — بشعار الوكالة وتاريخ الإصدار.</div></div><button class="btn" onclick="RP.pdf(\'full\')"><i class="fa-solid fa-download"></i> تنزيل التقرير الشامل PDF</button></div><div class="grid g2 rpg" style="margin-top:16px">'+
 card('fa-people-group','قائمة الرحلة والمسافرين','تفاصيل الرحلة كاملة + أسماء المسافرين والحاجزين وحالة الدفع لكل حجز.','<label>الرحلة</label><select id="rp_t">'+tripOpts(0)+'</select><label style="display:flex;gap:8px;color:var(--ink);margin-top:8px"><input type="checkbox" id="rp_prog" style="width:auto" checked>تضمين برنامج الرحلة اليومي</label>','trip')+
 card('fa-route','جدول الرحلات','كل الرحلات بتواريخها وساعاتها ومقاعدها والمحصّل منها.',dt('rp_a1','rp_b1')+'<div class="two"><div>'+sel('rp_s1',{available:'متاحة',full:'مكتملة العدد',completed:'منتهية',cancelled:'ملغاة'},'كل الحالات')+'</div><div>'+sel('rp_sc1',SCN,'داخل وخارج الوطن')+'</div></div>','trips')+
 card('fa-calendar-days','تقويم الرحلات','تقويم شهري مطبوع بالمغادرات والعودات.','<label>الشهر</label><input type="month" id="rp_cm" value="'+mo+'">','cal')+
 card('fa-suitcase-rolling','تقرير الحجوزات','الحجوزات مع الحاجز والمبالغ والمتبقي، حسب الرحلة أو الحالة أو الفترة.','<label>الرحلة</label><select id="rp_t2">'+tripOpts(1)+'</select>'+sel('rp_s2',BS,'كل الحالات')+dt('rp_a2','rp_b2'),'bookings')+
 card('fa-credit-card','تقرير المدفوعات','مجاميع حسب نوع الدفع (نقداً، تحويل، بطاقة…) + كل الدفعات.',dt('rp_a3','rp_b3')+'<div class="two"><div>'+sel('rp_m3',PM,'كل الأنواع')+'</div><div>'+sel('rp_s3',PS,'كل الحالات')+'</div></div>','pay')+
 card('fa-file-invoice-dollar','كشف حساب زبون','بيانات الزبون وحجوزاته ودفعاته بأنواعها.','<label>الزبون</label><select id="rp_c">'+clOpts+'</select>','client')+
 card('fa-address-book','معلومات الزبائن','جدول بكل الزبائن: الاتصال، العنوان، الميلاد، وما عليهم.','<div class="two"><div><label>بحث</label><input id="rp_q" placeholder="اسم أو بريد أو هاتف"></div><div><label>الحالة</label>'+sel('rp_s4',CS,'الكل')+'</div></div>','clients')+
 '</div>'}

function run(k,pdf){
 if(pdf){var dd=cap(function(){run(k)});return dd.length&&makePdf(dd,k+'-'+today())}
 if(k=='trip')return tripSheet(g('rp_t'),document.getElementById('rp_prog')&&document.getElementById('rp_prog').checked?1:0);
 if(k=='trips')return tripsTable({from:g('rp_a1'),to:g('rp_b1'),st:g('rp_s1'),sc:g('rp_sc1')});
 if(k=='cal')return calendar(g('rp_cm'));
 if(k=='bookings')return bookings({trip:g('rp_t2'),st:g('rp_s2'),from:g('rp_a2'),to:g('rp_b2')});
 if(k=='pay')return payments({from:g('rp_a3'),to:g('rp_b3'),m:g('rp_m3'),st:g('rp_s3')});
 if(k=='client')return client(g('rp_c'));
 if(k=='clients')return clients({q:g('rp_q'),st:g('rp_s4')})}

/* ===== محرك PDF: يبني صفحات A4 مصمَّمة (ترويسة بالشعار + تذييل بالتاريخ والترقيم) ثم يحفظها ملفاً واحداً ===== */
var PW={p:[794,1123],l:[1123,794]},PRI='#14744f';
var PLANE='<svg viewBox="0 0 24 24" width="60%" height="60%" xmlns="http://www.w3.org/2000/svg"><path fill="'+PRI+'" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
function cap(fn){var a=[];CAPT=a;try{fn()}finally{CAPT=null}return a}
function libJs(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){no(new Error('load '+src))};document.head.appendChild(s)})}
function libs(){if(window.html2canvas&&window.jspdf)return Promise.resolve();
 return libJs('js/vendor/html2canvas.min.js').then(function(){return libJs('js/vendor/jspdf.umd.min.js')})}
function p2(x){return String(x).padStart(2,'0')}
function fmtDT(dt){return dt.getDate()+' '+MN[dt.getMonth()]+' '+dt.getFullYear()+' — '+p2(dt.getHours())+':'+p2(dt.getMinutes())}
function docNo(dt){return'RPT-'+dt.getFullYear()+p2(dt.getMonth()+1)+p2(dt.getDate())+'-'+p2(dt.getHours())+p2(dt.getMinutes())}
function dark(h,k){var m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return h;var v=parseInt(m[1],16),r=(v>>16)&255,g=(v>>8)&255,b=v&255;
 return'#'+[r,g,b].map(function(c){return p2(Math.round(c*k).toString(16))}).join('')}
function colors(){var cs=getComputedStyle(document.documentElement),th=document.documentElement.dataset.theme=='dark',
 a=th?'':cs.getPropertyValue('--g7').trim(),b=th?'':cs.getPropertyValue('--g9').trim(),c=th?'':cs.getPropertyValue('--g1').trim();
 return{p:a||'#14744f',d:b||'#0b4a32',t:c||'#eaf3ee'}}
function pcss(C){return'#rppdf{position:absolute;left:-12000px;top:0;direction:rtl}'+
'.pg{position:relative;display:flex;flex-direction:column;background:#fff;overflow:hidden;direction:rtl;text-align:right;font-family:inherit;font-size:13px;line-height:1.65;box-sizing:border-box;margin-bottom:20px}'+
'.pg *{box-sizing:border-box;color:#16231d}'+
'.pg .pgh{height:82px;flex:none;display:flex;justify-content:space-between;align-items:center;padding:0 34px;background:linear-gradient(120deg,'+C.d+','+C.p+')}'+
'.pg .pgh,.pg .pgh *{color:#fff}'+
'.pg .br{display:flex;align-items:center;gap:13px}.pg .br .lg{width:54px;height:54px;border-radius:14px;background:#fff;display:grid;place-items:center;padding:5px;overflow:hidden}'+
'.pg .br .lg img{max-width:100%;max-height:100%;object-fit:contain}.pg .br .lg i{font-size:24px;color:'+C.p+'!important}'+
'.pg .br b{display:block;font-size:20px;line-height:1.25}.pg .br small{display:block;font-size:11px;opacity:.88}'+
'.pg .hl{text-align:left;line-height:1.5}.pg .hl b{display:block;font-size:14.5px}.pg .hl small{display:block;font-size:11px;opacity:.9}'+
'.pg .nw{white-space:nowrap}.pg .pgb{flex:1;min-height:0;padding:20px 34px 8px;overflow:hidden}'+
'.pg .pgf{height:36px;flex:none;display:flex;justify-content:space-between;align-items:center;padding:0 34px;border-top:2px solid '+C.p+';font-size:11px}.pg .pgf,.pg .pgf *{color:#62736a}.pg .pgf .pn{font-weight:700}'+
'.pg .ttl{display:flex;gap:12px;align-items:stretch;margin:0 0 14px}.pg .ttl:before{content:"";width:6px;border-radius:4px;background:'+C.p+'}.pg .ttl h1{font-size:24px;margin:0;line-height:1.3}.pg .ttl p{margin:2px 0 0;font-size:13.5px;color:#62736a}.pg .ttl p *{color:#62736a}'+
'.pg .rh{font-size:15px;margin:16px 0 6px;padding-right:10px;border-right:4px solid '+C.p+';color:'+C.d+'}'+
'.pg .kv{display:grid;grid-template-columns:repeat(3,1fr);gap:9px 18px;margin:10px 0;padding:12px 14px;border:1px solid #dfe8e2;border-radius:12px;background:#fbfdfc}'+
'.pg .kv span{display:block;font-size:11px;color:#62736a}.pg .kv b{font-weight:600;font-size:13px}'+
'.pg .rs{display:flex;gap:10px;margin:10px 0}.pg .rs div{flex:1;padding:10px 12px;background:'+C.t+';border-top:4px solid '+C.p+';border-radius:10px;text-align:center}.pg .rs b{display:block;font-size:16.5px}.pg .rs span{font-size:11px;color:#62736a}'+
'.pg table.rtb{width:100%;border-collapse:collapse;margin:6px 0;font-size:12px}'+
'.pg table.rtb th{background:'+C.p+';color:#fff;text-align:right;padding:7px 8px;font-size:11.5px;border:1px solid '+C.p+'}'+
'.pg table.rtb td{padding:6px 8px;border:1px solid #e3e9e5;vertical-align:top;text-align:right}.pg table.rtb tbody tr:nth-child(even) td{background:#f7faf8}'+
'.pg table.rtb tr.tf td{background:'+C.t+'!important;font-weight:700}.pg td.em{text-align:center;color:#62736a;padding:14px}'+
'.pg .day{margin:5px 0;padding:6px 10px;border-right:3px solid '+C.p+';background:#f6faf7}.pg .day small{display:block;color:#62736a}'+
'.pg .rcal{display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid #d6e0da;border-right:1px solid #d6e0da;margin:8px 0}'+
'.pg .rcal>div{border-left:1px solid #d6e0da;border-bottom:1px solid #d6e0da;padding:3px 4px;min-height:54px;font-size:10.5px;overflow:hidden}'+
'.pg .rcal .w{min-height:0;background:'+C.p+';text-align:center;font-weight:700;font-size:12px;padding:5px 0}.pg .rcal .w,.pg .rcal .w *{color:#fff}.pg .rcal .o{background:#fafbfa}.pg .rcal .dn{font-weight:700;color:#62736a;font-size:11px}'+
'.pg .rcal .c{display:block;margin-top:2px;padding:0 4px;border-radius:4px;background:#dcebe2;line-height:1.5;font-size:10px}.pg .rcal .c.r{background:#f6e7c8}.pg .rcal .c.x{text-decoration:line-through;background:#f8dedb}'+
'.pg.cov{display:block;margin-bottom:20px}.pg.cov .top{height:430px;padding:46px 56px;background:linear-gradient(130deg,'+C.d+','+C.p+');display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}'+
'.pg.cov .top,.pg.cov .top *{color:#fff}.pg.cov .lg{width:120px;height:120px;border-radius:30px;background:#fff;display:grid;place-items:center;padding:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.25)}'+
'.pg.cov .lg img{max-width:100%;max-height:100%;object-fit:contain}.pg.cov .lg i{font-size:54px;color:'+C.p+'!important}'+
'.pg.cov h1{font-size:38px;margin:22px 0 4px}.pg.cov h2{font-size:22px;font-weight:500;margin:0;opacity:.95}.pg.cov .dt{margin-top:26px;padding:7px 22px;border:1.5px solid rgba(255,255,255,.7);border-radius:30px;font-size:14px}'+
'.pg.cov .cb{padding:34px 56px}.pg.cov .cb .rs{gap:14px}.pg.cov .cb .rs b{font-size:21px}.pg.cov .xct{margin-top:26px;columns:2;column-gap:40px;font-size:14px}.pg.cov .xct div{padding:5px 0;border-bottom:1px dashed #cfdad3}'+
'.pg.cov .cf{position:absolute;bottom:0;left:0;right:0;padding:16px 56px;border-top:2px solid '+C.p+';font-size:12px;display:flex;justify-content:space-between;color:#62736a}.pg.cov .cf *{color:#62736a}'}

function agencyHead(A){var info=[A.phone?esc(A.phone):'',A.email?esc(A.email):'',A.address?esc(A.address):''].filter(Boolean).join(' · ');
 return'<div class="br"><div class="lg">'+(A.logo?'<img src="'+esc(A.logo)+'" alt="">':PLANE)+'</div><div><b>'+esc(A.name)+'</b>'+(info?'<small>'+info+'</small>':'')+'</div></div>'}

function mkPage(land,doc,A,now){
 var sz=PW[land?'l':'p'],el=document.createElement('div');el.className='pg';el.style.width=sz[0]+'px';el.style.height=sz[1]+'px';
 el.innerHTML='<div class="pgh">'+agencyHead(A)+'<div class="hl"><b>'+doc.title+'</b><small>تاريخ الإصدار: '+fmtDT(now)+'</small><small>رقم الوثيقة: '+docNo(now)+'</small></div></div><div class="pgb"></div>'+
 '<div class="pgf"><span>'+esc(A.name)+(A.phone?' · '+esc(A.phone):'')+'</span><span class="pn"></span><span>صدر بتاريخ '+fmtDT(now)+'</span></div>';
 return{el:el,body:el.querySelector('.pgb'),land:land}}

function paginate(doc,host,A,now){
 var tmp=document.createElement('div');tmp.innerHTML=doc.body.replace(/(\d{4}-\d{2}-\d{2})/g,'<span class="nw">$1</span>');
 var nodes=[].slice.call(tmp.children),pages=[],bodyEl;
 var ttl=document.createElement('div');ttl.className='ttl';ttl.innerHTML='<div><h1>'+doc.title+'</h1>'+(doc.sub?'<p>'+doc.sub+'</p>':'')+'</div>';nodes.unshift(ttl);
 function np(){var pg=mkPage(doc.land,doc,A,now);host.appendChild(pg.el);pages.push(pg);bodyEl=pg.body}
 function over(){return bodyEl.scrollHeight>bodyEl.clientHeight+1}
 function carryH(){var pv=bodyEl.lastElementChild;if(pv&&pv.classList.contains('rh')&&bodyEl.children.length>1){bodyEl.removeChild(pv);return pv}return null}
 function placeTable(t){
  var head=t.tHead,rows=[].slice.call(t.tBodies[0].rows).concat([].slice.call(t.tFoot?t.tFoot.rows:[]).map(function(r){r.className='tf';return r}));
  function fresh(){var c=document.createElement('table');c.className=t.className;c.appendChild(head.cloneNode(true));var tb=document.createElement('tbody');c.appendChild(tb);return[c,tb]}
  var f=fresh(),c=f[0],tb=f[1];bodyEl.appendChild(c);
  rows.forEach(function(r){tb.appendChild(r);
   if(over()){tb.removeChild(r);
    if(!tb.rows.length&&bodyEl.children.length==1){tb.appendChild(r);return}
    var carry=null;if(!tb.rows.length){bodyEl.removeChild(c);carry=carryH()}
    np();if(carry)bodyEl.appendChild(carry);
    f=fresh();c=f[0];tb=f[1];bodyEl.appendChild(c);tb.appendChild(r)}})}
 np();
 nodes.forEach(function(nd){
  if(nd.tagName=='TABLE')return placeTable(nd);
  bodyEl.appendChild(nd);
  if(over()&&bodyEl.children.length>1){bodyEl.removeChild(nd);var carry=carryH();np();if(carry)bodyEl.appendChild(carry);bodyEl.appendChild(nd)}});
 return pages}

function coverPage(A,X,now,docs){
 var S=X.S,rev=S.pay.filter(function(p){return p.st=='completed'}).reduce(function(a,p){return a+p.amt},0),sz=PW.p,el=document.createElement('div');
 el.className='pg cov';el.style.width=sz[0]+'px';el.style.height=sz[1]+'px';
 var toc=docs.reduce(function(a,d){var k=d.title;if(a.indexOf(k)<0)a.push(k);return a},[]);
 el.innerHTML='<div class="top"><div class="lg">'+(A.logo?'<img src="'+esc(A.logo)+'" alt="">':PLANE)+'</div><h1>'+esc(A.name)+'</h1><h2>التقرير الشامل لنشاط الوكالة</h2><div class="dt">تاريخ الإصدار: '+fmtDT(now)+'</div></div>'+
 '<div class="cb"><div class="rs"><div><b>'+S.trips.length+'</b><span>رحلة</span></div><div><b>'+S.bookings.filter(function(b){return OUT.indexOf(b.status)<0}).length+'</b><span>حجز فعّال</span></div><div><b>'+S.clients.length+'</b><span>زبون</span></div><div><b>'+m$(rev)+'</b><span>الإيرادات المحصّلة</span></div></div>'+
 '<h3 class="rh" style="margin-top:26px">محتويات التقرير</h3><div class="xct">'+toc.map(function(t,i){return'<div>'+(i+1)+'. '+t+'</div>'}).join('')+'</div></div>'+
 '<div class="cf"><span>'+[A.phone?'هاتف: '+esc(A.phone):'',A.email?esc(A.email):'',A.address?esc(A.address):''].filter(Boolean).join(' · ')+'</span><span>'+[A.rc?'RC: '+esc(A.rc):'',A.nif?'NIF: '+esc(A.nif):'','رقم الوثيقة: '+docNo(now)].filter(Boolean).join(' · ')+'</span></div>';
 return{el:el,land:false,cover:true}}

function makePdf(docs,fname,cover){
 if(!docs||!docs.length)return Promise.resolve();
 msg('جارٍ إنشاء ملف PDF…');
 var host,X=docs[0].X,A=X.agency,now=new Date();
 return libs().then(function(){return document.fonts&&document.fonts.ready}).then(function(){
  var st=document.getElementById('rppdfcss');if(st)st.remove();
  st=document.createElement('style');st.id='rppdfcss';var CL=colors();PRI=CL.p;PLANE=PLANE.replace(/fill="[^"]*"/,'fill="'+CL.p+'"');st.textContent=pcss(CL);document.head.appendChild(st);
  var old=document.getElementById('rppdf');if(old)old.remove();
  host=document.createElement('div');host.id='rppdf';document.body.appendChild(host);
  var pages=[];if(cover){var cv=coverPage(A,X,now,docs);host.appendChild(cv.el);pages.push(cv)}
  docs.forEach(function(dc){pages=pages.concat(paginate(dc,host,A,now))});
  var N=pages.filter(function(p){return!p.cover}).length,i=0;
  pages.forEach(function(p){if(!p.cover){i++;p.el.querySelector('.pn').textContent='صفحة '+i+' من '+N}});
  var J=window.jspdf.jsPDF,pdf=null,seq=Promise.resolve();
  pages.forEach(function(p,idx){seq=seq.then(function(){
   return window.html2canvas(p.el,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false,scrollX:0,scrollY:0}).then(function(cv){
    var o=p.land?'l':'p';if(!pdf)pdf=new J({unit:'pt',format:'a4',orientation:o,compress:true});else pdf.addPage('a4',o);
    pdf.addImage(cv.toDataURL('image/jpeg',.88),'JPEG',0,0,pdf.internal.pageSize.getWidth(),pdf.internal.pageSize.getHeight(),undefined,'FAST')})})});
  return seq.then(function(){
   pdf.setProperties({title:docs[0].title+' — '+A.name,author:A.name,creator:A.name,subject:'صدر بتاريخ '+fmtDT(now)});
   pdf.save(fname+'.pdf');host.remove();msg('تم تنزيل ملف PDF ('+pages.length+' صفحة)')})
 }).catch(function(e){if(host)host.remove();console.error(e);msg('تعذّر إنشاء PDF. استخدم زر «طباعة» ثم «حفظ كـ PDF».')})}

function full(){
 var X=ctx(),S=X.S,docs=cap(function(){
  tripsTable({});
  var cm=today().slice(0,7),ms={};S.trips.forEach(function(t){if(t.status!='cancelled')[d(t.dep).slice(0,7),d(t.ret).slice(0,7)].forEach(function(m){if(m>=cm)ms[m]=1})});
  var ml=Object.keys(ms).sort().slice(0,3);(ml.length?ml:[cm]).forEach(function(m){calendar(m)});
  S.trips.filter(function(t){return S.bookings.some(function(b){return b.trip==t.id&&LIVE.indexOf(b.status)>-1})}).sort(function(a,b){return String(a.dep).localeCompare(String(b.dep))}).forEach(function(t){tripSheet(t.id,1)});
  bookings({});payments({});clients({})});
 return makePdf(docs,'full-report-'+today(),1)}
function pdfKind(k,a){
 if(k=='full')return full();
 var dd=cap(function(){if(k=='trip')tripSheet(a,1);else if(k=='client')client(a);else if(k=='cal')calendar(a)});
 return makePdf(dd,k+'-'+today())}

window.RP={page:page,run:run,close:close,pdf:pdfKind,dl:function(){return makePdf(CURD,'report-'+today())},print:function(){window.print()},tripSheet:tripSheet,client:client,calendar:calendar,payments:payments,bookings:bookings,tripsTable:tripsTable,clients:clients};
})();
