// صفحة الدرس: فيديو + موشن جرافيك + صوت + اختبار
(function(){
var cur=null,edit="";
var draw=window.render,oGo=window.go,oVid=window.vidList,oQz=window.quizList;
function data(t,k){t.lsn=t.lsn||{};return t.lsn[k]||(t.lsn[k]={points:"",aud:"",pub:false,free:false})}
function lessons(t){var a=[];S.units.forEach(function(u){if(u.st==t.st&&u.sub==t.sub)u.lessons.forEach(function(l){a.push({k:u.id+"_"+l.id,u:u.name,n:l.name})})});return a}
function find(t,k){return lessons(t).find(function(x){return x.k==k})}
function subscribed(t){return !!me()&&S.subs.some(function(x){return x.sid==S.sid&&x.t==t.id&&sst(x)=="a"})}
// المشترك لا تظهر له إلا وحدته
function mine(t,list,free){return subscribed(t)?list.filter(function(x){return acc(t,x.les,free(x))}):list}
window.vidList=function(t){return oVid(Object.assign({},t,{vids:mine(t,t.vids||[],function(v){return v.free})}))};
window.quizList=function(t){return oQz(Object.assign({},t,{qz:mine(t,t.qz||[],function(z){return z.free})}))};
window.go=function(x){cur=null;edit="";oGo(x)};
function quiz(t,k){return (t.qz||[]).find(function(z){return z.les==k})}
function video(t,k){return (t.vids||[]).filter(function(v){return v.les==k}).pop()}
function row(title,note,btns){return '<div class="card"><b>'+title+'</b><div class="mu" style="margin:4px 0 10px">'+note+'</div>'+btns+'</div>'}
function btn(f,l,cls){return '<button class="'+(cls||"")+'" style="margin-inline-end:6px" onclick="'+f+'">'+l+'</button>'}
function pick(type,f,l){return '<label class="bkup">'+l+'<input type="file" accept="'+type+'" style="display:none" onchange="'+f+'"></label>'}
function teacherView(t){
var all=lessons(t),x=edit&&find(t,edit);
if(!x){edit="";return unitList(t)}
var d=data(t,x.k),v=video(t,x.k),z=quiz(t,x.k);
return btn("LS.back()","← رجوع","gh")+'<h2>'+esc(x.n)+'</h2>'+
row("🎬 فيديو",v?esc(v.n)+" • "+v.mb+" ميجابايت":"لا يوجد",pick("video/*","LS.vid(this)","رفع من الهاتف"))+
row("✨ موشن جرافيك","اكتب كل نقطة في سطر",'<textarea id="pts" rows="5" style="width:100%;font:inherit;color:var(--tx);background:transparent;border:1.5px solid var(--ac);border-radius:12px;padding:10px;margin-bottom:8px">'+esc(d.points)+'</textarea>'+btn("LS.pts()","حفظ النقاط")+btn("LS.motion("+t.id+",'"+x.k+"')","معاينة","gh"))+
row("🎧 ملف صوتي",d.aud?esc(d.aud):"لا يوجد",pick("audio/*","LS.aud(this)","رفع من الهاتف"))+
row("📝 اختبار نهاية الدرس",z?z.q.length+" سؤال • تصحيح تلقائي":"لا يوجد",btn("LS.quiz()",z?"تحرير الأسئلة":"إضافة أسئلة"))+
(window.TOOLS_T?TOOLS_T(t,x.k,d):"")+
'<select onchange="LS.free(this.value)"><option value="0">للمشتركين فقط</option><option value="1"'+(d.free?" selected":"")+'>مجاني للجميع</option></select>'+
'<button style="width:100%" onclick="LS.pub()">'+(d.pub?"إخفاء الدرس":"نشر الدرس")+'</button>'}
function studentList(t){
var l=lessons(t).filter(function(x){return (t.lsn||{})[x.k]&&t.lsn[x.k].pub});
l=mine(t,l.map(function(x){x.les=x.k;return x}),function(x){return t.lsn[x.k].free});
if(!l.length)return"";
return '<h2>الدروس</h2>'+l.map(function(x){var ok=acc(t,x.k,t.lsn[x.k].free);return '<div class="card row"><div><b>'+esc(x.n)+'</b><div class="mu">'+esc(x.u)+'</div></div>'+btn(ok?"LS.show("+t.id+",'"+x.k+"')":"go('me')",ok?"ادخل":"🔒 اشترك",ok?"":"gh")+'</div>'}).join("")}
function lessonView(t){
var x=find(t,cur.k),d=(t.lsn||{})[cur.k];
if(!x||!d||!d.pub||!acc(t,cur.k,d.free)){cur=null;return null}
var v=video(t,x.k),z=quiz(t,x.k),h=btn("LS.close()","← رجوع","gh")+'<div class="card glow" style="text-align:center"><b style="font-size:19px">'+esc(x.n)+'</b><div class="mu">'+esc(x.u)+'</div></div>';
if(v)h+=row("🎬 فيديو الشرح",esc(v.n),btn("playLV("+t.id+","+v.id+")","شاهد"));
if(d.points)h+=row("✨ عرض موشن جرافيك","نقاط الدرس متحركة",btn("LS.motion("+t.id+",'"+x.k+"')","اعرض"));
if(d.aud)h+=row("🎧 الشرح الصوتي",esc(d.aud),btn("LS.listen("+t.id+",'"+x.k+"')","استمع"));
if(window.TOOLS_S)h+=TOOLS_S(t,x.k,d);
if(z&&z.on&&z.q.length)h+=row("📝 اختبار نهاية الدرس",z.q.length+" سؤال",btn("startQz("+t.id+","+z.id+")","ابدأ"));
return h}
window.render=function(){
draw();var app=document.getElementById("app");
if(tmode()){var t=T(S.me.id);
if(S.tab=="t_home")app.insertAdjacentHTML("afterbegin",'<button style="width:100%;padding:14px;margin-top:8px" onclick="go(\'t_lesson\')">📖 محتوى الدروس</button>');
if(S.tab=="t_lesson")app.innerHTML=teacherView(t);return}
if(S.tab=="teachers"&&S.pt&&T(S.pt)&&!S.run){var t2=T(S.pt);
if(cur&&cur.tid==t2.id){var h=lessonView(t2);if(h){app.innerHTML=h;return}}
app.insertAdjacentHTML("beforeend",studentList(t2))}};
function overlay(html){closeBoard();var e=document.createElement("div");e.id="pop";e.innerHTML='<div class="sheet" style="max-height:80%"><button class="gh" onclick="closeBoard()">✕ إغلاق</button>'+html+'</div>';document.body.appendChild(e);return e}
function getAud(t,k){return idbDo("get","au"+t+"_"+k).catch(function(){return null})}
function me_t(){return T(S.me.id)}

function unitList(t){
var us=S.units.filter(function(u){return u.st==t.st&&u.sub==t.sub});
return '<div class="row"><h2>محتوى الدروس</h2><button onclick="LS.addU()">+ وحدة</button></div>'+
(us.map(function(u){return '<div class="card"><div class="row"><b>'+esc(u.name)+'</b><span>'+btn("LS.renU("+u.id+")","✏️ تعديل","gh")+btn("LS.delU("+u.id+")","🗑 حذف","gh")+'</span></div>'+
u.lessons.map(function(l){var k=u.id+"_"+l.id;return '<div class="row" style="padding:8px 0;border-top:1px solid var(--line)"><span>'+esc(l.name)+'</span><span>'+btn("LS.open('"+k+"')",(t.lsn&&t.lsn[k]&&t.lsn[k].pub)?"منشور ✓":"تجهيز")+btn("LS.renL("+u.id+","+l.id+")","✏️","gh")+btn("LS.delL("+u.id+","+l.id+")","🗑","gh")+'</span></div>'}).join("")+
'<button class="gh" style="width:100%;margin-top:8px" onclick="LS.addL('+u.id+')">+ درس</button></div>'}).join("")||'<div class="card mu">لا توجد وحدات. أضف وحدة، أو ارفع كتاب المادة من الرئيسية</div>')}
function wipe(t,k){if(t.lsn)delete t.lsn[k];t.vids=(t.vids||[]).filter(function(v){if(v.les==k){idbDo("del","lv"+v.id).catch(function(){});return false}return true});t.qz=(t.qz||[]).filter(function(z){return z.les!=k});idbDo("del","au"+t.id+"_"+k).catch(function(){})}
window.LS={
open:function(k){edit=k;render()},back:function(){edit="";render()},
show:function(tid,k){cur={tid:tid,k:k};render()},close:function(){cur=null;render()},
pts:function(){data(me_t(),edit).points=document.getElementById("pts").value.trim();save();alert("تم حفظ النقاط")},
free:function(v){var t=me_t(),d=data(t,edit);d.points=document.getElementById("pts").value.trim();d.free=v=="1";var z=quiz(t,edit),m=video(t,edit);if(z)z.free=d.free;if(m)m.free=d.free;save();render()},
vid:async function(i){var f=i.files[0],t=me_t(),k=edit;if(!f)return;if(!/^video\//.test(f.type)||f.size>150*1048576){alert("غير مقبول: اختر فيديو أقل من 150 ميجابايت");return}
var id=Date.now()%1e9;try{await idbDo("put","lv"+id,f)}catch(e){alert("تعذر حفظ الفيديو على هذا الجهاز");return}
(t.vids=t.vids||[]).push({id:id,les:k,n:f.name,free:data(t,k).free,mb:+(f.size/1048576).toFixed(1)});save();render()},
aud:async function(i){var f=i.files[0],t=me_t(),k=edit;if(!f)return;if(!/^audio\//.test(f.type)||f.size>40*1048576){alert("غير مقبول: اختر ملفاً صوتياً أقل من 40 ميجابايت");return}
try{await idbDo("put","au"+t.id+"_"+k,f)}catch(e){alert("تعذر حفظ الصوت على هذا الجهاز");return}
data(t,k).aud=f.name;save();render()},
quiz:function(){var t=me_t(),k=edit,z=quiz(t,k);if(!z){var x=find(t,k);z={id:Date.now()%1e9,n:"اختبار: "+x.n,les:k,free:data(t,k).free,on:data(t,k).pub,q:[]};(t.qz=t.qz||[]).push(z)}data(t,k).points=document.getElementById("pts").value.trim();save();go("t_quiz");S.qe=z.id;render()},
pub:function(){var t=me_t(),d=data(t,edit);d.points=document.getElementById("pts").value.trim();
if(!d.pub&&!d.points&&!d.aud&&!video(t,edit)&&!(window.TOOLS_HAS&&TOOLS_HAS(d))){alert("أضف فيديو أو نقاطاً أو صوتاً أولاً");return}
d.pub=!d.pub;var z=quiz(t,edit);if(z)z.on=d.pub&&z.q.length>0;save();render()},
listen:async function(tid,k){var t=T(tid),d=data(t,k);if(!(tmode()||acc(t,k,d.free)))return;var b=await getAud(tid,k);if(!b){alert("الملف غير موجود على هذا الجهاز");return}
var u=URL.createObjectURL(b);overlay('<audio controls autoplay controlsList="nodownload" src="'+u+'" style="width:100%;margin-top:10px"></audio>');window._vu=u},
motion:async function(tid,k){var t=T(tid),d=data(t,k),x=find(t,k),ta=tmode()&&document.getElementById("pts");
var p=(ta?ta.value:d.points).split("\n").map(function(s){return s.trim()}).filter(Boolean);if(!p.length){alert("أضف نقاط الدرس أولاً");return}
var b=d.aud?await getAud(tid,k):null,u=b&&URL.createObjectURL(b),i=-1,paused=false,timer;
var e=overlay('<style>@keyframes mIn{from{opacity:0;transform:translateX(60px) scale(.8)}to{opacity:1;transform:none}}@keyframes mSpin{to{transform:rotate(360deg)}}</style><div style="position:relative;overflow:hidden;min-height:300px;margin:10px 0;border-radius:18px;background:linear-gradient(135deg,var(--ac3),#12121a);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;text-align:center"><div style="position:absolute;width:160px;height:160px;top:-50px;right:-50px;border:14px dashed var(--ac2);border-radius:50%;opacity:.4;animation:mSpin 12s linear infinite"></div><div style="position:absolute;width:110px;height:110px;bottom:-30px;left:-30px;border:12px solid var(--ac);border-radius:24px;opacity:.35;animation:mSpin 9s linear infinite reverse"></div><b style="color:#ffe3a3">'+esc(x.n)+'</b><div id="mp" style="margin-top:18px;font-size:22px;line-height:1.8;font-weight:700"></div><div id="mc" class="mu" style="margin-top:14px"></div></div><button id="mb">إيقاف مؤقت</button>'+(u?'<audio id="ma" src="'+u+'"></audio>':''));
if(u)window._vu=u;var a=e.querySelector("#ma"),sec=4;
function next(){if(!e.isConnected||paused)return;if(i>=p.length-1){e.querySelector("#mb").textContent="إعادة";paused=true;return}i++;
var m=e.querySelector("#mp");m.style.animation="none";void m.offsetWidth;m.textContent=p[i];m.style.animation="mIn .7s ease both";e.querySelector("#mc").textContent=(i+1)+" / "+p.length;timer=setTimeout(next,sec*1000)}
e.querySelector("#mb").onclick=function(){clearTimeout(timer);if(this.textContent=="إعادة"){i=-1;paused=false;if(a)a.currentTime=0}else paused=!paused;this.textContent=paused?"متابعة":"إيقاف مؤقت";if(a)paused?a.pause():a.play().catch(function(){});if(!paused)next()};
function start(){if(a){if(a.duration>0&&isFinite(a.duration))sec=Math.max(3,a.duration/p.length);a.play().catch(function(){})}next()}
if(a)a.onloadedmetadata=start;else start()}
};
LS.addU=function(){var t=me_t(),n=prompt("اسم الوحدة");if(!n||!n.trim())return;S.units.push({id:Date.now()%1e9,st:t.st,sub:t.sub,name:n.trim(),lessons:[]});save();render()};
LS.renU=function(id){var u=U(id),n=prompt("اسم الوحدة",u.name);if(n&&n.trim()){u.name=n.trim();save();render()}};
LS.delU=function(id){var u=U(id),t=me_t();if(!u||!confirm("حذف الوحدة «"+u.name+"» وكل دروسها ومحتواها؟"))return;u.lessons.forEach(function(l){wipe(t,id+"_"+l.id)});S.units=S.units.filter(function(x){return x.id!=id});save();render()};
LS.addL=function(id){var n=prompt("اسم الدرس");if(!n||!n.trim())return;U(id).lessons.push({id:Date.now()%1e9,name:n.trim()});save();render()};
LS.renL=function(u,l){var x=U(u).lessons.find(function(i){return i.id==l}),n=prompt("اسم الدرس",x.name);if(n&&n.trim()){x.name=n.trim();save();render()}};
LS.delL=function(u,l){var x=U(u).lessons.find(function(i){return i.id==l});if(!x||!confirm("حذف الدرس «"+x.name+"» ومحتواه؟"))return;wipe(me_t(),u+"_"+l);U(u).lessons=U(u).lessons.filter(function(i){return i.id!=l});save();render()};
render();
})();
