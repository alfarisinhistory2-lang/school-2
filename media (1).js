// فيديو الدرس السحابي: رفع من هاتف المعلم، ومشاهدة المشترك
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const API="https://school-media.onrender.com"; // رابط خادم school-media بعد نشره على Render
const auth=getAuth(getApp()),MAX=300*1048576;
const oT=window.TOOLS_T,oS=window.TOOLS_S;
let cur=null;
const card=(t,d,b,f)=>'<div class="card"><b>'+t+'</b><div class="mu" style="margin:4px 0 8px" id="vst">'+d+'</div>'+b+'</div>';
async function token(){await auth.authStateReady();const u=auth.currentUser;if(!u)throw new Error("login");return u.getIdToken()}
async function call(path,body){
const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await token()},body:JSON.stringify(body)});
const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||("http "+r.status));return j}
window.TOOLS_T=function(t,key,d){cur=key;
return (oT?oT(t,key,d):"")+card("☁️ فيديو الدرس للطلاب",d.vkey?"مرفوع ✓ (يظهر للمشتركين بعد نشر الدرس)":"لا يوجد. الحد 300 ميجابايت، ويُفضّل فيديو قصير مضغوط",
'<label class="bkup">'+(d.vkey?"استبدال الفيديو":"رفع من الهاتف")+'<input type="file" accept="video/*" style="display:none" onchange="MEDIA.up(this)"></label>')};
window.TOOLS_S=function(t,key,d){
return (oS?oS(t,key,d):"")+(d.hv?'<div class="card row"><b>🎬 فيديو الشرح</b><button onclick="MEDIA.watch('+t.id+',\''+key+'\')">شاهد</button></div>':"")};
window.MEDIA={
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
