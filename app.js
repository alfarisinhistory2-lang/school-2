// school: كل وحدات Firebase في ملف واحد (يُحمَّل بعد classic.js)
import {getApp,initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,signInAnonymously,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDocFromServer,getDocsFromServer,writeBatch,addDoc,setDoc,updateDoc,getDoc,getDocs,query,where,onSnapshot,deleteDoc,orderBy,limit} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
// ===== sync =====
{
// مزامنة البيانات العامة: المشرف ينشرها، وبقية الأجهزة تقرؤها



const app=getApp(),auth=getAuth(app),db=getFirestore(app);
// لا تُنشر كلمات المرور ولا الهواتف ولا بيانات الطلاب
const TF=["id","name","sub","st","app","ph","col","tpl","on","lab"];
const LISTS=["groups","units","times","xs","plans"];
const isAdminNow=()=>!!(S.me&&S.me.role=="admin");
const pick=(o,k)=>Object.fromEntries(k.filter(x=>o[x]!==undefined).map(x=>[x,o[x]]));

function localDocs(){
const d={core:{off:S.off||{},adminPhone:S.adminPhone}};
LISTS.forEach(k=>d.core[k]=S[k]||[]);
S.teachers.forEach(t=>d["t"+t.id]=pick(t,TF));
S.ads.forEach(a=>d["a"+a.id]={...a,vid:false});
return d}

async function publish(){
const btn=document.getElementById("pub");btn.disabled=true;
try{
const old=(await getDocsFromServer(collection(db,"public"))).docs.map(x=>x.id),d=localDocs();
const gone=old.filter(id=>!(id in d));
if(!S.teachers.length&&old.some(id=>id[0]=="t")){alert("غير مسموح: لا يوجد معلمون في هذا الهاتف، والنشر سيحذف المنشورين");return}
if(!confirm("نشر "+S.teachers.length+" معلم و "+S.groups.length+" مجموعة و "+S.ads.length+" إعلان؟"+(gone.length?" وسيُحذف من المنشور "+gone.length+" عنصر.":"")))return;
const b=writeBatch(db);
Object.entries(d).forEach(([id,v])=>b.set(doc(db,"public",id),{json:JSON.stringify(v)}));
gone.forEach(id=>b.delete(doc(db,"public",id)));
await b.commit();alert("تم النشر للطلاب")
}catch(e){alert("تعذر النشر: "+(e.code||e.message))}
finally{btn.disabled=false}}

// يدمج المنشور مع المحلي: العناصر القادمة من السحابة تحمل العلامة _c
function merge(local,cloud,make){
const ids=new Set(cloud.map(x=>x.id));
return local.filter(x=>!x._c&&!ids.has(x.id)).concat(cloud.map(c=>Object.assign({},make?make(c):{},local.find(x=>x.id==c.id),c,{_c:1})))}

async function pull(){
const snap=await getDocsFromServer(collection(db,"public"));
if(snap.empty)return;
let core=null;const ts=[],ads=[];
snap.forEach(x=>{const v=JSON.parse(x.data().json);if(x.id=="core")core=v;else if(x.id[0]=="t")ts.push(v);else if(x.id[0]=="a")ads.push(v)});
if(!core)return;
const before=JSON.stringify(S);
S.teachers=merge(S.teachers,ts,c=>({user:"-"+c.id,pass:String(Math.random()),items:[]}));
S.ads=merge(S.ads,ads);
LISTS.forEach(k=>S[k]=merge(S[k]||[],core[k]||[]));
S.off=core.off;S.adminPhone=core.adminPhone;
if(JSON.stringify(S)!=before){save();render()}}

const draw=window.render;
window.render=function(){
draw();
if(!isAdminNow())return;
if(!S.adm){S.adm=true;save()}
if(S.tab=="admin")document.getElementById("app").insertAdjacentHTML("afterbegin",'<button id="pub" style="width:100%;padding:14px;margin-top:10px">☁️ نشر البيانات للطلاب</button>');
const p=document.getElementById("pub");if(p)p.onclick=publish};
render();

(async()=>{
await auth.authStateReady();
if(auth.currentUser){try{await getDocFromServer(doc(db,"admin","check"));S.adm=true;save()}catch(e){}}
// جهاز المشرف هو مصدر البيانات فلا يُكتب فوقه
if(!S.adm)await pull();
})().catch(e=>console.warn("sync",e.code||e.message));
}
// ===== subscribe =====
{
// طلبات الاشتراك عبر الهواتف: الطالب يرسل، والمعلم يقبل أو يرفض



const app=getApp(),auth=getAuth(app),db=getFirestore(app);
const $=i=>document.getElementById(i),oLogin=window.login,oDraw=window.render,oBk=window.chgBk;
const fail=e=>alert("تعذر التنفيذ: "+(e.code||e.message));

function plans(tid){const a=[];S.groups.filter(g=>g.t==tid).forEach(g=>{
const ks=gUnits(g).map(u=>u.id).concat("book").filter(k=>offer(g,k));
if(!ks.length)a.push({g:g.id,k:"",p:g.price,d:30,n:g.title+" • شهر"});
ks.forEach(k=>{const o=offer(g,k);a.push({g:g.id,k:k,p:o.p,d:o.d,n:g.title+" • "+(k=="book"?"الكتاب كاملاً":U(k).name)})})});return a}

async function form(tid,gid,k){
const t=T(tid),list=plans(tid);if(!list.length){alert("لم يضف المعلم مجموعة للاشتراك بعد");return}
let bank=null;try{bank=(await getDoc(doc(db,"payinfo",String(tid)))).data()}catch(e){}
closeBoard();RC="";const x=me()||{},e=document.createElement("div");e.id="pop";
e.innerHTML='<div class="sheet" style="max-height:88%"><button class="gh" onclick="closeBoard()">✕ إغلاق</button><h2>الاشتراك مع أ. '+esc(t.name)+'</h2>'+
'<select id="sq">'+list.map((o,i)=>'<option value="'+i+'"'+(o.g==gid&&o.k==(k||"")?" selected":"")+'>'+esc(o.n)+' — '+o.p+' ج</option>').join("")+'</select>'+
'<div class="card"><b>١) حوّل المبلغ عبر بنكك</b><br>'+(bank?'الحساب: <b dir="ltr">'+esc(bank.no)+'</b> • '+esc(bank.name)+'<br><button class="gh" style="margin-top:6px" onclick="copyT(\''+esc(bank.no)+'\')">نسخ رقم الحساب</button>':'لم يضف المعلم حساب بنكك بعد، تواصل معه قبل التحويل')+'</div><div class="mu" style="margin:4px 0 8px">٢) اكتب بياناتك ورقم العملية • ٣) صوّر الإشعار وأرسل، وسيُفتح اشتراكك فور قبول المعلم</div>'+
'<input id="sqn" placeholder="اسم الطالب" value="'+esc(x.name||"")+'"><input id="sqp" inputmode="tel" placeholder="رقم الهاتف" value="'+esc(x.phone||"")+'"><input id="sqs" placeholder="اسم المدرسة" value="'+esc(x.school||"")+'">'+
'<input id="sqr" inputmode="numeric" placeholder="رقم العملية (من إشعار بنكك)">'+
'<label class="bkup">🧾 صورة إشعار التحويل<input type="file" accept="image/*" style="display:none" onchange="readRc(this)"></label><div id="rpv"></div><button id="sqb" style="width:100%;margin-top:8px">إرسال للمعلم</button></div>';
document.body.appendChild(e);
$("sqb").onclick=async()=>{
const o=list[+$("sq").value],name=val("sqn"),phone=phoneN(val("sqp")),school=val("sqs"),ref=val("sqr"),btn=$("sqb");
if(ref.length<4){alert("أدخل رقم العملية");return}
if(!name||!school||!/^\d{9,15}$/.test(phone)){alert("أدخل الاسم ورقم هاتف صحيح واسم المدرسة");return}
if(!RC){alert("أضف صورة إشعار التحويل");return}
btn.disabled=true;
try{const u=auth.currentUser||(await signInAnonymously(auth)).user;
await addDoc(collection(db,"requests"),{tid:tid,uid:u.uid,name,phone,school,ref,g:o.g,unit:o.k,price:o.p,days:o.d,plan:o.n,rcpt:RC,status:"review",at:Date.now()});
RC="";closeBoard();alert("تم إرسال طلبك للمعلم. يُفتح اشتراكك بعد قبوله");mine()}
catch(e){btn.disabled=false;fail(e)}}}

// حالة طلبات هذا الهاتف، والمقبول منها يفتح الاشتراك
let status=[];
let watching="";
async function mine(){
await auth.authStateReady();const u=auth.currentUser;if(!u||watching==u.uid)return;watching=u.uid;
// استماع مباشر: يدخل الطالب لحظة قبول المعلم
onSnapshot(query(collection(db,"requests"),where("uid","==",u.uid)),apply,e=>{watching="";console.warn("sub",e.code)})}
function apply(s){
status=s.docs.map(d=>({rid:d.id,...d.data()}));let opened=null;
status.filter(r=>r.status=="active").forEach(r=>{
if(S.subs.some(z=>z.rid==r.rid))return;
let x=me();if(!x){x={id:Date.now()%1e9,name:r.name,phone:r.phone,school:r.school,salt:"",h:""};S.students.push(x);S.sid=x.id}
S.subs.push({id:Date.now()%1e9,rid:r.rid,sid:x.id,g:r.g,t:r.tid,name:r.name,phone:r.phone,unit:r.unit||undefined,price:r.price,days:r.days,st:"active",exp:r.exp,paid:r.price});opened=r.tid});
if(opened&&!tmode()){save();closeBoard();S.tab="teachers";S.pt=opened;S.run=null;render();alert("تم تفعيل اشتراكك")}
else{if(opened)save();if(!document.getElementById("pop")&&S.tab=="teachers")render()}}

async function inbox(t){
const box=$("rq");await auth.authStateReady();
if(!auth.currentUser||auth.currentUser.isAnonymous){box.innerHTML='<div class="card mu">لرؤية طلبات الهواتف: اخرج، ثم ادخل كمعلم ببريد المعلم وكلمة مروره</div>';return}
try{const s=await getDocs(query(collection(db,"requests"),where("tid","==",t.id)));
const list=s.docs.map(d=>({rid:d.id,...d.data()})).filter(r=>r.status=="review");
if(!box.isConnected)return;
box.innerHTML='<h2>طلبات جديدة ('+list.length+')</h2>'+list.map((r,i)=>'<div class="card"><b>'+esc(r.name)+'</b><div class="mu">'+esc(r.phone)+' • '+esc(r.school)+'<br>رقم العملية: <b dir="ltr">'+esc(r.ref||"-")+'</b><br>'+esc(r.plan)+' • '+r.price+' ج</div><img alt="الإشعار" style="width:100%;border-radius:10px;margin:8px 0" src="'+(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(r.rcpt)?r.rcpt:"")+'"><div class="row"><button data-i="'+i+'" data-a="1">قبول وإضافة</button><button class="pk" data-i="'+i+'" data-a="0">رفض</button></div></div>').join("");
box.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>decide(t,list[b.dataset.i],b.dataset.a=="1"))}
catch(e){box.innerHTML='<div class="card mu">تعذر تحميل الطلبات: '+esc(e.code||e.message)+'</div>'}}

