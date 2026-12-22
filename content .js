// محتوى المعلم: ينشره من هاتفه، ويقرأ المشترك ما يحق له فقط
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,deleteDoc,query,where} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
await setDoc(doc(db,"lessons",lid(t.id,x.k)),{tid:t.id,unit:x.unit,free:!!x.d.free,json:JSON.stringify({points:x.d.points||"",tools:x.d.tools||null,vkey:x.d.vkey||"",qz:z||null})})}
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
try{const v=(await getDoc(doc(db,"lessons",lid(tid,x.k)))).data();if(!v)continue;const j=JSON.parse(v.json);d.points=j.points;d.tools=j.tools;d.hv=!!j.vkey;if(j.qz)t.qz.push({...j.qz,_c:1})}catch(e){console.warn("lesson",e.code)}}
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
