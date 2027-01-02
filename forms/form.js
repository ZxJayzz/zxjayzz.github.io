/* 생활 양식 공통 장치 (lawnomics-tools web/forms/live/form.js, 2027-01-02)
   양식마다 다른 것은 쪽 안의 사양(JSON #fm-spec) 하나뿐이고, 입력 읽기·미리 보기·인쇄·워드 파일·글자 복사는 모두 여기서 한다.
   입력한 내용은 이 기기 안에서만 쓰고 어디로도 보내지 않는다(저장·전송·분석 이벤트에 값을 싣지 않는다).
   문서 모형(model) 하나에서 화면(docH)·글자(docT)·워드(docxXml)를 만든다. 빈 양식 파일도 같은 모형을 손글씨용(hand)으로 돌려 만든다. */
(function(root){
'use strict';
var NL=String.fromCharCode(10),NB=String.fromCharCode(160),O3='○○○';
var DIG=['','일','이','삼','사','오','육','칠','팔','구'],UNIT=['','십','백','천'],BIG=['','만','억','조'];
function han(n){var s='',g=0;while(n>0){var p=n%10000,t='',i=0;n=(n-p)/10000;while(p>0){var d=p%10;p=(p-d)/10;if(d)t=DIG[d]+UNIT[i]+t;i++}if(t)s=t+BIG[g]+s;g++}return s}
function comma(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':'&quot;'})}
function dim(y,m){return new Date(y,m,0).getDate()}
function pdate(s){var m=/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(String(s||''));if(!m)return null;var a=[+m[1],+m[2],+m[3]];return a[0]>=1900&&a[0]<=2099&&a[1]>=1&&a[1]<=12&&a[2]>=1&&a[2]<=dim(a[0],a[1])?a:null}
function kdate(a){return a[0]+'년 '+a[1]+'월 '+a[2]+'일'}
function dcmp(a,b){return (a[0]-b[0])*10000+(a[1]-b[1])*100+(a[2]-b[2])}
function addM(a,n){var y=a[0],m=a[1]-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return [y,m+1,Math.min(a[2],dim(y,m+1))]}
function addD(a,n){var d=new Date(a[0],a[1]-1,a[2]+n);return [d.getFullYear(),d.getMonth()+1,d.getDate()]}
function num(s){s=String(s===undefined||s===null?'':s).replace(/[, ]/g,'');return /^[0-9]{1,12}$/.test(s)?Number(s):null}
/* 받침에 맞는 조사. 비었거나 한글로 끝나지 않으면 둘을 함께 적는다 */
var JO={'은':['은','는','은(는)'],'이':['이','가','이(가)'],'을':['을','를','을(를)'],'와':['과','와','과(와)'],'으로':['으로','로','(으)로'],'이라':['이라','라','(이)라']};
function josa(w,k){var p=JO[k];if(!p)return '';var c=String(w||'').slice(-1).charCodeAt(0)-0xAC00;if(!(c>=0&&c<=11171))return p[2];var j=c%28;return k==='으로'?(j&&j!==8?p[0]:p[1]):(j?p[0]:p[1])}
/* 조건: 'k=v', 'k!=v', 'k'(값이 있음·켜짐), '!k', 여러 개는 &로 모두, |로 하나라도 */
function cond(v,s){if(!s)return true;return String(s).split('|').some(function(g){return g.split('&').every(function(x){var m=/^(!?)([a-z0-9_]+)(?:(!?=)(.*))?$/.exec(x.trim());if(!m)return false;var a=v[m[2]];
 if(m[3]==='=')return String(a||'')===m[4];if(m[3]==='!=')return String(a||'')!==m[4];var on=!!a&&a!=='0'&&String(a).trim()!=='';return m[1]?!on:on})})}
function fields(sp){var F={};sp.groups.forEach(function(g){g.fields.forEach(function(f){F[f.id]=f})});return F}
function shown(sp,v,id){var ok=false;sp.groups.forEach(function(g){g.fields.forEach(function(f){if(f.id===id)ok=cond(v,g.show)&&cond(v,f.show)})});return ok}
/* 값 하나를 문서에 적을 글자로. 비었으면 null */
function val(f,v,fmt){var x=v[f.id];if(x===undefined||x===null)return null;
 if(f.type==='date'){var d=pdate(x);if(!d)return null;if(fmt==='next')d=addD(d,1);if(fmt==='two')d=addM(d,24);return kdate(d)}
 if(f.type==='won'||f.type==='num'){var n=num(x);if(n===null||n===0)return null;return fmt==='han'?han(n):comma(n)}
 if(f.type==='select'){for(var i=0;i<f.opts.length;i++)if(f.opts[i][0]===x)return f.opts[i][0]===''?null:(f.opts[i][2]||f.opts[i][1]);return null}
 if(f.type==='check')return x?'예':null;
 var s=String(x).split(NL).map(function(t){return t.replace(/[ \t]+/g,' ').trim()}).join(NL).replace(/\n{3,}/g,NL+NL).trim();return s||null}
/* 손으로 적을 자리의 너비(글자 수). 긴 글이 들어갈 칸은 넓게 */
function hw(f,fmt){return f.w||(f.type==='won'?(fmt==='han'?11:9):f.type==='area'?26:f.type==='num'||f.type==='pct'?3.5:(f.max||0)>=100?16:(f.max||0)>=60?13:9)}
function nb(n){var s='';for(n=Math.round(n*3);n>0;n--)s+=NB;return s}
function gapSeg(w,u,e){var o={t:nb(w),w:w};if(u)o.u=1;if(e)o.e=1;return o}
/* 문장 속 자리 {id}, {id:han}, {id~은}을 조각으로 바꾼다. 조각: t 글자, f 넣는 자리, e 아직 빈 자리, u 손글씨용 밑줄, b 굵게 */
function segs(sp,v,mode,text,bold){var F=sp._F||(sp._F=fields(sp)),out=[],re=/\{([a-z0-9_]+)(?::([a-z]+))?(?:~([가-힣]+))?\}/g,i=0,m;
 function plain(t){if(t)out.push(bold?{t:t,b:1}:{t:t})}
 while((m=re.exec(text))){plain(text.slice(i,m.index));i=re.lastIndex;var f=F[m[1]];if(!f){plain(m[0]);continue}
  var s=val(f,v,m[2]);
  if(s!==null)out.push({t:s,f:1,b:bold?1:0});
  else if(mode==='hand'){if(f.type==='date')out.push(gapSeg(3.4,0,1),{t:'년'},gapSeg(2,0),{t:'월'},gapSeg(2,0),{t:'일'});else out.push(gapSeg(hw(f,m[2]),1,1))}
  else out.push({t:f.type==='date'?'○○○○년 ○○월 ○○일':(f.blank||O3),f:1,e:1,b:bold?1:0});
  if(m[3])plain(josa(s===null?'':s,m[3]))}
 plain(text.slice(i));return out}
/* ── 문서 모형 ── */
/* 빈 양식(hand)에서는 적어도 되고 안 적어도 되는 칸(특약, 지연손해금, 제출할 곳)의 자리를 모두 남긴다: 조건을 볼 때만 값이 있는 것으로 친다 */
function view(sp,v){var c={},k;for(k in v)c[k]=v[k];var F=sp._F||(sp._F=fields(sp));Object.keys(F).forEach(function(id){var t=F[id].type;if(t!=='select'&&t!=='check'&&!c[id]&&shown(sp,v,id))c[id]='_'});return c}
/* 손글씨용 표: 넣을 자리뿐인 칸은 밑줄을 그리지 않고 비워 둔다 */
function cell(s,mode){return mode==='hand'&&s.length&&s.some(function(x){return x.u})&&s.every(function(x){return x.u||/^[\s,.]*$/.test(x.t)})?[{t:'',e:1}]:s}
function model(sp,v,mode){var P=[],art=1,it=0,C=mode==='hand'?view(sp,v):v;
 sp.doc.forEach(function(q){var k=q[0],o=q[q.length-1],op=(o&&typeof o==='object'&&!Array.isArray(o))?o:{};
  if(!cond(C,op.if))return;
  var im=/^i([2-9])$/.exec(k);if(im){it=+im[1]-1;k='i'}else if(k!=='i')it=0;
  var S=function(t,b){return segs(sp,v,mode,t,b)};
  if(k==='a')P.push({k:'a',s:[{t:'제'+(art++)+'조 ('+q[1]+') ',b:1}].concat(S(q[2]))});
  else if(k==='i'){if(mode==='hand'&&op.hand)for(var z=0;z<op.hand;z++)P.push({k:'i',n:++it,s:[gapSeg(36,1,1)]});else P.push({k:'i',n:++it,s:S(q[1])})}
  else if(k==='tb'){var R=q[2].filter(function(r){return !(r.length%2)||cond(C,r[r.length-1].if)}).map(function(r){var c=r.length%2?r.slice(0,-1):r;return c.map(function(t,j){return j%2?cell(S(t),mode):[{t:t,b:1}]})});P.push({k:'tb',cap:q[1]?S(q[1],1):null,rows:R,h:op.h||0})}
  else if(k==='w')P.push({k:'w',r:S(q[1]),s:S(q[2]),seal:op.seal===undefined?'(서명 또는 인)':op.seal});
  else if(k==='ln'){var id=q[1],f=(sp._F||(sp._F=fields(sp)))[id],s=val(f,v);if(s===null&&mode==='hand')P.push({k:'ln',n:q[2]||5});else if(s===null)P.push({k:'p',s:[{t:O3,f:1,e:1}]});else s.split(NL+NL).forEach(function(t){P.push({k:'p',s:[{t:t,f:1}]})})}
  else if(k==='sch'){var h=HOOK[sp.slug];if(h&&h.rows){var t=h.rows(v,mode);P.push({k:'sch',head:t.head,rows:t.rows,wide:t.wide})}}
  else P.push({k:k,s:S(q[1],k==='t'||k==='h')})});
 P.air=sp.air;return P}
function plain(s){return s.map(function(x){return x.t}).join('')}
function blanks(P){var n=0;function c(s){(s||[]).forEach(function(x){if(x.e)n++})}P.forEach(function(q){c(q.s);c(q.cap);(q.k==='tb'?q.rows:[]).forEach(function(r){r.forEach(c)})});return n}
/* ── 화면 ── */
function sH(x){var t=esc(x.t).split(NL).join('<br>');if(x.f)t='<mark'+(x.e?' class="e"':'')+'>'+t+'</mark>';if(x.w)t='<u class="'+(x.u?'u':'g')+'" style="min-width:'+x.w+'em"></u>';return x.b&&!x.f?'<b>'+t+'</b>':t}
function H(s){return s.map(sH).join('')}
/* 맺는 문장부터 날짜·서명까지는 한 덩어리로 묶어 쪽이 갈라지지 않게 한다 */
function docH(P){var a=-1,h=P.map(bH);P.forEach(function(q,i){if(q.k==='d'&&a<0)a=i});if(a<0)return h.join('');if(a&&P[a-1].k==='p')a--;return h.slice(0,a).join('')+'<div class="fm-end">'+h.slice(a).join('')+'</div>'}
function bH(q){switch(q.k){
 case 't':return '<p class="fm-t">'+H(q.s)+'</p>';
 case 'h':return '<p class="fm-h">'+H(q.s)+'</p>';
 case 'i':return '<p class="fm-i"><span>'+q.n+'.</span>'+H(q.s)+'</p>';
 case 'd':return '<p class="fm-d">'+H(q.s)+'</p>';
 case 'c':return '<p class="fm-c">'+H(q.s)+'</p>';
 case 'to':return '<p class="fm-to">'+H(q.s)+'</p>';
 case 'n':return '<p class="fm-n">'+H(q.s)+'</p>';
 case 'w':return '<p class="fm-w"><span class="r">'+H(q.r)+'</span><span class="n">'+H(q.s)+'</span><span class="l">'+esc(q.seal)+'</span></p>';
 case 'ln':var h='';for(var i=0;i<q.n;i++)h+='<div class="fm-l"></div>';return h;
 case 'tb':var four=q.rows.some(function(r){return r.length===4});return (q.cap?'<p class="fm-cap">'+H(q.cap)+'</p>':'')+'<table class="fm-tb'+(q.h?' tall':'')+'"><colgroup><col class="h"><col>'+(four?'<col class="h"><col>':'')+'</colgroup><tbody>'+q.rows.map(function(r){return '<tr>'+r.map(function(c,j){return j%2?'<td'+(four&&r.length===2?' colspan="3"':'')+'>'+H(c)+'</td>':'<th scope="row">'+H(c)+'</th>'}).join('')+'</tr>'}).join('')+'</tbody></table>';
 case 'sch':return '<table class="fm-sc"><thead><tr>'+q.head.map(function(c){return '<th scope="col">'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+q.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+(esc(c)||'&nbsp;')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';
 default:return '<p>'+H(q.s)+'</p>'}}
/* ── 글자 복사 ── */
function docT(P){return P.map(function(q){switch(q.k){
 case 'tb':return (q.cap?plain(q.cap)+NL:'')+q.rows.map(function(r){var a=[];for(var j=0;j<r.length;j+=2)a.push(plain(r[j])+': '+plain(r[j+1]));return a.join(', ')}).join(NL);
 case 'sch':return [q.head].concat(q.rows).map(function(r){return r.join(' | ')}).join(NL);
 case 'i':return q.n+'. '+plain(q.s);
 case 'w':return plain(q.r)+'  '+plain(q.s)+'  '+q.seal;
 case 'ln':return '';
 default:return plain(q.s)}}).join(NL+NL)+NL}
/* ── 인쇄 창 ── */
var PCSS='@page{size:A4;margin:20mm 22mm 18mm}*{box-sizing:border-box}body{margin:0 auto;padding:24px;max-width:800px;font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;color:#111;font-size:15px;line-height:1.85;word-break:keep-all;overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
+'.bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 28px;padding:12px 14px;background:#F3F4F6;border-radius:10px;font-size:14px}.bar button{min-height:44px;padding:0 18px;border:0;border-radius:8px;background:#111;color:#fff;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer}'
+'p{margin:0 0 12px}mark{background:none;color:inherit}u{display:inline-block;text-decoration:none;height:1.15em;vertical-align:text-bottom}u.u{border-bottom:1px solid #555}.fm-end{break-inside:avoid}b{font-weight:700}'
+'.fm-t{text-align:center;font-size:24px;font-weight:800;letter-spacing:.14em;margin:0 0 26px}.fm-h{font-weight:700;margin:20px 0 6px;break-after:avoid}.fm-cap{font-weight:700;margin:14px 0 5px;break-after:avoid}'
+'.fm-i{padding-left:1.7em;text-indent:-1.7em;margin:0 0 7px}.fm-i span{display:inline-block;width:1.7em;text-indent:0}.fm-c{text-align:center;margin:18px 0}.fm-d{text-align:center;margin:26px 0 18px;break-after:avoid}.fm-to{font-size:17px;font-weight:700;margin:28px 0 0}.fm-n{font-size:13px;color:#333}'
+'.fm-w{display:flex;justify-content:flex-end;gap:14px;margin:0 0 10px;break-inside:avoid}.fm-w .r{white-space:nowrap}.fm-w .n{min-width:9em;text-align:center}.fm-w .l{color:#555;font-size:13px;white-space:nowrap}'
+'.fm-tb,.fm-sc{width:calc(100% - 1px);border-collapse:collapse;margin:0 0 14px;table-layout:fixed;font-size:14.5px;line-height:1.6}.fm-tb tr,.fm-sc tr{break-inside:avoid}.fm-tb th,.fm-tb td,.fm-sc th,.fm-sc td{border:1px solid #777;padding:7px 10px;vertical-align:middle}.fm-tb col.h{width:8.8em}.fm-tb th{background:#F4F4F4;font-weight:600;text-align:left}.fm-tb td{height:37px}.fm-tb.tall td{height:84px;vertical-align:top}.fm-sc th{background:#F4F4F4;font-weight:600}.fm-sc td,.fm-sc th{text-align:center;padding:4px 8px}.air{font-size:16px;line-height:2.1}.air .fm-t{font-size:28px;margin:24px 0 52px}.air p{margin-bottom:20px}.air .fm-tb{margin-bottom:44px;font-size:15.5px}.air .fm-tb td{height:46px}.air .fm-d{margin:72px 0 44px}.air .fm-w{margin-bottom:14px}.air .fm-to{margin-top:64px;font-size:19px}'
+'.fm-l{height:33px;border-bottom:1px solid #999}.fm-l+p,.fm-l+.fm-end{margin-top:16px}'
+'@media print{body{padding:0;max-width:none;font-size:14px;line-height:1.72}p{margin-bottom:10px}.bar{display:none}.fm-t{font-size:22px}}';
function printHtml(title,P,bar,font){return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+(font||'')+PCSS+'</style></head><body>'
 +(bar?'<div class="bar"><button type="button" onclick="window.print()">인쇄 또는 PDF로 저장</button><span>PDF로 저장하려면 인쇄 창의 ‘대상’에서 PDF를 고릅니다. 사이트 주소와 쪽 번호를 빼려면 인쇄 설정에서 머리글과 바닥글을 끕니다.</span></div>':'')+'<div class="doc'+(P.air?' air':'')+'">'+docH(P)+'</div></body></html>'}
/* ── 워드 파일(.docx) ── */
var WF='<w:rFonts w:ascii="Malgun Gothic" w:hAnsi="Malgun Gothic" w:eastAsia="맑은 고딕" w:cs="Malgun Gothic"/>';
function wr(x,sz,cs){return '<w:r><w:rPr>'+WF+(x.b?'<w:b/>':'')+(cs||'')+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/>'+(x.f?'<w:highlight w:val="yellow"/>':'')+(x.u?'<w:u w:val="single"/>':'')+'</w:rPr>'+String(x.t).split(NL).map(function(t){return '<w:t xml:space="preserve">'+esc(t)+'</w:t>'}).join('<w:br/>')+'</w:r>'}
function wp(s,o){o=o||{};var sz=o.sz||21;return '<w:p><w:pPr>'+(o.keep?'<w:keepNext/>':'')+(o.keep||o.hold?'<w:keepLines/>':'')+(o.line?'<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="999999"/></w:pBdr>':'')+(o.tabs||'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after===undefined?120:o.after)+'" w:line="'+(o.lh||298)+'" w:lineRule="auto"/>'+(o.ind?'<w:ind w:left="'+o.ind+'"'+(o.hang?' w:hanging="'+o.hang+'"':'')+'/>':'')+(o.jc?'<w:jc w:val="'+o.jc+'"/>':'')+'</w:pPr>'+s.map(function(x){return wr(x,sz,o.cs)}).join('')+'</w:p>'}
var TW=9411;
/* 아이폰·맥 미리보기는 표의 칸 너비를 안에 든 글자만큼만 잡아 빈칸이 사라진다. 한 줄의 칸마다 1포인트 높이의 빈 줄을 칸 너비만큼 넣는다. */
function tw(row){var r='<w:rPr>'+WF+'<w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>';return row.replace(/<w:tc><w:tcPr><w:tcW w:w="(\d+)"[\s\S]*?<\/w:tc>/g,function(c,w){return c.slice(0,-7)+'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>'+r+'</w:pPr><w:r>'+r+'<w:t xml:space="preserve">'+new Array(Math.floor((w-240)/20)+1).join('\u2003')+'</w:t></w:r></w:p></w:tc>'})}
function tbl(grid,rows){var bd='';['top','left','bottom','right','insideH','insideV'].forEach(function(e){bd+='<w:'+e+' w:val="single" w:sz="4" w:space="0" w:color="777777"/>'});
 var k=0;rows.some(function(r,i){if(r.indexOf('w:gridSpan')<0){k=i;return true}});
 return '<w:tbl><w:tblPr><w:tblW w:w="'+TW+'" w:type="dxa"/><w:tblBorders>'+bd+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+grid.map(function(w){return '<w:gridCol w:w="'+w+'"/>'}).join('')+'</w:tblGrid>'+rows.map(function(r,i){return i===k?tw(r):r}).join('')+'</w:tbl>'}
function tc(w,s,o){o=o||{};return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.span?'<w:gridSpan w:val="'+o.span+'"/>':'')+(o.head?'<w:shd w:val="clear" w:color="auto" w:fill="F4F4F4"/>':'')+'<w:vAlign w:val="'+(o.top?'top':'center')+'"/></w:tcPr>'+wp(s,{after:0,lh:276,sz:20,jc:o.jc})+'</w:tc>'}
function tr(cells,h){return '<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="'+(h||500)+'" w:hRule="atLeast"/></w:trPr>'+cells.join('')+'</w:tr>'}
function docxXml(P){var A=P.air,gap='<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="160" w:lineRule="exact"/></w:pPr></w:p>',b='';
 P.forEach(function(q){switch(q.k){
 case 't':b+=wp(q.s,{sz:A?40:36,jc:'center',before:A?300:0,after:A?760:300,cs:'<w:spacing w:val="50"/>'});break;
 case 'h':b+=wp(q.s,{before:200,after:80,keep:1});break;
 case 'i':b+=wp([{t:q.n+'. '}].concat(q.s),{ind:400,hang:320,after:80});break;
 case 'd':b+=wp(q.s,{jc:'center',sz:A?23:21,before:A?1000:260,after:A?640:180,keep:1});break;
 case 'c':b+=wp(q.s,{jc:'center',before:160,after:200});break;
 case 'to':b+=wp(q.s.map(function(x){var y={};for(var k in x)y[k]=x[k];y.b=1;return y}),{sz:A?28:25,before:A?900:360});break;
 case 'n':b+=wp(q.s,{sz:18});break;
 case 'w':b+=wp(q.r.concat([{t:'    '}],q.s,[{t:'    '+q.seal}]),{jc:'right',after:120,hold:1});break;
 case 'ln':for(var i=0;i<q.n;i++)b+=wp([{t:NB}],{after:60,lh:360,line:1});b+=gap;break;
 case 'tb':var four=q.rows.some(function(r){return r.length===4}),a=1760,c=four?Math.floor((TW-2*a)/2):TW-a,g=four?[a,c,a,TW-2*a-c]:[a,c];if(q.cap)b+=wp(q.cap,{before:120,after:60,keep:1});
  b+=tbl(g,q.rows.map(function(r){return tr(r.map(function(x,j){return j%2?tc(four&&r.length===2?TW-a:g[j],x,{span:four&&r.length===2?3:0,top:q.h}):tc(a,x,{head:1})}),q.h?1200:500)}))+gap;break;
 case 'sch':var w=q.wide||q.head.map(function(){return Math.floor(TW/q.head.length)});b+=tbl(w,[tr(q.head.map(function(x,j){return tc(w[j],[{t:x,b:1}],{head:1,jc:'center'})}),400)].concat(q.rows.map(function(r){return tr(r.map(function(x,j){return tc(w[j],[{t:x||NB}],{jc:'center'})}),400)})))+gap;break;
 default:b+=wp(q.s,A?{sz:23,after:280,lh:400}:{})}});
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+b
 +'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1247" w:bottom="1021" w:left="1247" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>'}
var CRCT=(function(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc(u){var c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(files){var enc=new TextEncoder(),parts=[],cen=[],off=0,cs=0;
 files.forEach(function(f){var nm=enc.encode(f[0]),d=enc.encode(f[1]),c=crc(d),h=new Uint8Array(30+nm.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(12,0x21,true);v.setUint32(14,c,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,nm.length,true);h.set(nm,30);parts.push(h,d);
  var e=new Uint8Array(46+nm.length),w=new DataView(e.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x0800,true);w.setUint16(14,0x21,true);w.setUint32(16,c,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);w.setUint16(28,nm.length,true);w.setUint32(42,off,true);e.set(nm,46);cen.push(e);
  off+=h.length+d.length;cs+=e.length});
 var z=new Uint8Array(22),y=new DataView(z.buffer);y.setUint32(0,0x06054b50,true);y.setUint16(8,files.length,true);y.setUint16(10,files.length,true);y.setUint32(12,cs,true);y.setUint32(16,off,true);return parts.concat(cen,[z])}
function docxParts(P){return zip([
 ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
 ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
 ['word/document.xml',docxXml(P)]])}
/* ── 양식마다 다른 셈: rows 표, warn 알림(막지 않고 알리기만) ── */
function today(){var d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()]}
var HOOK={
'payment-pledge':{
 /* 나누어 갚는 일정: 매월 같은 날, 끝에 남는 금액은 마지막 회차에. 회차가 60회를 넘으면 표를 만들지 않는다 */
 plan:function(v){var t=num(v.amt),m=num(v.each),d=pdate(v.first);if(v.way!=='div'||!t||!m||!d||m>t)return null;var n=Math.ceil(t/m);if(n>60)return null;var L=[],r=t,i;for(i=0;i<n;i++){var p=Math.min(m,r);r-=p;L.push([i+1,addM(d,i),p,r])}return L},
 rows:function(v,mode){var L=this.plan(v),h=['회차','갚는 날','갚을 금액','남는 금액'],w=[1100,3200,2600,2511];if(L)return {head:h,wide:w,rows:L.map(function(x){return [String(x[0]),kdate(x[1]),comma(x[2])+'원',comma(x[3])+'원']})};
  var n=mode==='hand'?(v.gc?12:6):3,R=[];for(var i=0;i<n;i++)R.push([String(i+1),'년'+NB+NB+NB+NB+'월'+NB+NB+NB+NB+'일','원','원']);return {head:h,wide:w,rows:R}},
 warn:function(v){var w=[],t=num(v.amt),m=num(v.each);if(v.way==='div'){if(t&&m&&m>t)w.push('한 번에 갚을 금액이 전체 금액보다 많습니다.');else if(t&&m&&Math.ceil(t/m)>60)w.push('나누어 갚는 횟수가 60회를 넘습니다. 한 번에 갚을 금액을 늘려 주세요.');
  var L=this.plan(v);if(L)w.push('모두 '+L.length+'회로 나누어 '+kdate(L[L.length-1][1])+'에 끝납니다.')}
  var r=parseFloat(v.rate);if(v.ir==='y'&&r>20)w.push('빌린 돈의 이자는 연 20%를 넘길 수 없고, 넘는 부분은 무효입니다(이자제한법 제2조 제1항·제3항).');return w}},
'lease-termination-arrears':{warn:function(v){var a=num(v.arr),r=num(v.rent),n=v.kind==='shop'?3:2;if(!a||!r)return [];if(a<r*n)return ['밀린 금액이 월세 '+n+'개월분('+comma(r*n)+'원)보다 적어 아직 계약을 해지할 수 없습니다. 기한을 정해 갚으라고 요구하는 내용으로 보냅니다.'];return ['밀린 금액이 월세 '+n+'개월분('+comma(r*n)+'원) 이상이어서 계약을 해지할 수 있습니다.']}},
'lease-renewal-request':{warn:function(v){var e=pdate(v.end);if(!e)return [];var a=addM(e,-6),b=addM(e,-2),s=pdate(v.sg)||today(),w=['임대차가 끝나기 6개월 전은 '+kdate(a)+', 2개월 전은 '+kdate(b)+'입니다. 집주인이 이 사이에 받도록 보냅니다.'];if(dcmp(s,b)>=0)w.push('작성일이 계약 종료일의 2개월 전이거나 그보다 늦습니다. 갱신을 요구할 수 있는 기간이 지났을 수 있으니 계약이 끝나는 날을 다시 확인해 주세요.');else if(dcmp(s,a)<0)w.push('아직 갱신을 요구할 수 있는 기간이 시작되지 않았습니다.');return w}},
'lease-end-notice':{warn:function(v){var e=pdate(v.end);if(v.mode!=='end'||!e)return [];var b=addM(e,-2),s=pdate(v.sg)||today(),w=['임대차가 끝나기 2개월 전은 '+kdate(b)+'입니다. 집주인이 그 전에 받도록 보냅니다.'];if(dcmp(s,b)>=0)w.push('작성일이 계약 종료일의 2개월 전이거나 그보다 늦습니다. 계약이 이미 자동으로 갱신되었다면 ‘갱신된 계약을 중간에 끝낼 때’를 고릅니다.');return w}},
'resignation-letter':{warn:function(v){var a=pdate(v.sg),b=pdate(v.last);if(!a||!b)return [];if(dcmp(b,a)<0)return ['퇴사일이 작성일보다 이르니 날짜를 확인해 주세요.'];if(dcmp(b,addM(a,1))<0)return ['작성일부터 퇴사일까지 한 달이 되지 않습니다. 회사와 퇴사일을 먼저 협의해 두면 분쟁을 줄일 수 있습니다.'];return []}},
'free-lease-agreement':{warn:function(v){var a=pdate(v.from),b=pdate(v.to);return v.term!=='open'&&a&&b&&dcmp(b,a)<=0?['끝나는 날이 시작하는 날보다 이르니 날짜를 확인해 주세요.']:[]}},
'claim-assignment-notice':{warn:function(v){return v.rname&&v.oname&&v.rname===v.oname?['양도인과 양수인의 이름이 같으니 확인해 주세요.']:[]}},
'settlement-agreement':{warn:function(v){return v.kind==='crim'&&v.pay==='later'?['합의금을 아직 받지 않아 ‘돈을 모두 받은 뒤 처벌불원서를 써 준다’는 조항이 들어갑니다.']:[]}}
};
function warns(sp,v){var h=HOOK[sp.slug];return h&&h.warn?h.warn(v):[]}
var FM={model:model,docH:docH,docT:docT,printHtml:printHtml,docxParts:docxParts,docxXml:docxXml,blanks:blanks,warns:warns,fields:fields,cond:cond,han:han,josa:josa,addM:addM,num:num,pdate:pdate,HOOK:HOOK};
if(typeof module!=='undefined'&&module.exports){module.exports=FM;return}
root.FM=FM;
/* ── 화면 연결 ── */
function init(){var se=document.getElementById('fm-spec');if(!se)return;var sp=JSON.parse(se.textContent),F=fields(sp),box=document.getElementById('fm-box'),doc=document.getElementById('fm-doc'),msg=document.getElementById('fm-msg'),st=document.getElementById('fm-st'),wl=document.getElementById('fm-warn'),T,V={};
 function el(id){return document.getElementById('f_'+id)}
 function read(){var v={};Object.keys(F).forEach(function(id){var e=el(id);if(!e)return;v[id]=F[id].type==='check'?(e.checked?'1':''):e.value});
  /* 감춘 칸의 값은 문서에 쓰지 않는다 */
  Object.keys(F).forEach(function(id){if(!shown(sp,v,id)&&F[id].type!=='select')v[id]=''});return v}
 function ev(kind){try{if(typeof window.gtag==='function')window.gtag('event','form_use',{form:sp.slug,kind:kind})}catch(e){}}
 function check(v){var bad=[];Object.keys(F).forEach(function(id){var f=F[id],e=el(id),x=String(v[id]||'').trim(),no=false;if(!e||f.type==='check'||f.type==='select')return;
  if(x&&(f.type==='won'||f.type==='num'))no=num(x)===null||num(x)===0;if(x&&f.type==='date')no=!pdate(x);if(x&&f.type==='pct')no=!/^[0-9]{1,2}([.][0-9]{1,2})?$/.test(x);if(f.type==='date'&&e.validity&&e.validity.badInput)no=true;
  e.classList.toggle('bad',no);if(no){e.setAttribute('aria-invalid','true');bad.push(f.label)}else e.removeAttribute('aria-invalid')});return bad}
 function any(v){return Object.keys(F).some(function(id){var f=F[id];return f.type!=='select'&&f.type!=='check'&&!f.keep&&String(v[id]||'').trim()!==''})}
 function run(){V=read();sp.groups.forEach(function(g,i){var b=document.getElementById('fm-g'+i);if(b)b.hidden=!cond(V,g.show);g.fields.forEach(function(f){var w=document.getElementById('w_'+f.id);if(w)w.hidden=!cond(V,f.show)})});
  var P=model(sp,V,'fill'),n=blanks(P),bad=check(V),w=bad.length?[bad.join(', ')+' 칸을 확인해 주세요. 금액은 숫자로만, 날짜는 1900년부터 2099년까지 넣을 수 있습니다.']:any(V)?warns(sp,V):[];
  doc.innerHTML=docH(P);st.textContent=n?'빈칸 '+n+'곳이 남았습니다.':'빈칸을 모두 채웠습니다.';
  wl.innerHTML=w.map(function(x){return '<li>'+esc(x)+'</li>'}).join('');wl.className='fm-warn'+(bad.length?' bad':'')}
 box.addEventListener('input',function(){clearTimeout(T);T=setTimeout(run,120)});box.addEventListener('change',run);
 box.addEventListener('focusout',function(e){var id=(e.target.id||'').replace(/^f_/,''),f=F[id];if(f&&f.type==='won'){var n=num(e.target.value);if(n)e.target.value=comma(n)}});
 function fill(o){Object.keys(F).forEach(function(id){var f=F[id],e=el(id);if(!e)return;var x=o[id];if(f.type==='check')e.checked=x===undefined?!!f.def:!!x;else if(f.type==='select')e.value=x===undefined?(f.def===undefined?f.opts[0][0]:f.def):x;else e.value=x===undefined?'':x});run()}
 function onc(id,fn){var b=document.getElementById(id);if(b)b.addEventListener('click',fn)}
 function P0(){return model(sp,read(),any(read())||sp.noword?'fill':'hand')}   /* noword(자필 유언장): 손으로 채우는 빈 양식을 만들지 않는다 */
 onc('fm-print',function(){var w=null;ev('print');try{w=window.open('','_blank')}catch(e){w=null}if(!w){msg.textContent='팝업이 차단되어 인쇄 화면을 열지 못했습니다. 팝업을 허용하거나 워드 파일을 내려받아 주세요.';return}w.document.open();w.document.write(printHtml(sp.file,P0(),1));w.document.close();msg.textContent='새 창에서 인쇄하거나 PDF로 저장할 수 있습니다.'});
 onc('fm-word',function(){ev('word');var u=URL.createObjectURL(new Blob(docxParts(P0()),{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})),a=document.createElement('a');a.href=u;a.download=sp.file+'.docx';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},2000);msg.textContent='워드 파일에서 형광펜으로 표시한 부분을 고치거나 지울 수 있습니다.'});
 onc('fm-copy',function(){ev('copy');var t=docT(model(sp,read(),'fill'));function done(ok){msg.textContent=ok?'문서 내용을 복사했습니다.':'복사하지 못했습니다. 미리 보기에서 직접 선택해 복사해 주세요.'}
  function old(){try{var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.left='-9999px';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();return ok}catch(e){return false}}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(old())});else done(old())});
 onc('fm-ex',function(){ev('example');var v=read();if(any(v)&&!window.confirm('입력한 내용을 지우고 예시로 채울까요?'))return;fill(sp.example);msg.textContent='예시를 채웠습니다.'});
 onc('fm-clear',function(){fill({});msg.textContent='모두 지웠습니다.'});
 Array.prototype.forEach.call(document.querySelectorAll('a[data-fm]'),function(a){a.addEventListener('click',function(){ev(a.getAttribute('data-fm'))})});
 run()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(typeof window!=='undefined'?window:this);
