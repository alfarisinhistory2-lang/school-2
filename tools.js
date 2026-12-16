// أدوات الشرح: خط زمني، خطوات، بطاقات، رسم بأجزاء تفاعلية
(function(){
var NAMES={tl:["⏳ الخط الزمني","كل سطر: السنة | الحدث"],st:["➗ خطوة بخطوة","كل خطوة في سطر"],fc:["🃏 بطاقات المراجعة","كل سطر: السؤال | الجواب"],img:["🖼️ رسم تفاعلي","اختر صورة، ثم اضغط على كل جزء لتسميته"]};
var BEST=[[/تاريخ/,["tl","fc"]],[/جغراف/,["img","fc"]],[/رياضيات|فيزياء|كيمياء/,["st","fc"]],[/أحياء|علوم|هندسة/,["img","st"]],[/./,["fc","st"]]];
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
window.TL={
save:function(k){data().tools[k]=document.getElementById("tl_"+k).value.trim();save();render();alert("تم الحفظ")},
clear:function(){if(confirm("حذف الصورة وأسماء أجزائها؟")){delete data().tools.img;save();render()}},
img:function(inp){var f=inp.files[0],d=data();if(!f||!/^image\//.test(f.type))return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);d.tools.img={src:c.toDataURL("image/jpeg",.6),pins:[]};save();render()};im.src=r.result};r.readAsDataURL(f)},
pin:function(e,el){var b=el.getBoundingClientRect(),x=((e.clientX-b.left)/b.width*100).toFixed(1),y=((e.clientY-b.top)/b.height*100).toFixed(1),n=prompt("اسم هذا الجزء");if(!n)return;data().tools.img.pins.push({x:x,y:y,t:n.trim()});save();render()},
show:function(tid,key,k){var t=T(tid),d=t.lsn[key];if(!(tmode()||acc(t,key,d.free)))return;var x=d.tools||{};
if(k=="img"){overlay(pic(x.img,false)+'<div class="mu">اضغط على الرقم لمعرفة اسم الجزء</div>');return}
var L=lines(x[k]);
if(k=="tl"){overlay(L.map(function(s){var p=parts(s);return '<div style="border-right:3px solid var(--ac);padding:0 12px 16px 0"><b style="color:#ffe3a3">'+esc(p[0])+'</b><div>'+esc(p[1])+'</div></div>'}).join(""));return}
var i=0,back=false,e=overlay('<div class="card" id="tv" style="min-height:160px;font-size:19px;line-height:1.9;text-align:center"></div><button id="tn" style="width:100%"></button>'),v=e.querySelector("#tv"),b=e.querySelector("#tn");
function draw(){if(k=="st"){v.innerHTML=L.slice(0,i+1).map(function(s,n){return '<div>'+(n+1)+'. '+esc(s)+'</div>'}).join("");b.textContent=i<L.length-1?"الخطوة التالية":"إعادة"}
else{var p=parts(L[i]);v.innerHTML='<div class="mu">'+(i+1)+' / '+L.length+(back?' • الجواب':' • السؤال')+'</div>'+esc(back?p[1]:p[0]);b.textContent=back?"البطاقة التالية":"أظهر الجواب"}}
b.onclick=function(){if(k=="st")i=i<L.length-1?i+1:0;else if(back){back=false;i=(i+1)%L.length}else back=true;draw()};draw()}};
})();
