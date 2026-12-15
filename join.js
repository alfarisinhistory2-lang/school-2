// طلب انضمام المعلم: حساب المشرف، اختيار الباقة، وإشعار التحويل
import {getApp,initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,signInAnonymously,createUserWithEmailAndPassword,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,addDoc,setDoc,updateDoc,getDoc,getDocs,query,where} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
