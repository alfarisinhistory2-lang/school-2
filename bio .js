// نبذة مختصرة عن المعلم: يكتبها في «حسابي» وتظهر للطلاب في صفحته
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
