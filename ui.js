
(function(){
  var K="school_tu";
  function lu(){var u=document.getElementById("lu");return u&&u.placeholder=="اسم المستخدم"?u:null}
  document.addEventListener("click",function(e){
    var b=e.target.closest("button"),u=lu();
    if(b&&u&&b.textContent.trim()=="دخول"&&u.value.trim())localStorage.setItem(K,u.value.trim());
  },true);
  function fix(){
    var u=lu(),n=localStorage.getItem(K);
    if(!u||!n||u.dataset.fx)return;
    u.dataset.fx=1;u.value=n;u.readOnly=true;u.style.opacity=".7";
    var a=document.createElement("a");a.textContent="لست أنت؟ تغيير الحساب";
    a.style.cssText="display:block;margin:0 0 10px;text-decoration:underline;cursor:pointer;font-size:13px";
    a.onclick=function(){localStorage.removeItem(K);u.value="";u.readOnly=false;u.style.opacity="";delete u.dataset.fx;a.remove()};
    u.after(a);
  }
  new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
  fix();
})();
;

(function(){
function p(d,c){return '<path d="'+d+'" fill="'+c+'"/>'}
function l(d,c){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'}
function t(x,y,s,v,c){return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="bold" text-anchor="middle" fill="'+c+'">'+v+'</text>'}
var book=p("M4 10q10-5 20 2v30q-10-7-20-2z","#ffe3c2")+p("M44 10q-10-5-20 2v30q10-7 20-2z","#fff");
var A={
"العربية":book+t(34,31,18,"ض","#ff6a2b"),
"الإنجليزية":t(13,34,26,"A","#4aa8ff")+t(29,24,22,"B","#ffc857")+t(37,42,20,"C","#35b36b"),
"المتخصصة":t(24,37,38,"∑","#c78bff")+t(39,16,14,"x²","#ffc857"),
"الرياضيات":p("M6 42V10l32 32z","#ffc857")+p("M13 35V27l8 8z","#1d1d29")+t(34,22,24,"+","#35b36b"),
"الكيمياء":p("M19 6h10v12l11 20q2 5-4 5H12q-6 0-4-5l11-20z","#dfe9ff")+p("M14 30h20l5 9q1 2-2 2H11q-3 0-2-2z","#35b36b")+'<circle cx="34" cy="10" r="4" fill="#4aa8ff"/>',
"الفيزياء":[0,60,120].map(function(r){return '<ellipse cx="24" cy="24" rx="20" ry="7" fill="none" stroke="#4aa8ff" stroke-width="2.5" transform="rotate('+r+' 24 24)"/>'}).join("")+'<circle cx="24" cy="24" r="5" fill="#ff6a2b"/>',
"الهندسة":l("M24 10L11 42M24 10l13 32","#fff")+l("M15 31q9 6 18 0","#ffc857")+'<circle cx="24" cy="9" r="5" fill="#ff6a2b"/>',
"الأحياء":p("M8 40Q4 10 42 6Q44 40 8 40z","#35b36b")+l("M8 40L34 14M20 28h11M26 22v-9","#dfffe9")
};
function draw(){
 document.querySelectorAll(".tool").forEach(function(c){
  var e=c.querySelector(".e");if(!e||e.querySelector("svg"))return;
  for(var k in A)if(c.textContent.indexOf(k)>-1){e.innerHTML='<svg viewBox="0 0 48 48" width="46" height="46" style="vertical-align:middle">'+A[k]+'</svg>';break}
 });
}
new MutationObserver(draw).observe(document.body,{childList:true,subtree:true});
draw();
})();
;

(function(){
var A={
"الجغرافيا":'<circle cx="24" cy="24" r="19" fill="#4aa8ff"/><path d="M12 12q12-4 13 4t-9 9q-8 0-4-13zM29 27q11-3 9 6t-9 8q-5-6 0-14z" fill="#35b36b"/>',
"التاريخ":'<circle cx="38" cy="11" r="6" fill="#ff6a2b"/><path d="M4 42L21 12l17 30z" fill="#ffc857"/><path d="M21 12l17 30H26z" fill="#c98a2b"/>'
};
function draw(){
 document.querySelectorAll(".tool .e").forEach(function(e){
  if(e.querySelector("svg"))return;
  for(var k in A)if(e.parentNode.textContent.indexOf(k)>-1)e.innerHTML='<svg viewBox="0 0 48 48" width="46" height="46" style="vertical-align:middle">'+A[k]+'</svg>';
 });
}
new MutationObserver(draw).observe(document.body,{childList:true,subtree:true});
draw();
})();
;

(function(){
function box(e,t,d){return '<div style="display:flex;gap:12px;align-items:center;padding:8px 0"><span style="font-size:28px">'+e+'</span><div><b>'+t+'</b><div class="mu">'+d+'</div></div></div>'}
function show(){
  var a=document.getElementById("app");
  if(!window.S||S.tab!="teachers"||!S.pt||!a||document.getElementById("howto"))return;
  var d=document.createElement("div");d.id="howto";
  d.innerHTML='<h2>كيف ستتعلم معي</h2><div class="card">'+box("🎬","1. شاهد","شرح الدرس بأسلوب مبسط")+box("✏️","2. تدرّب","أسئلة وورقة عمل")+box("✅","3. اختبر نفسك","اعرف نقاط ضعفك")+box("💬","4. اسأل","تواصل مع معلمك")+'</div><h2>ماذا ستحصل عند الاشتراك</h2><div class="card">'+box("📚","دروس مرتبة","حسب وحدات المقرر")+box("📄","مراجعات","ملخصات للطباعة")+box("📊","متابعة","معرفة مستوى تقدمك")+'<button style="width:100%;margin-top:8px">اشترك الآن</button></div>';
  d.querySelector("button").onclick=function(){
    var b=[].find.call(a.querySelectorAll("button"),function(x){return !d.contains(x)&&x.textContent.indexOf("اشترك")>-1});
    if(b)b.scrollIntoView({behavior:"smooth",block:"center"});else alert("لا توجد مجموعة متاحة للاشتراك حالياً");
  };
  a.insertBefore(d,a.querySelector(":scope>h2"));
}
new MutationObserver(show).observe(document.body,{childList:true,subtree:true});
show();
})();
;

(function(){
  var w=document.querySelector("#wel .wf1");
  if(!w||document.getElementById("feats"))return;
  var d=document.createElement("div");d.id="feats";
  d.style.cssText="display:flex;gap:8px;margin:18px 0 6px";
  d.innerHTML=[["🎬","دروس مبسطة"],["📝","مراجعات واختبارات"],["👨‍🏫","اختر معلمك"]].map(function(x){
    return '<div style="flex:1;background:#ffffff0f;border-radius:16px;padding:12px 4px;font-size:13px;font-weight:700"><div style="font-size:28px">'+x[0]+'</div>'+x[1]+'</div>';
  }).join("");
  var j=document.createElement("a");
  j.textContent="هل أنت معلم؟ انضم إلينا";
  j.style.cssText="display:block;color:#ffd977;font-weight:700";
  j.onclick=function(){enter("join")};
  w.querySelector("button").after(d);
  w.appendChild(j);
})();
