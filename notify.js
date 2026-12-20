// جرس التنبيهات: للمعلم والطالب والمشرف، من البيانات الموجودة دون قواعد جديدة
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,query,where,onSnapshot,addDoc,deleteDoc,doc,orderBy,limit} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
