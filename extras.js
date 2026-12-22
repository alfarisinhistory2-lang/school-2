// تحسينات الواجهة: بطاقات المعلمين، الخط، اشتراكاتي، واتساب، الرسائل الداخلية
(function(){
// 1) نمط أوضح
var st=document.createElement("style");
st.textContent=":root{--mu:#cfcfdc}.mu{font-size:14px!important}.tag{font-size:13px!important}.card{box-shadow:none!important}.glow,.stage.on{box-shadow:0 0 14px color-mix(in srgb,var(--ac) 40%,transparent)!important}nav button{font-size:12px!important}";
document.head.appendChild(st);
// 2) بطاقات المعلمين
window.tIcons=function(ts,pop){return ts.map(function(t){
var g=S.groups.filter(function(x){return x.t==t.id}).length,c=tcol(t);
return '<div class="card" onclick="'+(pop?'closeBoard();':'')+'openP('+t.id+')" style="display:flex;gap:12px;align-items:center;cursor:pointer;border-radius:16px;border-color:'+c+'">'+av(t,64)+
'<div style="flex:1;min-width:0"><div style="color:#ffe3a3;font-size:18px;font-weight:700;overflow-wrap:anywhere">'+esc(t.app||t.name)+'</div><div style="font-size:13px">أ. '+esc(t.name)+'</div>'+
'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><span class="tag">'+esc(t.sub)+'</span><span class="tag">'+stn(t.st)+'</span><span class="tag">'+g+' مجموعات</span></div></div>'+
'<button style="padding:8px 14px;font-size:13px">افتح</button></div>'}).join("")};
// 3) الشريط السفلي واشتراكاتي
var oNav=window.navTabs,draw=window.render;
window.navTabs=function(){return oNav().map(function(t){return t[0]=="groups"?["groups","💳","الخطط والأسعار"]:t[0]=="me"?["me","🧾","اشتراكاتي"]:t})};
window.mePage=function(){var x=me(),l=x?S.subs.filter(function(z){return z.sid==x.id&&sst(z)=="a"}):[];
return '<h2>اشتراكاتي</h2>'+(l.map(function(z){var t=T(z.t);return '<div class="card"><b>'+esc(t?(t.app||t.name):"")+'</b><div class="mu">'+esc(subLabel(z))+' • ينتهي '+fd(z.exp)+'</div><button style="width:100%;margin-top:8px" onclick="openP('+z.t+')">تابع من حيث توقفت</button></div>'}).join("")||'<div class="card mu">لا توجد اشتراكات بعد. اختر معلمك من «المعلمون» ثم اضغط «اشترك».</div>')+(x?resHtml(x):"")};
// 4) واتساب المطوّر في الرئيسية
window.waSend=function(){var n=val("cn"),q=val("cq");if(!n||!q){alert("أدخل اسمك وطلبك");return}
var p=String(S.adminPhone).replace(/\D/g,"").replace(/^0/,"249");
var u="https://wa.me/"+p+"?text="+encodeURIComponent("الاسم: "+n+"\nالطلب: "+q);
if(!window.open(u,"_blank"))location.href=u};
window.waOpen=function(){enter("home");var c=document.getElementById("cn");if(c)c.scrollIntoView({block:"center"})};
var w=document.querySelector(".dev.wd");
if(w)w.innerHTML='<button style="background:#1faa53" onclick="waOpen()">💬 التواصل مع مطوّر البرنامج</button>';
window.render=function(){draw();
var b=document.getElementById("rb");if(b)b.style.display=b.textContent=="واجهة تجريبية"?"none":"";
var d=document.querySelector("#app .dev");
if(d)d.innerHTML='<div class="card glow"><b style="font-size:16px">التواصل مع مطوّر البرنامج</b><input id="cn" placeholder="اسمك" style="margin-top:8px"><input id="cq" placeholder="اكتب طلبك"><button style="width:100%;background:#1faa53" onclick="waSend()">💬 إرسال عبر واتساب</button></div>'};
// 5) رسائل داخلية بدل نافذة المتصفح
var box=document.createElement("div");box.setAttribute("aria-live","polite");
box.style.cssText="position:fixed;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:50;display:flex;flex-direction:column;gap:8px;pointer-events:none";
document.body.appendChild(box);
window.alert=function(m){m=String(m);
var bad=/غير|تعذر|فشل|خطأ|أدخل|أضف|أحرف|مستخدم|لا توجد|ادخل|اختر|مرفوض|صحيحة|قصيرة|تأكد|حاول|لم /.test(m);
if(window.sfx)sfx(bad?"err":"ok");
var t=document.createElement("div");t.textContent=m;
t.style.cssText="pointer-events:auto;padding:14px 16px;border-radius:14px;font-size:15px;line-height:1.7;color:#fff;box-shadow:0 6px 20px #0008;background:"+(bad?"#b3261e":"#1f7a45");
t.onclick=function(){t.remove()};box.appendChild(t);
setTimeout(function(){t.remove()},Math.min(8000,3000+m.length*60))};
// 6) زر رجوع موحّد في أعلى كل شاشة
var hd=document.querySelector("header");
if(hd){hd.insertAdjacentHTML("afterbegin",'<button id="bk0" aria-label="رجوع" style="display:none;padding:4px 14px;background:#0005;box-shadow:none;font-size:15px">→ رجوع</button>');
var bk=document.getElementById("bk0");
var nativeBack=function(){return Array.prototype.find.call(document.querySelectorAll("#app button"),function(b){return /^←/.test(b.textContent.trim())})};
var atRoot=function(){if(S.me&&S.me.role=="admin"&&S.tab=="admin")return !S.at||S.at=="ov";return S.tab=="home"?!S.sub&&!S.les:S.tab=="t_home"};
var sync=function(){bk.style.display=(document.getElementById("pop")||nativeBack()||!atRoot())?"":"none"};
bk.onclick=function(){
var p=document.getElementById("pop");if(p){closeBoard();sync();return}
var n=nativeBack();if(n){n.click();return}
if(S.me&&S.me.role=="admin"&&S.tab=="admin"&&S.at&&S.at!="ov"){S.at="ov";render();return}
go(tmode()?"t_home":"home")};
var r0=window.render;window.render=function(){r0();sync()};
setInterval(sync,600)}
render();
})();
