/* مخزن البيانات المشترك بين واجهة الزبون وواجهة الأدمن (localStorage).
   الصفحتان تقرآن وتكتبان نفس المفتاح، فأي إجراء من الأدمن يظهر عند الزبون فوراً والعكس.
   للربط مع الخادم: استبدل get()/save() بـ fetch إلى server.py، وتبقى بنية الجداول كما في bd.sql. */
/* تصنيف الرحلات: داخل/خارج الوطن + وسيلة النقل + عنوان الانطلاق */
const HOME_COUNTRY='الجزائر';
const SC={domestic:'داخل الوطن',intl:'خارج الوطن'};
const TR={plane:['طائرة','fa-plane'],bus:['حافلة','fa-bus'],ship:['باخرة','fa-ship'],car:['سيارة','fa-car']};
function scopeOf(dest,id){const c=String((dest&&dest[id])||'').split('،').pop().trim();return c==HOME_COUNTRY?'domestic':'intl'}
/* برنامج الرحلة التفصيلي: كل يوم = {title,desc,acts:[{time,text}],meals:['b','l','d'],stay} */
const MEALS={b:['فطور','fa-mug-hot'],l:['غداء','fa-utensils'],d:['عشاء','fa-moon']};
function escH(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function DAYS(t){return(t.it||[]).map(x=>typeof x=='string'?{title:x,desc:'',acts:[],meals:[],stay:''}:{title:x.title||'',desc:x.desc||'',acts:(x.acts||[]).map(a=>typeof a=='string'?{time:'',text:a}:{time:a.time||'',text:a.text||''}),meals:(x.meals||[]).filter(m=>MEALS[m]),stay:x.stay||'',st:x.st||'',at:x.at||''})}
function parseDay(s){const p=s.split('|');return{title:p[0]||'',desc:p[1]||'',acts:(p[2]||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(\d{1,2}:\d{2})\s+(.*)$/);return m?{time:m[1].padStart(5,'0'),text:m[2]}:{time:'',text:x}}),meals:(p[3]||'').split('').filter(m=>MEALS[m]),stay:p[4]||'',st:'',at:''}}
function TRIPFIX(S){(S.trips||[]).forEach(t=>{t.it=DAYS(t);if(!SC[t.scope])t.scope=scopeOf(S.dest,t.dest);if(!TR[t.tr])t.tr=t.scope=='intl'?'plane':'bus';if(typeof t.from!='string')t.from='';['depT','meetT','retT'].forEach(k=>{if(typeof t[k]!='string')t[k]=''})})}
function SEED(){const D={
client:{id_client:1,first_name:'محمد',last_name:'بن علي',email:'mohamed@mail.com',phone:'0555123456',address:'بسكرة، الجزائر',date_of_birth:'1995-04-12'},
cats:[[1,'سياحة'],[2,'مغامرة'],[3,'دينية'],[4,'ثقافية'],[5,'استجمام'],[6,'عائلية']],
dest:{1:'إسطنبول، تركيا',2:'مكة المكرمة، السعودية',3:'تونس، تونس',4:'دبي، الإمارات',5:'جانت، الجزائر'},
svc:{1:'نقل',2:'فندق',3:'وجبات',4:'مرشد سياحي',5:'تأمين سفر',6:'استقبال من المطار'},
offers:[{id_offer:1,offer_name:'عرض الشتاء',discount_type:'percentage',discount_value:10,is_active:1,end_date:'2027-02-01'},{id_offer:2,offer_name:'خصم العائلات',discount_type:'fixed',discount_value:5000,is_active:1,end_date:'2027-03-01'}],
trips:[
{id:1,img:'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=70',cat:4,dest:1,title:'جولة إسطنبول الثقافية',dep:'2027-01-20',ret:'2027-01-26',price:85000,cap:30,res:22,status:'available',desc:'جولة بين المساجد التاريخية والأسواق والبوسفور.',sv:{1:0,2:18000,3:9000,4:6000},it:['الوصول والاستقبال','آيا صوفيا والسلطان أحمد','رحلة البوسفور']},
{id:2,img:'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=70',cat:3,dest:2,title:'عمرة الشتاء',dep:'2027-02-10',ret:'2027-02-20',price:260000,cap:40,res:40,status:'full',desc:'برنامج عمرة كامل بإقامة قريبة من الحرم.',sv:{1:0,2:0,5:4000},it:['الإحرام والوصول','العمرة','زيارة المدينة المنورة']},
{id:3,img:'https://images.unsplash.com/photo-1590059390492-d54ec4f0b4d6?auto=format&fit=crop&w=800&q=70',cat:5,dest:3,title:'عطلة تونس الهادئة',dep:'2027-03-05',ret:'2027-03-09',price:48000,cap:25,res:9,status:'available',desc:'استجمام على الساحل وزيارة سيدي بوسعيد.',sv:{2:12000,3:6000,6:2500},it:['الوصول','سيدي بوسعيد','يوم حر على الشاطئ']},
{id:4,img:'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=800&q=70',cat:2,dest:5,title:'مغامرة الصحراء في جانت',dep:'2027-04-02',ret:'2027-04-07',price:72000,cap:16,res:5,status:'available',desc:'تخييم ومسارات في طاسيلي ناجر مع مرشد.',sv:{1:0,3:7000,4:5000,5:3000},it:['الوصول إلى جانت','مسار طاسيلي','ليلة تحت النجوم']},
{id:5,img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=70',cat:1,dest:4,title:'دبي في 5 أيام',dep:'2026-09-10',ret:'2026-09-15',price:190000,cap:20,res:20,status:'completed',desc:'برج خليفة والصحراء والمراكز التجارية.',sv:{2:30000},it:['الوصول','برج خليفة','سفاري']}],
bookings:[
{id:1,code:'BK-240118',trip:1,offer:null,n:2,unit:85000,sub:170000,disc:0,total:170000,date:'2026-11-02',status:'confirmed',req:'غرفة مزدوجة',pp:[['محمد','بن علي','1995-04-12','P123456',1],['أمينة','بن علي','1997-08-30','P654321',0]],hist:[['pending','confirmed','تم تأكيد الحجز من الإدارة','2026-11-03']]},
{id:2,code:'BK-240207',trip:4,offer:null,n:1,unit:72000,sub:72000,disc:0,total:72000,date:'2026-12-10',status:'pending',req:'',pp:[['محمد','بن علي','1995-04-12','P123456',1]],hist:[]},
{id:3,code:'BK-230911',trip:5,offer:null,n:1,unit:190000,sub:190000,disc:0,total:190000,date:'2026-07-01',status:'completed',req:'',pp:[['محمد','بن علي','1995-04-12','P123456',1]],hist:[['confirmed','completed','انتهت الرحلة','2026-09-16']]}],
pay:[{id:1,b:1,amt:170000,m:'bank_transfer',st:'completed',ref:'TRX-8841',date:'2026-11-04'},{id:2,b:3,amt:190000,m:'cash',st:'completed',ref:'TRX-7710',date:'2026-07-02'}],
inv:[{no:'INV-1001',b:1,date:'2026-11-02',st:'paid'},{no:'INV-1002',b:2,date:'2026-12-10',st:'unpaid'},{no:'INV-0950',b:3,date:'2026-07-01',st:'paid'}],
notif:[{id:1,t:'booking',title:'تم تأكيد حجزك',msg:'الحجز BK-240118 مؤكد. أكمل الدفع قبل 10 يناير.',read:0,date:'2026-11-03'},{id:2,t:'payment',title:'تم استلام دفعتك',msg:'استلمنا 170,000 د.ج للحجز BK-240118.',read:0,date:'2026-11-04'},{id:3,t:'trip',title:'مقاعد محدودة',msg:'بقيت مقاعد قليلة في عطلة تونس الهادئة.',read:1,date:'2026-12-01'}],
rev:REVIEWS.map(x=>({...x})),cards:[{id:1,brand:'Visa',last4:'4242',holder:'MOHAMED BEN ALI',exp:'08/28',def:true}],fav:[1,3],msgs:[{sub:'استفسار عن التأشيرة',st:'answered',date:'2026-10-20'}]};
const _X={1:['plane','مطار الجزائر الدولي هواري بومدين، الجزائر العاصمة'],2:['plane','مطار قسنطينة محمد بوضياف الدولي، قسنطينة'],3:['bus','المحطة البرية الشرقية، بسكرة'],4:['plane','مطار الجزائر الدولي هواري بومدين، الجزائر العاصمة'],5:['plane','مطار الجزائر الدولي هواري بومدين، الجزائر العاصمة']};D.trips.forEach(t=>{const x=_X[t.id];if(x){t.tr=x[0];t.from=x[1]}});const _T={1:['06:30','04:30','21:15'],2:['09:00','06:00','18:30'],3:['07:45','05:45','20:00'],4:['08:30','06:30','19:00'],5:['02:15','00:15','23:30']};D.trips.forEach(t=>{const x=_T[t.id];if(x){t.depT=x[0];t.meetT=x[1];t.retT=x[2]}});
const _IT={
1:['الوصول والاستقبال|الوصول إلى مطار إسطنبول واستقبالك من المرشد ثم الانتقال إلى الفندق للراحة.|10:00 الوصول واستلام الأمتعة;12:00 النقل إلى الفندق وتسجيل الدخول;17:00 جولة تعريفية قصيرة في محيط الفندق|d|فندق 4 نجوم - السلطان أحمد',
'آيا صوفيا والسلطان أحمد|يوم مخصص لأهم معالم الفترتين البيزنطية والعثمانية.|09:00 زيارة آيا صوفيا;11:30 المسجد الأزرق;14:00 ميدان السباق (هيبودروم);16:00 صهريج البازيليك|bld|فندق 4 نجوم - السلطان أحمد',
'قصر توبكابي والبازار الكبير|اكتشاف قصر السلاطين ثم أجواء الأسواق التقليدية.|09:30 قصر توبكابي;13:00 غداء تقليدي;15:00 البازار الكبير وسوق التوابل|bld|فندق 4 نجوم - السلطان أحمد',
'رحلة البوسفور|جولة بحرية بين قارتين مع إطلالات على القصور والجسور.|10:00 رحلة بحرية في البوسفور;13:30 غداء على الواجهة البحرية;16:00 قصر دولما بهتشة|bld|فندق 4 نجوم - السلطان أحمد',
'الجانب الآسيوي|زيارة أحياء الجانب الآسيوي وأجواء إسطنبول الحديثة.|10:00 حي كاديكوي;13:00 غداء حر;15:30 تلة تشاملجا وإطلالة المدينة|bd|فندق 4 نجوم - السلطان أحمد',
'يوم حر وتسوق|يوم مفتوح للتسوق أو الاستجمام حسب رغبتك.|10:00 ميدان تقسيم وشارع الاستقلال;حر بقية اليوم للتسوق|b|فندق 4 نجوم - السلطان أحمد',
'المغادرة|تناول الإفطار ثم النقل إلى المطار حسب موعد الرحلة.|08:00 الإفطار وتسليم الغرف;10:00 النقل إلى المطار|b|'],
2:['الوصول إلى جدة والتوجه إلى مكة|الاستقبال في المطار والانتقال إلى مكة المكرمة وتجهيز الإحرام.|09:00 الوصول واستقبال الفوج;12:00 النقل إلى مكة;17:00 تسجيل الدخول بالفندق والراحة|d|فندق قريب من الحرم - مكة',
'أداء العمرة|أداء مناسك العمرة مع مرشد ديني.|بعد الظهر الإحرام والتوجه إلى الحرم;طواف وسعي وتقصير مع المرشد|bd|فندق قريب من الحرم - مكة',
'يوم حر للعبادة|أوقات مفتوحة للصلاة والعبادة في الحرم.|يوم مفتوح للعبادة والصلاة في الحرم|bld|فندق قريب من الحرم - مكة',
'زيارة معالم مكة|جولة تعريفية بالمواقع التاريخية.|09:00 جولة في المعالم والمشاعر المقدسة;14:00 عودة للفندق والراحة|bld|فندق قريب من الحرم - مكة',
'يوم حر للعبادة|وقت مفتوح للعبادة أو التسوق.|يوم مفتوح للعبادة|bld|فندق قريب من الحرم - مكة',
'طواف الوداع|إتمام العبادات والتجهيز للانتقال إلى المدينة المنورة.|صباحاً طواف الوداع;14:00 تسليم الغرف|bl|',
'الانتقال إلى المدينة المنورة|السفر إلى المدينة المنورة بالقطار أو الحافلة المريحة.|09:00 الانتقال إلى المدينة;16:00 تسجيل الدخول بالفندق|bd|فندق قريب من المسجد النبوي - المدينة المنورة',
'المسجد النبوي والروضة|زيارة المسجد النبوي والصلاة فيه.|بعد الفجر الصلاة في المسجد النبوي;10:00 زيارة الروضة الشريفة حسب التنظيم|bld|فندق قريب من المسجد النبوي - المدينة المنورة',
'مزارات المدينة|زيارة مسجد قباء وجبل أحد وغيرها.|09:00 مسجد قباء;11:00 جبل أحد وشهداء أحد;16:00 مسجد القبلتين|bld|فندق قريب من المسجد النبوي - المدينة المنورة',
'يوم حر بالمدينة|وقت مفتوح للصلاة والتسوق.|يوم مفتوح للصلاة والتسوق|bld|فندق قريب من المسجد النبوي - المدينة المنورة',
'المغادرة|تسليم الغرف والنقل إلى المطار.|08:00 الإفطار وتسليم الغرف;10:00 النقل إلى المطار|b|'],
3:['الوصول إلى تونس|استقبال في المطار والانتقال إلى الفندق على الساحل.|11:00 الوصول والاستقبال;14:00 تسجيل الدخول;18:00 عشاء ترحيبي|d|فندق ساحلي - الحمامات',
'سيدي بوسعيد وقرطاج|زيارة القرية الزرقاء والمواقع الأثرية.|09:30 سيدي بوسعيد;12:30 غداء مطل على البحر;15:00 آثار قرطاج|bld|فندق ساحلي - الحمامات',
'يوم حر على الشاطئ|يوم كامل للاستجمام والسباحة والأنشطة العائلية.|يوم مفتوح على الشاطئ;17:00 نزهة بالمدينة|bd|فندق ساحلي - الحمامات',
'المدينة العتيقة ومتحف باردو|جولة ثقافية بين الأسواق والتحف.|09:30 متحف باردو;13:00 غداء تونسي;15:00 المدينة العتيقة وسوق الشواشين|bld|فندق ساحلي - الحمامات',
'المغادرة|الإفطار ثم النقل إلى المطار.|08:00 الإفطار وتسليم الغرف;10:00 النقل إلى المطار|b|'],
4:['الوصول إلى جانت|الوصول إلى المطار واستقبال الفريق وتجهيز المعدات.|11:00 الوصول واستقبال المرشد;15:00 تجهيز المعدات والإرشادات;19:00 عشاء|d|نزل في جانت',
'مسار طاسيلي ناجر|مسار تصعيد نحو الهضبة مع مرشد محلي.|07:00 الانطلاق;10:00 بداية المسار;13:00 غداء في الطبيعة|bld|مخيم على الهضبة',
'النقوش الصخرية|زيارة مواقع الرسوم الصخرية القديمة.|08:00 المسار نحو النقوش;11:00 زيارة المواقع;16:00 راحة وشاي تقليدي|bld|مخيم على الهضبة',
'ليلة تحت النجوم|تخييم في الصحراء ومراقبة النجوم.|10:00 النزول من الهضبة;17:00 غروب الشمس;21:00 سهرة تحت النجوم|bld|مخيم صحراوي',
'الكثبان والعودة إلى جانت|جولة بين الكثبان ثم العودة للنزل.|09:00 جولة الكثبان;14:00 العودة إلى جانت|bl|نزل في جانت',
'المغادرة|الإفطار والنقل إلى المطار.|08:00 الإفطار;10:00 النقل إلى المطار|b|'],
5:['الوصول إلى دبي|الاستقبال والانتقال إلى الفندق.|12:00 الوصول;15:00 تسجيل الدخول|d|فندق 4 نجوم - دبي',
'برج خليفة ودبي مول|رؤية أعلى برج في العالم.|10:00 برج خليفة;14:00 دبي مول;19:00 نافورة دبي|bd|فندق 4 نجوم - دبي',
'سفاري الصحراء|مغامرة في الكثبان مع عشاء تقليدي.|15:00 رحلة السفاري;19:00 عشاء في المخيم|bd|فندق 4 نجوم - دبي',
'دبي القديمة|الأسواق التقليدية والعبرة.|09:30 حي الفهيدي;11:30 العبرة;15:00 سوق الذهب|bl|فندق 4 نجوم - دبي',
'يوم حر|وقت مفتوح للتسوق.|يوم مفتوح للتسوق|b|فندق 4 نجوم - دبي',
'المغادرة|النقل إلى المطار.|09:00 تسليم الغرف;11:00 النقل إلى المطار|b|']};
D.trips.forEach(t=>{if(_IT[t.id])t.it=_IT[t.id].map(parseDay)});
D.trips.forEach(t=>(t.it||[]).forEach((x,i,a)=>{const f=x.acts&&x.acts[0]&&x.acts[0].time;if(i==0){x.st=t.depT||'';x.at=t.from||''}else if(f){x.st=f;x.at=i==a.length-1?'الفندق':'أمام الفندق'}}));
TRIPFIX(D);
D.trips.forEach(t=>{t.base=0});
D.clients=[D.client,
{id_client:2,first_name:'سارة',last_name:'مرزوق',email:'sara@mail.com',phone:'0661234567',address:'باتنة',date_of_birth:'1993-02-20',status:'active',created_at:'2026-09-12'},
{id_client:3,first_name:'يوسف',last_name:'بلقاسم',email:'youcef@mail.com',phone:'0770112233',address:'بسكرة',date_of_birth:'1988-11-05',status:'active',created_at:'2026-10-01'},
{id_client:4,first_name:'أمينة',last_name:'كحلي',email:'amina@mail.com',phone:'0550998877',address:'قسنطينة',date_of_birth:'1997-07-14',status:'active',created_at:'2026-10-20'},
{id_client:5,first_name:'ياسين',last_name:'حمدي',email:'yacine@mail.com',phone:'0699001122',address:'سطيف',date_of_birth:'1990-03-30',status:'active',created_at:'2026-12-01'}];
D.client.status='active';D.client.created_at='2026-08-01';
D.cdata={1:{cards:D.cards,fav:D.fav}};delete D.client;delete D.cards;delete D.fav;
const P=(c,n,t)=>[[c,'—','1990-01-01','',1]].concat(Array.from({length:n-1},(_,i)=>['مرافق '+(i+1),'','','',0]));
D.bookings.push(
{id:4,code:'BK-240301',trip:3,offer:null,n:2,unit:48000,sub:96000,disc:0,total:96000,date:'2026-12-15T10:00:00Z',status:'pending',req:'غرفة قرب البحر',pp:[['سارة','مرزوق','1993-02-20','P777001',1],['مرافق','','','',0]],hist:[],cl:2},
{id:5,code:'BK-240302',trip:4,offer:null,n:1,unit:72000,sub:72000,disc:0,total:72000,date:'2026-12-17T09:30:00Z',status:'pending',req:'',pp:[['يوسف','بلقاسم','1988-11-05','P777002',1]],hist:[],cl:3},
{id:6,code:'BK-240303',trip:1,offer:null,n:3,unit:85000,sub:255000,disc:0,total:255000,date:'2026-12-01T12:00:00Z',status:'confirmed',req:'',pp:[['أمينة','كحلي','1997-07-14','P777003',1],['مرافق 1','','','',0],['مرافق 2','','','',0]],hist:[['pending','confirmed','تم تأكيد الحجز من الإدارة','2026-12-02']],cl:4},
{id:7,code:'BK-240304',trip:1,offer:null,n:1,unit:85000,sub:85000,disc:0,total:85000,date:'2026-12-18T16:00:00Z',status:'pending',req:'',pp:[['ياسين','حمدي','1990-03-30','P777004',1]],hist:[],cl:5});
D.bookings.forEach(b=>b.cl=b.cl||1);
D.pay.push({id:3,b:6,cl:4,amt:255000,m:'bank_transfer',st:'completed',ref:'TRX-9001',date:'2026-12-05T10:00:00Z'},{id:4,b:4,cl:2,amt:20000,m:'bank_transfer',st:'pending',ref:'TRX-9102',date:'2026-12-16T10:00:00Z'});
D.pay.forEach(p=>p.cl=p.cl||1);
D.inv.push({no:'INV-1003',b:4,date:'2026-12-15',st:'unpaid',cl:2},{no:'INV-1004',b:5,date:'2026-12-17',st:'unpaid',cl:3},{no:'INV-1005',b:6,date:'2026-12-01',st:'paid',cl:4},{no:'INV-1006',b:7,date:'2026-12-18',st:'unpaid',cl:5});
D.inv.forEach(i=>i.cl=i.cl||1);
D.notif.forEach(x=>x.cl=1);
D.msgs=[{id:1,cl:1,sub:'استفسار عن التأشيرة',body:'ما الوثائق المطلوبة للسفر؟',st:'answered',date:'2026-10-20',reply:'نرسل لك قائمة الوثائق الكاملة بعد تأكيد الحجز.'},
{id:2,cl:3,sub:'خصم للمجموعات',body:'هل يوجد خصم لمجموعة من 8 أشخاص على رحلة جانت؟',st:'new',date:'2026-12-18',reply:''},
{id:3,cl:5,sub:'تغيير موعد الحجز',body:'هل يمكن نقل حجزي إلى رحلة لاحقة؟',st:'new',date:'2026-12-18',reply:''}];
D.rev=REVIEWS.map((x,i)=>({id:i+1,...x}));
D.logs=[];D.wait=[];
D.emps=[{id:1,first_name:'أحمد',last_name:'المشرف',email:'admin@safariyat.dz',phone:'0555000001',role:'admin',status:'active'}];
return D}
const STORE={k:'safariyat_db_v1',
recalc(S){this.holds(S);S.trips.forEach(t=>{t.base=0;const a=S.bookings.filter(b=>b.trip==t.id&&['confirmed','completed'].includes(b.status)).reduce((s,b)=>s+b.n,0);t.held=S.bookings.filter(b=>b.trip==t.id&&b.status=='pending').reduce((s,b)=>s+b.n,0);t.res=a;if(['available','full'].includes(t.status))t.status=t.res>=t.cap?'full':'available'});S.v=2;S.wait=S.wait||[];delete S.plans;this.tick(S)},
get(){let S=null;try{S=JSON.parse(localStorage.getItem(this.k))}catch(e){}if(!S){S=SEED();this.save(S)}else{S.wait=S.wait||[];TRIPFIX(S);let ch=0;if(this.holds(S)||S.v!==2||(S.trips||[]).some(t=>t.base||t.held===undefined)){this.recalc(S);ch=1}if(this.tick(S))ch=1;if((S.emps||[]).length>1){S.emps=[S.emps.find(e=>e.role=='admin')||S.emps[0]];ch=1}if(ch)this.save(S)}return S},
save(S){this.recalc(S);try{localStorage.setItem(this.k,JSON.stringify(S))}catch(e){alert('تعذر الحفظ: مساحة التخزين ممتلئة')}},
reset(){this.save(SEED());location.reload()}};

/* ===== الجلسة والتسجيل والمطابقة (مشتركة بين الزبون والأدمن) =====
   ملاحظة: كلمة المرور هنا مُشفّرة بشكل بسيط للعرض التجريبي فقط (localStorage).
   في النسخة الحقيقية يجب أن يتم التحقق وتجزئة كلمة المرور (bcrypt) في server.py. */
STORE.SK='safariyat_session';
STORE.hash=p=>{try{return btoa(unescape(encodeURIComponent('sf$'+p)))}catch(e){return p}};
STORE.sess=function(){try{return JSON.parse(localStorage.getItem(this.SK))||null}catch(e){return null}};
STORE.sid=function(){const s=this.sess();return s&&s.role=='client'?s.id:null};
STORE.role=function(){const s=this.sess();return s?s.role:null};
STORE.logout=function(){try{localStorage.removeItem(this.SK)}catch(e){}};
STORE.register=function(o){const S=this.get(),em=o.email.trim().toLowerCase();
 if(S.clients.some(c=>String(c.email).toLowerCase()==em)||S.emps.some(e=>String(e.email).toLowerCase()==em))return{err:'هذا البريد مسجّل مسبقاً. سجّل الدخول بدلاً من ذلك.'};
 const now=new Date().toISOString(),id=Math.max(0,...S.clients.map(c=>c.id_client))+1;
 S.clients.push({id_client:id,first_name:o.first_name.trim(),last_name:o.last_name.trim(),email:em,phone:o.phone.trim(),address:o.address||'',date_of_birth:o.date_of_birth||'',pw:this.hash(o.password),status:'active',created_at:now.slice(0,10),prefs:null,is_new:1,adm_new:1});
 S.cdata[id]={cards:[],fav:[]};
 S.notif.unshift({id:Date.now(),cl:id,t:'system',title:'مرحباً بك في '+((S.settings&&S.settings.name)||'سفريات')+' 🎉',msg:'تم إنشاء حسابك. حدّد تفضيلاتك (اليوم، المكان، نوع الرحلة…) لنقترح عليك أنسب الرحلات.',read:0,date:now});
 (S.logs=S.logs||[]).unshift({id:Date.now(),emp:0,act:`تسجيل زبون جديد: ${o.first_name.trim()} ${o.last_name.trim()} (${em})`,date:now});
 this.save(S);localStorage.setItem(this.SK,JSON.stringify({role:'client',id}));return{id}};
STORE.login=function(email,pw){const S=this.get(),em=email.trim().toLowerCase();
 const emp=S.emps.find(e=>String(e.email).toLowerCase()==em);
 if(emp&&emp.pw&&emp.pw!=this.hash(pw))return{err:'كلمة المرور غير صحيحة.'};
  if(emp||/^admin/i.test(em)){localStorage.setItem(this.SK,JSON.stringify({role:'admin',id:emp?emp.id:1}));return{role:'admin'}}
 const c=S.clients.find(x=>String(x.email).toLowerCase()==em);
 if(!c)return{err:'لا يوجد حساب بهذا البريد.'};
 if(c.status=='inactive')return{err:'هذا الحساب موقوف. تواصل مع الإدارة.'};
 if(c.pw&&c.pw!=this.hash(pw))return{err:'كلمة المرور غير صحيحة.'};/* الحسابات التجريبية القديمة بلا كلمة مرور */
 localStorage.setItem(this.SK,JSON.stringify({role:'client',id:c.id_client}));return{role:'client'}};
/* درجة مطابقة رحلة لتفضيلات الزبون: prefs={from,to,dests[],cats[],budget,people,svc[]} */
STORE.match=function(S,p,t){if(!p)return{pct:0,why:[]};let sc=0,mx=0,why=[];
 if(p.dests&&p.dests.length){mx+=3;if(p.dests.includes(t.dest)){sc+=3;why.push('وجهتك المفضلة')}}
 if(p.cats&&p.cats.length){mx+=3;if(p.cats.includes(t.cat)){sc+=3;why.push('نوع رحلتك')}}
 if(p.from||p.to){mx+=3;const a=!p.from||t.dep>=p.from,b=!p.to||t.ret<=p.to;if(a&&b){sc+=3;why.push('ضمن تواريخك')}else if((!p.to||t.dep<=p.to)&&(!p.from||t.ret>=p.from)){sc+=1;why.push('تتقاطع مع تواريخك')}}
 if(p.budget){mx+=2;if(t.price<=p.budget){sc+=2;why.push('ضمن ميزانيتك')}}
 if(p.svc&&p.svc.length){mx+=2;const k=p.svc.filter(s=>t.sv&&t.sv[s]!==undefined).length;sc+=2*k/p.svc.length;if(k)why.push('تشمل '+k+' من خدماتك')}
 if(p.people){if(STORE.left(t)<p.people)return{pct:0,why:[],full:1};mx+=1;sc+=1}
 return{pct:mx?Math.round(sc/mx*100):0,why}};
STORE.suggest=function(S,p,lim){return S.trips.filter(t=>t.status=='available'&&STORE.left(t)>0&&t.dep>=new Date().toISOString().slice(0,10)).map(t=>({t,...STORE.match(S,p,t)})).filter(x=>x.pct>0).sort((a,b)=>b.pct-a.pct||a.t.dep.localeCompare(b.t.dep)).slice(0,lim||3)};

/* ===== قائمة الانتظار + التنبيهات التلقائية =====
   كل شيء هنا يعمل عند كل قراءة/حفظ للمخزن، فتصل التنبيهات للزبون دون أي إجراء يدوي.
   (عند الانتقال للخادم: انقل tick() إلى مهمة مجدولة cron في server.py) */
STORE.fmt=x=>Number(x||0).toLocaleString('fr-FR');
STORE.today=function(){return new Date().toISOString().slice(0,10)};
STORE.addDays=function(ds,k){const t=new Date(ds+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+k);return t.toISOString().slice(0,10)};
STORE.hold=function(S){return Object.assign({h:48,u:24},(S&&S.settings||{}).hold)};
STORE.left=t=>Math.max(0,t.cap-t.res);/* الحجز المؤقت لا يُنقص المقاعد */
STORE.confSeats=(S,tid)=>S.bookings.filter(b=>b.trip==tid&&['confirmed','completed'].includes(b.status)).reduce((a,b)=>a+b.n,0);
/* دور الحجوزات المؤقتة: من أرسل دفعة قيد التحقق أولاً، ثم الأقدم حجزاً.
   ok = يمكنه الدفع الآن · contested = المؤقت أكثر من المقاعد المتبقية */
STORE.queue=function(S,tid){const t=S.trips.find(x=>x.id==tid);if(!t)return{};const free=Math.max(0,t.cap-this.confSeats(S,tid)),sent=b=>S.pay.some(p=>p.b==b.id&&p.st=='pending')?0:1;
 const l=S.bookings.filter(b=>b.trip==tid&&b.status=='pending').sort((a,b)=>sent(a)-sent(b)||String(a.date).localeCompare(String(b.date))||a.id-b.id);
 const contested=l.reduce((a,b)=>a+b.n,0)>free;let rem=free;const q={};l.forEach((b,i)=>{const ok=b.n<=rem;if(ok)rem-=b.n;q[b.id]={pos:i+1,ok,contested,free}});return q};
STORE.q=function(S,b){return this.queue(S,b.trip)[b.id]||{ok:true,contested:false,pos:0,free:0}};
/* محجوب = المقاعد تكفيه لكن من سبقه له الأولوية */
STORE.blocked=function(S,b){const q=this.q(S,b);return !q.ok&&b.n<=q.free};
STORE.until=iso=>new Date(iso).toLocaleString('ar-DZ-u-nu-latn',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
/* هل يوجد حجز مؤقت انتهت مهلته ولا توجد له أي دفعة؟ (للتحديث الدوري للصفحات) */
STORE.due=function(){let S;try{S=JSON.parse(localStorage.getItem(this.k))}catch(e){}const now=new Date().toISOString();return!!S&&S.bookings.some(b=>b.status=='pending'&&!b.blocked&&b.exp<=now&&!S.pay.some(p=>p.b==b.id&&['pending','completed'].includes(p.st)))};
STORE.holds=function(S){let ch=0;const now=new Date(),iso=now.toISOString(),h=this.hold(S);
 (S.bookings||[]).forEach(b=>{if(!['pending','confirmed'].includes(b.status))return;const t=S.trips.find(x=>x.id==b.trip)||{title:'',dep:''},paid=this.paidOf(S,b.id);
  if(b.status=='confirmed'&&paid>=b.total)return;
  if(b.status=='pending'&&!b.exp){let x=new Date(now.getTime()+h.h*36e5);const dp=new Date(t.dep);if(dp>now&&dp<x)x=dp;b.exp=x.toISOString();ch=1}
  const waiting=S.pay.some(p=>p.b==b.id&&p.st=='pending'),i=S.inv.find(x=>x.b==b.id);let to,title,msg,inv;
  if(b.status=='confirmed'){to='pending';delete b.exp;title='أكمل الدفع لتأكيد حجزك';msg=`الحجز ${b.code} لرحلة «${t.title}» لا يتأكد إلا بعد دفع المبلغ كاملاً. المقعد محفوظ لك مؤقتاً.`}
  else if(paid>=b.total&&b.n<=((t.cap||0)-this.confSeats(S,b.trip))){to='confirmed';inv=b.id;title='تم الدفع وتأكد حجزك — فاتورتك جاهزة';msg=`استلمنا المبلغ كاملاً، ومقاعد الحجز ${b.code} لرحلة «${t.title}» مؤكدة. يمكنك عرض الفاتورة وطباعتها.`}
  else if(!waiting&&!paid&&this.confSeats(S,b.trip)>=t.cap){to='expired';title='اكتملت المقاعد — أُلغي الحجز المؤقت';msg=`اكتملت مقاعد رحلة «${t.title}» بالحجوزات المدفوعة، فأُلغي الحجز المؤقت ${b.code}.`}
  else if(b.exp<=iso&&!waiting&&!paid&&!b.blocked&&!this.blocked(S,b)){to='expired';title='انتهت مهلة الدفع';msg=`أُلغي الحجز المؤقت ${b.code} لرحلة «${t.title}» لعدم الدفع في المهلة، وعادت المقاعد متاحة.`}
  else return;
  (b.hist=b.hist||[]).push([b.status,to,title,iso.slice(0,10)]);b.status=to;ch=1;
  if(i)i.st=to=='expired'?'cancelled':paid>=b.total?'paid':paid>0?'partially_paid':'unpaid';
  S.notif.unshift({id:Date.now()+Math.floor(Math.random()*1e5),cl:b.cl,t:'payment',title,msg,inv,read:0,date:iso})});
 /* ترتيب الدور: تنبيه الأول بالتعجيل، ومنح من جاء دوره مهلة جديدة */
 (S.trips||[]).forEach(t=>{const q=this.queue(S,t.id);(S.bookings||[]).forEach(b=>{const x=q[b.id];if(!x||this.paidOf(S,b.id)>=b.total)return;
  const say=(title,msg)=>S.notif.unshift({id:Date.now()+Math.floor(Math.random()*1e5),cl:b.cl,t:'payment',title,msg,read:0,date:iso});
  if(!x.ok&&b.n<=x.free){if(!b.blocked){b.blocked=1;ch=1;say('حجزك في الدور',`الحجز ${b.code} لرحلة «${t.title}»: المقاعد المتبقية لمن حجز قبلك. سنبلغك إذا جاء دورك.`)}return}
  if(b.blocked){delete b.blocked;let e=new Date(now.getTime()+h.u*36e5);const dp=new Date(t.dep);if(dp>now&&dp<e)e=dp;b.exp=e.toISOString();b.urged=1;ch=1;say('جاء دورك — سارع بالدفع',`ادفع المبلغ كاملاً للحجز ${b.code} قبل ${this.until(b.exp)} وإلا يُلغى.`);return}
  if(x.ok&&x.contested&&!b.urged){b.urged=1;ch=1;say('عجّل بالدفع',`المقاعد محدودة في رحلة «${t.title}» ولك الأولوية. ادفع المبلغ كاملاً للحجز ${b.code} قبل ${this.until(b.exp)} وإلا يُلغى ويُقدَّم الشخص التالي.`)}})});
 return ch};
STORE.payState=function(S,b){const p=this.paidOf(S,b.id);return p>=b.total?'paid':p>0?'partially_paid':'unpaid'};
STORE.tripStats=function(S,tid){const r={conf:0,paid:0,partially_paid:0,unpaid:0,pend:0};S.bookings.filter(b=>b.trip==tid).forEach(b=>{if(b.status=='pending')r.pend+=b.n;else if(['confirmed','completed'].includes(b.status)){r.conf+=b.n;r[this.payState(S,b)]+=b.n}});return r};
STORE.paidOf=function(S,bid){return S.pay.filter(p=>p.b==bid&&p.st=='completed').reduce((a,p)=>a+p.amt,0)};
STORE.tick=function(S){let ch=0;const T=this.today(),uid=()=>Date.now()+Math.floor(Math.random()*1e5);
 const note=(cl,t,title,msg)=>{S.notif.unshift({id:uid(),cl,t,title,msg,read:0,date:new Date().toISOString()});ch=1};
 /* قائمة الانتظار: إنهاء الطلبات المنتهية، وربط من حجز فعلاً، وإشعار الأوائل عند توفر مقاعد */
 const wl=S.wait||[];
 wl.forEach(e=>{if(!['waiting','notified'].includes(e.st))return;const t=S.trips.find(x=>x.id==e.trip);
  if(!t||['completed','cancelled'].includes(t.status)||String(t.dep).slice(0,10)<T){e.st='expired';ch=1;return}
  if(S.bookings.some(b=>b.cl==e.cl&&b.trip==e.trip&&String(b.date)>=String(e.date)&&['pending','confirmed'].includes(b.status))){e.st='booked';ch=1}});
 S.trips.forEach(t=>{if(t.status!='available')return;let left=STORE.left(t);if(left<=0)return;
  wl.filter(e=>e.trip==t.id&&e.st=='waiting').sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(e=>{if(e.n<=left){left-=e.n;e.st='notified';e.nd=T;
   note(e.cl,'trip','توفّرت مقاعد في رحلة اهتممت بها',`توفّر ${e.n>1?e.n+' مقاعد':'مقعد'} في رحلة «${t.title}» التي سجّلت في قائمة انتظارها. سارع بالحجز من «تصفح الرحلات» قبل أن تمتلئ من جديد.`)}})});
 return ch};

/* ===== الدفع اليدوي: نقداً، بريدي موب، تحويل BIC ===== */
STORE.METHODS={cash:'نقداً',baridimob:'بريدي موب',bank_transfer:'تحويل بنكي (BIC)'};
/* [المفتاح، التسمية، الطريقة] — يملؤها الأدمن من الإعدادات */
STORE.PAYF=[['holder','اسم صاحب الحساب','all'],['rip','رقم RIP (بريدي موب)','baridimob'],['bank','اسم البنك','bank_transfer'],['rib','رقم الحساب / RIB','bank_transfer'],['bic','رمز BIC / SWIFT (إن وجد)','bank_transfer'],['cash','مكان وتعليمات الدفع نقداً','cash']];
STORE.PST={pending:'قيد المراجعة',completed:'مقبولة',failed:'مرفوضة'};

/* ===== المزامنة مع PostgreSQL عبر server.py ===== */
(function(){
if(!location.protocol.startsWith('http'))return;
const K=STORE.k,R=K+'_rev',local=STORE.save;
const call=(m,body)=>{const x=new XMLHttpRequest();x.open(m,'/api/state',false);x.setRequestHeader('Content-Type','application/json');x.send(body);return x};
let res;try{const x=call('GET');if(x.status!=200)return;res=JSON.parse(x.responseText)}catch(e){return}
let last=res.data?JSON.stringify(res.data):null;
if(last){localStorage.setItem(K,last);localStorage.setItem(R,res.rev)}else localStorage.setItem(R,res.rev);
STORE.save=function(S){
  local.call(this,S);
  const data=JSON.stringify(S);if(data===last)return;
  try{const x=call('PUT','{"rev":'+(+localStorage.getItem(R)||0)+',"data":'+data+'}');
    if(x.status==409){alert('تغيّرت البيانات من جهاز آخر، ستُعاد الصفحة. أعد آخر عملية.');location.reload();return}
    if(x.status!=200)throw 0;
    localStorage.setItem(R,JSON.parse(x.responseText).rev);last=data;
  }catch(e){alert('تعذر الحفظ في قاعدة البيانات')}
};
if(!last)STORE.save(STORE.get());
})();
