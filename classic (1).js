// school: الأكواد العادية في ملف واحد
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
return '<h2>الدروس</h2>'+l.map(function(x){var ok=acc(t,x.k,t.lsn[x.k].free);return '<div class="card row"><div><b>'+esc(x.n)+(t.lsn[x.k].free?' <span class="tag">مجاني</span>':'')+(S.done&&S.done[t.id+":"+x.k]?' ✓':'')+'</b><div class="mu">'+esc(x.u)+'</div></div>'+btn(ok?"LS.show("+t.id+",'"+x.k+"')":"go('me')",ok?"ادخل":"🔒 اشترك",ok?"":"gh")+'</div>'}).join("")}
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
if(!d.pub&&!d.points&&!d.aud&&!d.vurl&&!video(t,edit)&&!(window.TOOLS_HAS&&TOOLS_HAS(d))){alert("أضف فيديو أو نقاطاً أو صوتاً أولاً");return}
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
})();;
// أدوات الشرح: خط زمني، خطوات، بطاقات، رسم بأجزاء تفاعلية
(function(){
var NAMES={tl:["⏳ الخط الزمني","كل سطر: السنة | الحدث"],st:["➗ خطوة بخطوة","كل خطوة في سطر"],fc:["🃏 بطاقات المراجعة","كل سطر: السؤال | الجواب"],img:["🖼️ رسم تفاعلي","اختر صورة، ثم اضغط على كل جزء لتسميته"]};
NAMES.mt=["🔗 مطابقة","كل سطر: الكلمة | ما يقابلها"];NAMES.od=["🔢 رتّب","اكتب العناصر بترتيبها الصحيح، كل عنصر في سطر"];
var BEST=[[/تاريخ/,["tl","od","fc"]],[/جغراف/,["img","mt","fc"]],[/رياضيات|فيزياء|كيمياء/,["st","fc"]],[/أحياء|علوم|هندسة/,["img","st"]],[/عربية|إنجليزية/,["mt","od","fc"]],[/./,["fc","st"]]];
var TA='width:100%;font:inherit;color:var(--tx);background:transparent;border:1.5px solid var(--ac);border-radius:12px;padding:10px;margin-bottom:8px';
var cur={};
function lines(s){return String(s||"").split("\n").map(function(x){return x.trim()}).filter(Boolean)}
function has(x,k){return k=="img"?!!(x&&x.img&&x.img.src):lines(x&&x[k]).length>0}
function safe(s){return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)?s:""}
function pic(im,edit){return '<div style="position:relative;margin-bottom:8px" '+(edit?'onclick="TL.pin(event,this)"':'')+'><img alt="رسم الدرس" src="'+safe(im.src)+'" style="width:100%;display:block;border-radius:10px">'+im.pins.map(function(p,i){return '<span onclick="event.stopPropagation();alert(this.dataset.n)" data-n="'+esc((i+1)+" - "+p.t)+'" style="position:absolute;left:'+(+p.x)+'%;top:'+(+p.y)+'%;transform:translate(-50%,-50%);width:30px;height:30px;line-height:30px;text-align:center;border-radius:50%;background:var(--ac);color:#fff;font-weight:700;cursor:pointer">'+(i+1)+'</span>'}).join("")+'</div>'}
function data(){var t=T(S.me.id),d=t.lsn[cur.k];d.tools=d.tools||{};var p=document.getElementById("pts");if(p)d.points=p.value.trim();return d}
function editor(k,x){var h='<div class="card"><b>'+NAMES[k][0]+'</b><div class="mu" style="margin:4px 0 8px">'+NAMES[k][1]+'</div>';
if(k=="img"){var im=x.img;h+=(im?pic(im,true)+'<button class="gh" onclick="TL.clear()">حذف الصورة</button> ':'')+'<label class="bkup">اختر صورة<input type="file" accept="image/*" style="display:none" onchange="TL.img(this)"></label>'}
else h+='<textarea id="tl_'+k+'" rows="4" style="'+TA+'">'+esc(x[k]||"")+'</textarea><button onclick="TL.save(\''+k+'\')">حفظ</button>';
return h+(has(x,k)?' <button class="gh" onclick="TL.show('+S.me.id+',\''+cur.k+'\',\''+k+'\')">معاينة</button>':'')+'</div>'}
window.TOOLS_T=function(t,key,d){cur={k:key};var x=d.tools||{},best=BEST.find(function(b){return b[0].test(t.sub)})[1],rest=Object.keys(NAMES).filter(function(k){return best.indexOf(k)<0});
return '<h2>أدوات مناسبة لمادتك</h2>'+best.map(function(k){return editor(k,x)}).join("")+'<details'+(rest.some(function(k){return has(x,k)})?' open':'')+'><summary class="card">أدوات أخرى</summary>'+rest.map(function(k){return editor(k,x)}).join("")+'</details>'};
window.TOOLS_S=function(t,key,d){return Object.keys(NAMES).filter(function(k){return has(d.tools,k)}).map(function(k){return '<div class="card row"><b>'+NAMES[k][0]+'</b><button onclick="TL.show('+t.id+',\''+key+'\',\''+k+'\')">اعرض</button></div>'}).join("")};
window.TOOLS_HAS=function(d){return Object.keys(NAMES).some(function(k){return has(d.tools,k)})};
function overlay(h){closeBoard();var e=document.createElement("div");e.id="pop";e.innerHTML='<div class="sheet" style="max-height:80%"><button class="gh" onclick="closeBoard()">✕ إغلاق</button><div style="margin-top:10px">'+h+'</div></div>';document.body.appendChild(e);return e}
function parts(s){var i=s.indexOf("|");return i<0?[s,""]:[s.slice(0,i).trim(),s.slice(i+1).trim()]}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function game(k,L){var P=L.map(parts),n=0,miss=0,sel=null;
var e=overlay('<div class="mu" id="gm" style="margin-bottom:10px">'+(k=="mt"?"اضغط كلمة ثم ما يقابلها":"اضغط العناصر بالترتيب الصحيح")+'</div><div id="gb"></div>');
var box=e.querySelector("#gb"),msg=e.querySelector("#gm");
function b(txt){var x=document.createElement("button");x.className="gh";x.style.cssText="display:block;width:100%;margin-bottom:8px";x.textContent=txt;return x}
function done(){n++;if(n==L.length)msg.textContent="أحسنت 👏 أنهيت اللعبة • المحاولات الخاطئة: "+miss}
function ok(x){x.disabled=true;x.style.opacity=".4"}
function no(x){miss++;x.style.background="#b00020";setTimeout(function(){x.style.background=""},500)}
if(k=="od"){mix(L.map(function(s,i){return i})).forEach(function(i){var x=b(L[i]);x.onclick=function(){if(L[i]==L[n]){x.textContent=(n+1)+". "+L[i];box.insertBefore(x,box.children[n]);ok(x);done()}else no(x)};box.appendChild(x)})}
else{var g=document.createElement("div");g.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px";box.appendChild(g);
var A=mix(P),B=mix(P);A.forEach(function(p,i){var r=b(p[0]),l=b(B[i][1]);
r.onclick=function(){if(sel)sel.el.style.outline="";sel={el:r,v:p[1]};r.style.outline="2px solid var(--ac)"};
l.onclick=function(){if(!sel)return;if(l.textContent==sel.v){ok(l);ok(sel.el);sel.el.style.outline="";sel=null;done()}else no(l)};
g.appendChild(r);g.appendChild(l)})}}
window.TL={
save:function(k){data().tools[k]=document.getElementById("tl_"+k).value.trim();save();render();alert("تم الحفظ")},
clear:function(){if(confirm("حذف الصورة وأسماء أجزائها؟")){delete data().tools.img;save();render()}},
img:function(inp){var f=inp.files[0],d=data();if(!f||!/^image\//.test(f.type))return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);d.tools.img={src:c.toDataURL("image/jpeg",.6),pins:[]};save();render()};im.src=r.result};r.readAsDataURL(f)},
pin:function(e,el){var b=el.getBoundingClientRect(),x=((e.clientX-b.left)/b.width*100).toFixed(1),y=((e.clientY-b.top)/b.height*100).toFixed(1),n=prompt("اسم هذا الجزء");if(!n)return;data().tools.img.pins.push({x:x,y:y,t:n.trim()});save();render()},
show:function(tid,key,k){var t=T(tid),d=t.lsn[key];if(!(tmode()||acc(t,key,d.free)))return;var x=d.tools||{};
if(k=="img"){overlay(pic(x.img,false)+'<div class="mu">اضغط على الرقم لمعرفة اسم الجزء</div>');return}
var L=lines(x[k]);
if(k=="tl"){overlay(L.map(function(s){var p=parts(s);return '<div style="border-right:3px solid var(--ac);padding:0 12px 16px 0"><b style="color:#ffe3a3">'+esc(p[0])+'</b><div>'+esc(p[1])+'</div></div>'}).join(""));return}
if(k=="mt"||k=="od"){game(k,L);return}
var i=0,back=false,e=overlay('<div class="card" id="tv" style="min-height:160px;font-size:19px;line-height:1.9;text-align:center"></div><button id="tn" style="width:100%"></button>'),v=e.querySelector("#tv"),b=e.querySelector("#tn");
function draw(){if(k=="st"){v.innerHTML=L.slice(0,i+1).map(function(s,n){return '<div>'+(n+1)+'. '+esc(s)+'</div>'}).join("");b.textContent=i<L.length-1?"الخطوة التالية":"إعادة"}
else{var p=parts(L[i]);v.innerHTML='<div class="mu">'+(i+1)+' / '+L.length+(back?' • الجواب':' • السؤال')+'</div>'+esc(back?p[1]:p[0]);b.textContent=back?"البطاقة التالية":"أظهر الجواب"}}
b.onclick=function(){if(k=="st")i=i<L.length-1?i+1:0;else if(back){back=false;i=(i+1)%L.length}else back=true;draw()};draw()}};
})();;
// من الكتاب إلى الدروس: يستخرج العناوين ونقاطاً أولية للموشن، ثم يفتح محتوى الدروس
(function(){
var body={},oSave=window.saveBook;
function clean(l){return l.normalize("NFKC").replace(/\u0640/g,"").replace(/^(\S+\s+\S+.*?)[\s.…·]+[0-9٠-٩]*\s*$/,"$1").replace(/\s+/g," ").trim()}
window.bookParse=function(lines){var out=[],seen={},u="",cur="";body={};
lines.forEach(function(raw){var l=clean(raw),short=l.length<=70;
if(short&&/^(الوحدة|الباب|unit|module) \S+/i.test(l)){u=l;cur="";if(!seen[l]){seen[l]=1;out.push("# "+l)}}
else if(short&&/^(الدرس|الفصل|المبحث|lesson) \S+/i.test(l)){cur=l;if(!seen[u+"|"+l]){seen[u+"|"+l]=1;out.push("- "+l)}}
else if(cur&&l){(body[cur]=body[cur]||[]).push(raw.replace(/\s+/g," ").trim())}});
return out.join("\n")};
function points(rows){return (rows||[]).join(" ").split(/[.؟?!؛]+/).map(function(s){return s.trim()}).filter(function(s){return s.length>=20&&s.length<=140}).slice(0,6).join("\n")}
function count(){return S.units.reduce(function(a,u){return a+1+u.lessons.length},0)}
window.saveBook=function(){
var t=T(S.me.id),before=count();oSave();if(count()==before)return;
t.lsn=t.lsn||{};
S.units.forEach(function(u){if(u.st!=t.st||u.sub!=t.sub)return;u.lessons.forEach(function(l){var k=u.id+"_"+l.id,p=points(body[l.name]);if(p&&!t.lsn[k])t.lsn[k]={points:p,aud:"",pub:false,free:false}})});
save();go("t_lesson")};
})();;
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
return '<h2>اشتراكاتي</h2>'+(l.map(function(z){var t=T(z.t);return '<div class="card"><b>'+esc(t?(t.app||t.name):"")+'</b><div class="mu">'+esc(subLabel(z))+' • ينتهي '+fd(z.exp)+'</div><button style="width:100%;margin-top:8px" onclick="CONT('+z.t+')">تابع من حيث توقفت</button></div>'}).join("")||'<div class="card mu">لا توجد اشتراكات بعد. اختر معلمك من «المعلمون» ثم اضغط «اشترك».</div>')+(x?resHtml(x):"")};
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
// 5ب) تقدم الطالب، وتعديل المشرف للمعلمين والمجموعات
function lessonsOf(t){var a=[];S.units.forEach(function(u){if(u.st==t.st&&u.sub==t.sub)u.lessons.forEach(function(l){var k=u.id+"_"+l.id,d=t.lsn&&t.lsn[k];if(d&&d.pub)a.push({k:k,u:u,n:l.name,free:d.free})})});return a}
var isDone=function(tid,k){return !!(S.done&&S.done[tid+":"+k])};
window.CONT=function(tid){var t=T(tid);if(!t)return;
var l=lessonsOf(t).filter(function(x){return acc(t,x.k,x.free)}),nx=l.find(function(x){return !isDone(tid,x.k)})||l[0];
S.tab="teachers";S.pt=tid;S.sub="";S.les="";S.run=null;if(nx&&window.LS)LS.show(tid,nx.k);else render()};
if(window.LS){var oShow=LS.show;LS.show=function(tid,k){S.done=S.done||{};S.done[tid+":"+k]=1;save();oShow(tid,k)}}
window.editT=function(id){var t=T(id),n=prompt("اسم المعلم",t.name);if(n===null)return;var a=prompt("اسم تطبيق المعلم",t.app||"");if(n.trim())t.name=n.trim();if(a!==null&&a.trim())t.app=a.trim();save();render()};
window.editG=function(id){var g=S.groups.find(function(x){return x.id==id}),n=prompt("اسم المجموعة",g.title);if(n&&n.trim()){g.title=n.trim();save();render()}};
var d2=window.render;
window.render=function(){d2();
var app=document.getElementById("app");if(!app)return;
if(S.tab=="teachers"&&S.pt&&!S.run&&T(S.pt)&&S.subs.some(function(x){return x.sid==S.sid&&x.t==S.pt&&sst(x)=="a"})){
var tc=app.querySelector(".tc"),t=T(S.pt);
if(tc&&!app.querySelector("#prg")){var by={};lessonsOf(t).filter(function(x){return acc(t,x.k,x.free)}).forEach(function(x){(by[x.u.id]=by[x.u.id]||{n:x.u.name,a:[]}).a.push(x)});
var h=Object.keys(by).map(function(id){var u=by[id],n=u.a.filter(function(x){return isDone(t.id,x.k)}).length,p=Math.round(n/u.a.length*100);
return '<div style="margin-top:10px"><div class="row"><b>'+esc(u.n)+'</b><span class="mu">'+n+' / '+u.a.length+'</span></div><div style="height:8px;border-radius:4px;background:#2a2a36;margin-top:6px"><div style="height:8px;width:'+p+'%;border-radius:4px;background:var(--ac)"></div></div></div>'}).join("");
if(h)tc.insertAdjacentHTML("afterend",'<div class="card" id="prg"><b>تقدمك</b>'+h+'<button style="width:100%;margin-top:10px" onclick="CONT('+t.id+')">تابع من حيث توقفت</button></div>')}}
if(S.me&&S.me.role=="admin"&&S.tab=="admin"&&!app.querySelector("[data-edt]")){
if(S.at=="tc")app.querySelectorAll('button[onclick^="tog("]').forEach(function(b){var id=(b.getAttribute("onclick").match(/\d+/)||[])[0];if(id)b.insertAdjacentHTML("beforebegin",'<button class="gh" data-edt="1" onclick="editT('+id+')">✏️ تعديل</button>')});
if(S.at=="gr")app.querySelectorAll('button[onclick^="editP("]').forEach(function(b){var id=(b.getAttribute("onclick").match(/\d+/)||[])[0];if(id)b.insertAdjacentHTML("beforebegin",'<button class="gh" data-edt="1" onclick="editG('+id+')">الاسم</button> ')})}};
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
