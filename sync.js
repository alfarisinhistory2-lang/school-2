// مزامنة البيانات العامة: المشرف ينشرها، وبقية الأجهزة تقرؤها
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDocFromServer,getDocsFromServer,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