async function decide(t,r,ok){
if(!confirm(ok?"هل وصل المبلغ إلى حسابك؟ سيُفعّل اشتراك "+r.name:"رفض طلب "+r.name+"؟"))return;
const exp=Date.now()+r.days*864e5;
try{
if(ok&&r.ref){const q=await getDocs(query(collection(db,"requests"),where("tid","==",t.id)));
if(q.docs.some(d=>d.id!=r.rid&&d.data().ref==r.ref&&d.data().status=="active")){alert("غير مقبول: رقم العملية فُعّل به اشتراك سابق");return}}
if(ok)await setDoc(doc(db,"access",r.uid+"_"+t.id),{tid:t.id,u:{[r.unit?String(r.unit):"book"]:exp}},{merge:true});
await updateDoc(doc(db,"requests",r.rid),ok?{status:"active",exp,rcpt:""}:{status:"rejected",rcpt:""})}catch(e){return fail(e)}
if(ok){S.subs.push({id:Date.now()%1e9,rid:r.rid,g:r.g,t:t.id,name:r.name,phone:r.phone,unit:r.unit||undefined,price:r.price,days:r.days,st:"active",exp,paid:r.price});save()}
render()}

async function link(){
const tid=+$("lkt").value,email=val("lke"),pw=$("lkp").value;
if(!email||pw.length<8){alert("أدخل بريد المعلم وكلمة مرور من 8 أحرف أو أكثر");return}
const second=initializeApp(app.options,"staff"+Date.now()),a=getAuth(second);
try{const u=(await createUserWithEmailAndPassword(a,email,pw)).user;await setDoc(doc(db,"staff",u.uid),{tid});alert("تم إنشاء حساب المعلم")}
catch(e){fail(e)}finally{signOut(a).catch(()=>{})}}

