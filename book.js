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
})();
