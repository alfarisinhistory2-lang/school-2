// الشاشة الرئيسية للمعلم: ما يحتاج قراره اليوم
import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,getDocs,query,where} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