window.subReq=(gid,k)=>{const g=S.groups.find(z=>z.id==gid);if(g)form(g.t,gid,k)};
window.login=async r=>{
const em=r=="teacher"?val("lu"):"";if(!em.includes("@"))return oLogin(r);
try{const u=(await signInWithEmailAndPassword(auth,em,$("lp").value)).user;
const s=(await getDoc(doc(db,"staff",u.uid))).data();
if(s&&!T(s.tid)){try{const p=(await getDoc(doc(db,"public","t"+s.tid))).data();if(p)S.teachers.push({user:"-"+s.tid,pass:String(Math.random()),items:[],...JSON.parse(p.json),_c:1})}catch(e){}}
const t=s&&T(s.tid);
if(!t||!t.on){await signOut(auth);alert("غير مسموح: الحساب غير مربوط بمعلم منشور");return}
S.me={role:"teacher",id:t.id};S.tid=t.id;S.tab="t_home";save();sfx("fan");render()}catch(e){alert("البريد أو كلمة المرور غير صحيحة")}};
window.chgBk=()=>{oBk();const t=T(S.me.id);if(t.bk)setDoc(doc(db,"payinfo",String(t.id)),t.bk,{merge:true}).then(()=>alert("ظهر حسابك للطلاب"),fail)};
window.render=()=>{
oDraw();const el=$("app");
if(tmode()){if(S.tab=="t_subs"){el.insertAdjacentHTML("afterbegin",'<div id="rq"><div class="card mu">جارٍ تحميل الطلبات…</div></div>');inbox(T(S.me.id))}return}
if(S.tab=="teachers"&&S.pt&&T(S.pt)&&!S.run){
const list=status.filter(r=>r.tid==S.pt&&r.status!="active");
el.insertAdjacentHTML("afterbegin",'<button id="subn" style="width:100%;padding:14px;margin-top:8px">💳 اشترك مع المعلم</button>'+list.map(r=>'<div class="card mu">'+esc(r.plan)+': '+(r.status=="review"?"طلبك قيد المراجعة":"رُفض الطلب، تواصل مع المعلم")+'</div>').join(""));
$("subn").onclick=()=>form(S.pt)}
if(S.tab=="admin"&&S.at=="tc"&&S.me&&S.me.role=="admin"){
el.insertAdjacentHTML("beforeend",'<h2>حساب دخول للمعلم من هاتفه</h2><div class="card"><select id="lkt">'+S.teachers.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join("")+'</select><input id="lke" type="email" placeholder="بريد المعلم"><input id="lkp" type="password" placeholder="كلمة مرور (8 أحرف أو أكثر)"><button id="lkb" style="width:100%">إنشاء الحساب</button></div>');
$("lkb").onclick=link;
el.insertAdjacentHTML("beforeend",'<h2>حساب بنكك للمعلم</h2><div class="card"><select id="bkt2">'+S.teachers.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join("")+'</select><input id="bkn" inputmode="numeric" placeholder="رقم الحساب"><input id="bkm" placeholder="اسم صاحب الحساب"><button id="bkb" style="width:100%">حفظ الحساب</button></div>');
$("bkb").onclick=()=>{const no=val("bkn"),name=val("bkm");if(!no||!name){alert("أدخل رقم الحساب واسم صاحبه");return}
setDoc(doc(db,"payinfo",val("bkt2")),{no,name},{merge:true}).then(()=>alert("تم الحفظ، ويظهر للطلاب الآن"),fail)}}};
render();mine().catch(e=>console.warn("sub",e.code||e.message));
}
// ===== content =====
{
// محتوى المعلم: ينشره من هاتفه، ويقرأ المشترك ما يحق له فقط



const app=getApp(),auth=getAuth(app),db=getFirestore(app),oDraw=window.render;
const signed=()=>auth.currentUser&&!auth.currentUser.isAnonymous;
const lid=(tid,k)=>tid+"_"+k;

async function publish(){
const t=T(S.me.id),btn=document.getElementById("cpub");
if(!signed()){alert("غير ممكن: ادخل كمعلم ببريدك أولاً");return}
btn.disabled=true;
try{
const units=S.units.filter(u=>u.st==t.st&&u.sub==t.sub),lsn=t.lsn||{},list=[];
units.forEach(u=>u.lessons.forEach(l=>{const k=u.id+"_"+l.id,d=lsn[k];if(d&&d.pub&&!d._c)list.push({k,d,unit:String(u.id)})}));
const old=(await getDoc(doc(db,"content",String(t.id)))).data(),oldKeys=old?JSON.parse(old.json).lessons.map(x=>x.k):[];
if(!list.length&&oldKeys.length&&!confirm("لا توجد دروس منشورة في هذا الهاتف. هل تحذف المنشور للطلاب؟"))return;
for(const x of list){const z=(t.qz||[]).find(q=>q.les==x.k&&q.on&&q.q.length);
await setDoc(doc(db,"lessons",lid(t.id,x.k)),{tid:t.id,unit:x.unit,free:!!x.d.free,json:JSON.stringify({points:x.d.points||"",tools:x.d.tools||null,vkey:x.d.vkey||"",vurl:x.d.vurl||"",qz:z||null})})}
for(const k of oldKeys)if(!list.some(x=>x.k==k))await deleteDoc(doc(db,"lessons",lid(t.id,k)));
await setDoc(doc(db,"content",String(t.id)),{json:JSON.stringify({units,lessons:list.map(x=>({k:x.k,free:!!x.d.free,hv:!!x.d.vkey})),groups:S.groups.filter(g=>g.t==t.id),times:(S.times||[]).filter(z=>S.groups.some(g=>g.id==z.g&&g.t==t.id))})});
await grant(t.id);alert("تم نشر "+list.length+" درس للطلاب")
}catch(e){alert("تعذر النشر: "+(e.code||e.message))}
finally{btn.disabled=false}}

// يمنح كل مشترك مقبول حق قراءة وحدته حتى نهاية المدة
async function grant(tid){
const s=await getDocs(query(collection(db,"requests"),where("tid","==",tid))),m={};
s.forEach(d=>{const r=d.data();if(r.status!="active"||!(r.exp>Date.now()))return;
const u=m[r.uid]||(m[r.uid]={}),k=r.unit?String(r.unit):"book";u[k]=Math.max(u[k]||0,r.exp)});
for(const uid in m)await setDoc(doc(db,"access",uid+"_"+tid),{tid,u:m[uid]})}

const upsert=(list,x)=>{const i=list.findIndex(y=>y.id==x.id);if(i<0)list.push({...x,_c:1});else if(list[i]._c)list[i]={...x,_c:1}};
async function pull(tid){
await auth.authStateReady();
const snap=(await getDoc(doc(db,"content",String(tid)))).data(),t=T(tid);if(!snap||!t)return;
const c=JSON.parse(snap.json);t.lsn=t.lsn||{};t.qz=t.qz||[];
c.units.forEach(u=>upsert(S.units,u));
c.groups.forEach(g=>{const i=S.groups.findIndex(y=>y.id==g.id);if(i<0)S.groups.push({...g,_c:1});else S.groups[i].cfg=g.cfg});
c.times.forEach(z=>upsert(S.times,z));
Object.keys(t.lsn).forEach(k=>{if(t.lsn[k]._c&&!c.lessons.some(x=>x.k==k))delete t.lsn[k]});
t.qz=t.qz.filter(z=>!z._c);
for(const x of c.lessons){
if(t.lsn[x.k]&&!t.lsn[x.k]._c)continue;
const d=t.lsn[x.k]={points:"",aud:"",pub:true,free:x.free,hv:x.hv,_c:1};
if(!x.free&&!(auth.currentUser&&acc(t,x.k,false)))continue;
try{const v=(await getDoc(doc(db,"lessons",lid(tid,x.k)))).data();if(!v)continue;const j=JSON.parse(v.json);d.points=j.points;d.tools=j.tools;d.hv=!!j.vkey;d.vurl=j.vurl||"";if(j.qz)t.qz.push({...j.qz,_c:1})}catch(e){console.warn("lesson",e.code)}}
save();render()}

const seen={};let busy=false;
window.render=()=>{
oDraw();
if(tmode()){
if(S.tab=="t_lesson"){document.getElementById("app").insertAdjacentHTML("afterbegin",'<button id="cpub" style="width:100%;padding:14px;margin-top:8px">☁️ نشر الدروس للطلاب</button>');document.getElementById("cpub").onclick=publish}
if(S.tab=="t_subs"&&signed()&&!busy){busy=true;grant(S.me.id).catch(e=>console.warn("grant",e.code)).finally(()=>busy=false)}
return}
if(S.tab=="teachers"&&S.pt&&!S.run){const key=S.pt+":"+S.subs.filter(x=>x.sid==S.sid&&x.t==S.pt&&sst(x)=="a").length;
if(!seen[key]){seen[key]=1;pull(S.pt).catch(e=>{delete seen[key];console.warn("content",e.code||e.message)})}}};
render();
}
// ===== join =====
{
// طلب انضمام المعلم: حساب المشرف، اختيار الباقة، وإشعار التحويل



const app=getApp(),auth=getAuth(app),db=getFirestore(app),oDraw=window.render;
const $=i=>document.getElementById(i),bankRef=()=>doc(db,"payinfo","admin");
const fail=e=>alert("تعذر التنفيذ: "+(e.code||e.message));
const money=n=>Number(n).toLocaleString("en");
async function showBank(id){
let b=null;try{b=(await getDoc(bankRef())).data()}catch(e){}
const el=$(id);if(el)el.innerHTML=b?'حساب بنكك: <b dir="ltr">'+esc(b.no)+'</b><br>'+esc(b.name):'لم يُضف حساب المنصة بعد'}

function form(box){
box.innerHTML='<b>باقة الاشتراك</b><select id="jpl" style="margin-top:8px">'+(S.plans.map(p=>'<option value="'+p.id+'">'+esc(p.n)+' — '+money(p.price)+' ج / '+p.m+' شهر</option>').join("")||'<option value="">لا توجد باقات بعد</option>')+'</select>'+
'<div class="card" id="jbank">جارٍ تحميل رقم الحساب…</div>'+
'<input id="jn" placeholder="اسمك الكامل"><input id="jp" inputmode="tel" placeholder="رقم الهاتف"><input id="je" type="email" placeholder="البريد الإلكتروني (ستدخل به)"><input id="jw" type="password" placeholder="كلمة المرور التي تختارها (8 أحرف أو أكثر)">'+
'<select id="jg" onchange="jfill()">'+STAGES.map(s=>'<option value="'+s.k+'">'+s.n+'</option>').join("")+'</select><select id="js"></select>'+
'<label class="bkup">🧾 صورة إشعار التحويل<input type="file" accept="image/*" style="display:none" onchange="readRc(this)"></label><div id="rpv"></div><button id="jb" style="width:100%;margin-top:8px">إرسال طلب الانضمام</button>';
RC="";jfill();showBank("jbank");$("jb").onclick=send}

async function send(){
const p=S.plans.find(x=>x.id==$("jpl").value),name=val("jn"),phone=phoneN(val("jp")),email=val("je").toLowerCase(),pw=$("jw").value,btn=$("jb");
if(!p){alert("لا توجد باقة متاحة، تواصل مع إدارة المنصة");return}
if(!name||!/^\d{9,15}$/.test(phone)||!/^\S+@\S+\.\S+$/.test(email)){alert("أدخل الاسم ورقم هاتف وبريداً صحيحين");return}
if(pw.length<8){alert("كلمة المرور 8 أحرف أو أكثر");return}
if(!RC){alert("أضف صورة إشعار التحويل");return}
btn.disabled=true;
try{const u=(await createUserWithEmailAndPassword(auth,email,pw)).user;
await addDoc(collection(db,"joins"),{uid:u.uid,name,phone,email,st:val("jg"),sub:val("js"),plan:p.n,price:p.price,m:p.m,rcpt:RC,status:"review",at:Date.now()});
RC="";await signOut(auth);alert("تم إرسال طلبك. بعد قبول المشرف ادخل ببريدك وكلمة المرور التي اخترتها");go("home")}
catch(e){btn.disabled=false;e.code=="auth/email-already-in-use"?alert("هذا البريد مسجل مسبقاً، استخدم بريداً آخر"):fail(e)}}

async function inbox(){
const box=$("jin");
try{const s=await getDocs(query(collection(db,"joins"),where("status","==","review")));
const list=s.docs.map(d=>({id:d.id,...d.data()}));if(!box.isConnected)return;
box.innerHTML='<h2>طلبات من الهواتف ('+list.length+')</h2>'+list.map((r,i)=>'<div class="card"><b>'+esc(r.name)+'</b><div class="mu">'+esc(r.sub)+' • '+esc(r.phone)+' • '+esc(r.email)+'<br>'+esc(r.plan)+' • '+money(r.price)+' ج</div><img alt="الإشعار" style="width:100%;border-radius:10px;margin:8px 0" src="'+(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(r.rcpt)?r.rcpt:"")+'"><div class="row"><button data-i="'+i+'" data-a="1">قبول وتفعيل</button><button class="pk" data-i="'+i+'" data-a="0">رفض</button></div></div>').join("");
box.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>decide(list[b.dataset.i],b.dataset.a=="1",b))}
catch(e){box.innerHTML='<div class="card mu">تعذر تحميل الطلبات: '+esc(e.code||e.message)+'</div>'}}

