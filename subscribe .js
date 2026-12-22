// طلبات الاشتراك عبر الهواتف: الطالب يرسل، والمعلم يقبل أو يرفض
import {getApp,initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,signInAnonymously,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,addDoc,setDoc,updateDoc,getDoc,getDocs,query,where,onSnapshot} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
'<div class="card">'+(bank?'حوّل عبر بنكك إلى: <b dir="ltr">'+esc(bank.no)+'</b><br>'+esc(bank.name):'لم يضف المعلم حساب بنكك بعد، تواصل معه قبل التحويل')+'</div>'+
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