async function decide(r,ok,btn){
if(!confirm(ok?"هل وصل المبلغ؟ سيدخل "+r.name+" مباشرة ببريده وكلمة مروره":"رفض طلب "+r.name+"؟"))return;
btn.disabled=true;
try{
if(!ok){await updateDoc(doc(db,"joins",r.id),{status:"rejected",rcpt:""});render();return}
const id=Date.now()%1e9;
const T0={id,name:r.name,sub:r.sub,st:r.st,user:"t"+String(id).slice(-4),pass:String(Math.floor(1000+Math.random()*9000)),on:true,items:[],app:r.name,ph:"",phone:r.phone,email:r.email,plan:r.plan,exp:Date.now()+r.m*30*864e5};S.teachers.push(T0);
await setDoc(doc(db,"staff",r.uid),{tid:id});
await setDoc(doc(db,"public","t"+id),{json:JSON.stringify({id,name:T0.name,sub:T0.sub,st:T0.st,app:T0.app,ph:"",on:true})});
S.pay.push({t:id,plan:r.plan,price:r.price,d:Date.now()});save();
await updateDoc(doc(db,"joins",r.id),{status:"active",rcpt:""});
alert("تم التفعيل. يدخل المعلم الآن ببريده وكلمة مروره");render()
}catch(e){btn.disabled=false;e.code=="auth/email-already-in-use"?alert("غير ممكن: البريد مستخدم في حساب آخر"):fail(e)}}

window.render=()=>{
oDraw();
if(S.tab=="join"&&$("jn"))form($("jn").closest(".card"));
if(S.tab=="admin"&&S.at=="rq"&&S.me&&S.me.role=="admin"){
$("app").insertAdjacentHTML("beforeend",'<h2>حساب المنصة للدفع</h2><div class="card"><div id="abank" class="mu"></div><input id="abn" inputmode="numeric" placeholder="رقم حساب بنكك" style="margin-top:8px"><input id="abm" placeholder="اسم صاحب الحساب"><button id="abs" style="width:100%">حفظ الحساب</button></div><div id="jin"><div class="card mu">جارٍ تحميل الطلبات…</div></div>');
$("abs").onclick=()=>{const no=val("abn"),name=val("abm");if(!no||!name){alert("أدخل رقم الحساب واسم صاحبه");return}setDoc(bankRef(),{no,name}).then(()=>{alert("تم حفظ الحساب");showBank("abank")},fail)};
showBank("abank");inbox()}};
render();
}
// ===== bio =====
{
// نبذة مختصرة عن المعلم: يكتبها في «حسابي» وتظهر للطلاب في صفحته



const app=getApp(),auth=getAuth(app),db=getFirestore(app),draw=window.render,bios={};
const $=i=>document.getElementById(i);
async function loadBio(id){
if(id in bios)return;bios[id]="";
try{const d=(await getDoc(doc(db,"payinfo",String(id)))).data();bios[id]=(d&&d.bio)||"";if(bios[id])render()}catch(e){delete bios[id]}}
function card(text){return '<div class="card" style="line-height:1.9"><b>نبذة عن المعلم</b><div style="white-space:pre-wrap;margin-top:6px">'+esc(text)+'</div></div>'}
window.saveBio=async function(){
const t=T(S.me.id),v=$("bio").value.trim().slice(0,300);t.bio=v;save();
await auth.authStateReady();
if(!auth.currentUser||auth.currentUser.isAnonymous){alert("حُفظت على هذا الهاتف. ادخل ببريدك وكلمة مرورك لتظهر للطلاب");return}
try{await setDoc(doc(db,"payinfo",String(t.id)),{bio:v},{merge:true});alert("تم الحفظ، وتظهر الآن للطلاب")}catch(e){alert("تعذر النشر: "+(e.code||e.message))}};
window.render=function(){
draw();const tc=document.querySelector("#app .tc");if(!tc)return;
if(tmode()){if(S.tab=="t_me"){const t=T(S.me.id);
tc.insertAdjacentHTML("afterend",'<div class="card"><b>نبذة مختصرة عنك</b><div class="mu" style="margin:4px 0 8px">سطران أو ثلاثة: خبرتك، وما يميّز شرحك. حتى 300 حرف</div><textarea id="bio" rows="4" maxlength="300" style="width:100%;font:inherit;color:var(--tx);background:transparent;border:1.5px solid var(--ac);border-radius:12px;padding:10px;margin-bottom:8px">'+esc(t.bio||"")+'</textarea><button style="width:100%" onclick="saveBio()">حفظ النبذة</button></div>')}return}
if(S.tab=="teachers"&&S.pt&&T(S.pt)){const id=S.pt;loadBio(id);if(bios[id])tc.insertAdjacentHTML("afterend",card(bios[id]))}};
render();
}
// ===== teacher-ui =====
{
// الشاشة الرئيسية للمعلم: ما يحتاج قراره اليوم



const app=getApp(),auth=getAuth(app),db=getFirestore(app),draw=window.render;
TT.length=0;[["t_home","🏠","الرئيسية"],["t_lesson","📖","الدروس"],["t_subs","💳","الطلاب"],["t_me","👤","حسابي"]].forEach(x=>TT.push(x));
const big=(n,t,d,b,f,pri)=>'<div class="card"'+(pri?' style="border-color:var(--ac)"':'')+'><div style="font-size:18px;font-weight:700">'+n+t+'</div><div class="mu" style="margin:4px 0 8px">'+d+'</div><button class="'+(pri?"":"gh")+'" style="width:100%;min-height:48px" onclick="'+f+'">'+b+'</button></div>';
window.tHome=function(t){
const lsn=t.lsn||{},list=[];S.units.forEach(u=>{if(u.st==t.st&&u.sub==t.sub)u.lessons.forEach(l=>list.push(u.id+"_"+l.id))});
const pub=list.filter(k=>lsn[k]&&lsn[k].pub).length,draft=list.filter(k=>lsn[k]&&!lsn[k].pub).length;
const act=S.subs.filter(s=>s.t==t.id&&sst(s)=="a"),paid=act.reduce((a,s)=>a+(s.paid||0),0);
return bannerHtml("teacher")+tcard(t,true)+'<h2>يحتاج قرارك اليوم</h2><div id="pc">'+big("","طلبات الاشتراك الجديدة","جارٍ التحقق…","راجع الطلبات","go('t_subs')",true)+'</div>'+
(list.length?big(draft+" ","دروس لم تُنشر بعد",draft?"جهّزها وانشرها ليراها المشتركون":"كل دروسك المجهزة منشورة","أكمل الدروس","go('t_lesson')",false):big("","لا توجد دروس بعد","ارفع كتاب المادة لتظهر الوحدات والدروس","رفع كتاب المادة","go('t_book')",true))+
'<h2>ملخصك</h2><div class="grid" style="grid-template-columns:repeat(3,1fr)">'+stc(act.length,"مشتركون")+stc(pub,"دروس منشورة")+stc(paid.toLocaleString("en"),"إجمالي المدفوع")+'</div>'+
'<div class="row" style="margin-top:10px;gap:8px"><button class="gh" style="flex:1" onclick="go(\'t_book\')">📕 رفع كتاب</button><button class="gh" style="flex:1" onclick="go(\'t_groups\')">👥 الخطط والأسعار</button></div>'};
async function count(t){
await auth.authStateReady();const el=document.getElementById("pc");if(!el)return;
if(!auth.currentUser||auth.currentUser.isAnonymous){el.innerHTML=big("","طلبات الاشتراك","لرؤية طلبات الهواتف ادخل ببريدك وكلمة مرورك","افتح الطلاب","go('t_subs')",false);return}
try{const s=await getDocs(query(collection(db,"requests"),where("tid","==",t.id)));const n=s.docs.filter(d=>d.data().status=="review").length;
if(el.isConnected)el.innerHTML=big(n+" ","طلبات اشتراك جديدة",n?"بانتظار مراجعة إشعار التحويل":"لا توجد طلبات الآن","راجع الطلبات","go('t_subs')",n>0)}
catch(e){el.innerHTML=big("","طلبات الاشتراك","تعذر التحقق الآن","افتح الطلاب","go('t_subs')",false)}}
window.render=function(){draw();
if(!tmode()||S.tab!="t_home")return;
document.querySelectorAll("#app > button").forEach(b=>{if((b.getAttribute("onclick")||"").indexOf("t_lesson")>0)b.remove()});
count(T(S.me.id))};
render();
}
// ===== media =====
{
// فيديو الدرس السحابي: رفع من هاتف المعلم، ومشاهدة المشترك


const API="https://school-media.onrender.com"; // رابط خادم school-media بعد نشره على Render
const auth=getAuth(getApp()),MAX=300*1048576;
const oT=window.TOOLS_T,oS=window.TOOLS_S;
let cur=null;
const card2=(t,d,b)=>'<div class="card"><b>'+t+'</b><div class="mu" style="margin:4px 0 8px">'+d+'</div>'+b+'</div>';
const card=(t,d,b,f)=>'<div class="card"><b>'+t+'</b><div class="mu" style="margin:4px 0 8px" id="vst">'+d+'</div>'+b+'</div>';
async function token(){await auth.authStateReady();const u=auth.currentUser;if(!u)throw new Error("login");return u.getIdToken()}
async function call(path,body){
const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await token()},body:JSON.stringify(body)});
const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||("http "+r.status));return j}
window.TOOLS_T=function(t,key,d){cur=key;
return (oT?oT(t,key,d):"")+card2("🔗 رابط فيديو (يعمل الآن)","ارفع الفيديو على يوتيوب «غير مدرج» أو درايف، والصق رابطه هنا",'<input id="vlk" dir="ltr" placeholder="https://..." value="'+esc(d.vurl||"")+'"><button style="width:100%" onclick="MEDIA.link()">حفظ الرابط</button>')+card("☁️ فيديو الدرس للطلاب",d.vkey?"مرفوع ✓ (يظهر للمشتركين بعد نشر الدرس)":"لا يوجد. الحد 300 ميجابايت، ويُفضّل فيديو قصير مضغوط",
'<label class="bkup">'+(d.vkey?"استبدال الفيديو":"رفع من الهاتف")+'<input type="file" accept="video/*" style="display:none" onchange="MEDIA.up(this)"></label>')};
window.TOOLS_S=function(t,key,d){
return (oS?oS(t,key,d):"")+(d.vurl?'<div class="card row"><b>🎬 فيديو الشرح</b><button onclick="MEDIA.play(\''+esc(d.vurl).replace(/'/g,"%27")+'\')">شاهد</button></div>':"")+(d.hv?'<div class="card row"><b>🎬 فيديو الشرح</b><button onclick="MEDIA.watch('+t.id+',\''+key+'\')">شاهد</button></div>':"")};
window.MEDIA={
link:function(){var t=T(S.me.id),k=cur,v=document.getElementById("vlk").value.trim();
if(v&&!/^https:\/\//i.test(v)){alert("اكتب رابطاً صحيحاً يبدأ بـ https://");return}
t.lsn[k].vurl=v;save();alert(v?"تم حفظ الرابط. اضغط «نشر الدرس» ثم «نشر الدروس للطلاب»":"حُذف الرابط");render()},
play:function(u){closeBoard();var y=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/),g=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/),src=y?"https://www.youtube.com/embed/"+y[1]:g?"https://drive.google.com/file/d/"+g[1]+"/preview":"";
if(!src){window.open(u,"_blank")||(location.href=u);return}
var e=document.createElement("div");e.id="pop";e.innerHTML='<div class="sheet"><button class="gh" onclick="closeBoard()">✕ إغلاق</button><div style="position:relative;padding-top:56.25%;margin-top:8px"><iframe src="'+src+'" allow="autoplay; encrypted-media; fullscreen" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:12px;background:#000"></iframe></div></div>';
e.onclick=function(ev){if(ev.target==e)closeBoard()};document.body.appendChild(e)},
up:async function(inp){
const f=inp.files[0],t=T(S.me.id),k=cur,st=document.getElementById("vst");if(!f||!k)return;
if(!/^video\//.test(f.type)||f.size>MAX){alert("اختر فيديو أقل من 300 ميجابايت");return}
try{
st.textContent="جارٍ التحضير…";
const j=await call("/upload-url",{type:f.type,size:f.size});
await new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open("PUT",j.url);x.setRequestHeader("Content-Type",f.type);
x.upload.onprogress=e=>{if(e.lengthComputable)st.textContent="جارٍ الرفع "+Math.round(e.loaded/e.total*100)+"٪"};
x.onload=()=>x.status<300?ok():no(new Error("put "+x.status));x.onerror=()=>no(new Error("network"));x.send(f)});
t.lsn[k].vkey=j.key;save();alert("تم الرفع. اضغط «نشر الدرس» ثم «نشر الدروس للطلاب»");render()
}catch(e){st.textContent="فشل الرفع";alert(e.message=="login"?"ادخل ببريدك وكلمة مرورك أولاً":e.message=="not-teacher"?"حسابك غير مربوط بمعلم":"تعذر الرفع: "+e.message)}},
watch:async function(tid,k){
try{const j=await call("/watch-url",{tid:tid,lk:k});closeBoard();
const e=document.createElement("div");e.id="pop";
e.innerHTML='<div class="sheet"><button class="gh" onclick="closeBoard()">✕ إغلاق</button><video controls autoplay playsinline controlsList="nodownload" disablePictureInPicture oncontextmenu="return false" style="width:100%;border-radius:12px;margin-top:8px;background:#000"></video></div>';
document.body.appendChild(e);e.querySelector("video").src=j.url}
catch(e){alert(e.message=="no-access"?"الفيديو للمشتركين الفعّالين في هذه الوحدة":"تعذر التشغيل: "+e.message)}}};
render();
}
// ===== notify =====
{
// جرس التنبيهات: للمعلم والطالب والمشرف، من البيانات الموجودة دون قواعد جديدة



const auth=getAuth(getApp()),db=getFirestore(getApp()),draw=window.render,DAY=864e5;
S.nseen=S.nseen||{};S.nfirst=S.nfirst||{};
let live={},stop=[],role="",anns=[];
const $=i=>document.getElementById(i);
function items(){
const a=[];
Object.values(live).forEach(x=>a.push(x));
anns.forEach(n=>{if(Date.now()-n.at>14*DAY)return;if(n.aud=="teachers"&&role=="student")return;if(n.aud=="students"&&role!="student")return;a.push({id:"an:"+n.id,at:n.at,t:"📢 "+n.text})});
// تنبيهات محلية للطالب
if(role=="student"){
S.subs.forEach(s=>{if(!s.exp||s.st!="active")return;const d=Math.ceil((s.exp-Date.now())/DAY),t=T(s.t),n=t?(t.app||t.name):"";
if(d<=0)a.push({id:"xp:"+s.id,t:"انتهى اشتراكك مع "+n+". جدّده لمتابعة الدروس",f:"openP("+s.t+")"});
else if(d<=3)a.push({id:"ex:"+s.id+":"+d,t:"ينتهي اشتراكك مع "+n+" بعد "+d+" أيام",f:"openP("+s.t+")"})});
S.teachers.forEach(t=>Object.keys(t.lsn||{}).forEach(k=>{const d=t.lsn[k];if(!d._c||!d.pub)return;
const id="ls:"+t.id+":"+k;if(!S.lbase)S.nseen[id]=1;
const p=k.split("_"),u=U(p[0]),l=u&&u.lessons.find(x=>x.id==p[1]);
if(l)a.push({id,t:"درس جديد من "+(t.app||t.name)+": "+l.name,f:"openP("+t.id+")"})}));
S.lbase=1}
a.forEach(x=>{if(!S.nfirst[x.id])S.nfirst[x.id]=x.at||Date.now();x.at=S.nfirst[x.id]});
return a.sort((x,y)=>y.at-x.at)}
function unread(){return items().filter(x=>!S.nseen[x.id]).length}
function badge(){const b=$("bellN");if(!b)return;const n=unread();b.textContent=n>9?"9+":n;b.style.display=n?"":"none"}
function open(){
const l=items();closeBoard();const e=document.createElement("div");e.id="pop";
e.innerHTML='<div class="sheet"><div class="row"><h2>التنبيهات</h2><button class="gh" onclick="closeBoard()">✕ إغلاق</button></div>'+
(l.map((x,i)=>'<div class="card" style="cursor:pointer;'+(S.nseen[x.id]?"opacity:.7":"border-color:var(--ac)")+'" onclick="NT.go('+i+')">'+esc(x.t)+'</div>').join("")||'<div class="card mu">لا توجد تنبيهات الآن</div>')+'</div>';
e.onclick=ev=>{if(ev.target==e)closeBoard()};document.body.appendChild(e);
window.NT={go:i=>{closeBoard();const x=l[i];if(x&&x.f)new Function(x.f)()}};
l.forEach(x=>S.nseen[x.id]=1);save();badge()}
function bell(){
if($("bell"))return;const s=$("snd");if(!s)return;
s.insertAdjacentHTML("afterend",'<button id="bell" aria-label="التنبيهات" style="position:relative;padding:4px 12px;background:#0005;box-shadow:none;font-size:15px">🔔<span id="bellN" style="display:none;position:absolute;top:-4px;left:-4px;min-width:18px;height:18px;line-height:18px;border-radius:9px;background:#e0245e;color:#fff;font-size:11px;text-align:center"></span></button>');
$("bell").onclick=open}
function listen(key,q,map){live={};
stop.forEach(f=>f());stop=[];
stop.push(onSnapshot(q,s=>{live={};s.docs.forEach(d=>{const x=map(d.id,d.data());if(x)live[x.id]=x});badge()},e=>console.warn("notify",e.code)))}
async function wire(){
await auth.authStateReady();const u=auth.currentUser;
const r=S.me&&S.me.role=="admin"?"admin":tmode()?"teacher":"student",key=r+":"+(u?u.uid:"")+":"+(S.me?S.me.id:"");
if(wire.key==key)return;wire.key=key;role=r;live={};stop.forEach(f=>f());stop=[];
if(!u||(u.isAnonymous&&r!="student")){badge();return}
try{
if(r=="admin")listen(key,query(collection(db,"joins"),where("status","==","review")),(id,d)=>({id:"jn:"+id,at:d.at,t:"طلب انضمام معلم جديد: "+d.name,f:"go('admin');S.at='rq';render()"}));
else if(r=="teacher")listen(key,query(collection(db,"requests"),where("tid","==",S.me.id),where("status","==","review")),(id,d)=>({id:"rq:"+id,at:d.at,t:"طلب اشتراك جديد من "+d.name+" ("+d.plan+")",f:"go('t_subs')"}));
else listen(key,query(collection(db,"requests"),where("uid","==",u.uid)),(id,d)=>{const t=T(d.tid),n=t?(t.app||t.name):"";
return d.status=="active"?{id:"ok:"+id,at:d.at,t:"تم قبول اشتراكك مع "+n,f:"openP("+d.tid+")"}:d.status=="rejected"?{id:"no:"+id,at:d.at,t:"رُفض طلب اشتراكك مع "+n+". تواصل مع المعلم",f:"openP("+d.tid+")"}:{id:"rv:"+id,at:d.at,t:"طلبك مع "+n+" قيد المراجعة",f:"openP("+d.tid+")"}})
}catch(e){console.warn("notify",e.message)}
badge()}
onSnapshot(query(collection(db,"announce"),orderBy("at","desc"),limit(20)),s=>{anns=s.docs.map(d=>({id:d.id,...d.data()}));badge();if(S.tab=="admin"&&S.at=="nt")render()},e=>console.warn("announce",e.code));
function adminTab(){
const row=document.querySelector("#app > div[style*='overflow-x:auto']");if(!row)return;
row.insertAdjacentHTML("beforeend",'<button class="'+(S.at=="nt"?"":"gh")+'" style="white-space:nowrap;padding:8px 14px" onclick="S.at=\'nt\';render()">التنبيهات</button>');
if(S.at!="nt")return;
let n=row;while(n.nextElementSibling)n.nextElementSibling.remove();
const cur=items().filter(x=>x.id.indexOf("an:")!=0);
row.insertAdjacentHTML("afterend",'<h2>إرسال إعلان</h2><div class="card"><textarea id="anx" rows="3" maxlength="200" placeholder="نص الإعلان (حتى 200 حرف)" style="width:100%;font:inherit;color:var(--tx);background:transparent;border:1.5px solid var(--ac);border-radius:12px;padding:10px;margin-bottom:8px"></textarea><select id="ana"><option value="all">للجميع</option><option value="teachers">للمعلمين فقط</option><option value="students">للطلاب فقط</option></select><button id="anb" style="width:100%">إرسال</button></div>'+
'<h2>تنبيهاتك الحالية</h2>'+(cur.map(x=>'<div class="card">'+esc(x.t)+'</div>').join("")||'<div class="card mu">لا توجد تنبيهات جديدة</div>')+
'<h2>الإعلانات المرسلة</h2>'+(anns.map(a=>'<div class="card"><div>'+esc(a.text)+'</div><div class="row" style="margin-top:8px"><span class="tag">'+({all:"للجميع",teachers:"المعلمون",students:"الطلاب"}[a.aud]||"")+'</span><button class="gh" data-d="'+a.id+'">حذف</button></div></div>').join("")||'<div class="card mu">لا توجد إعلانات</div>'));
$("anb").onclick=async()=>{const t=$("anx").value.trim();if(!t){alert("اكتب نص الإعلان");return}
try{await addDoc(collection(db,"announce"),{text:t.slice(0,200),aud:$("ana").value,at:Date.now()});alert("تم إرسال الإعلان")}catch(e){alert("تعذر الإرسال: "+(e.code||e.message))}};
document.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{if(confirm("حذف الإعلان؟"))try{await deleteDoc(doc(db,"announce",b.dataset.d))}catch(e){alert("تعذر الحذف")}})}
window.render=function(){draw();bell();wire();badge();if(S.tab=="admin"&&S.me&&S.me.role=="admin")adminTab()};
render();
}
