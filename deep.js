
var posts=[
["2026.12.23 · 2 min · Phoel","你要寫雲浮","你要寫雲浮，就不能只寫雲浮。","To Write of Yunfu","linear-gradient(140deg,rgba(201,162,77,.88),rgba(240,214,160,.82))"],
["2026.12.22 · 60 sec · 小 Chat","歸雲社區","何須他鄉覓繁華，故鄉亦有萬丈光。","Guiyun Community","linear-gradient(140deg,rgba(217,180,106,.88),rgba(240,214,160,.82))"],
["2026.12.22 · 5 sec · 點點","紅紙船","第一次在本機、而非雲端做成的影片。留作紀念。","The Red Paper Boat","linear-gradient(140deg,rgba(190,60,60,.85),rgba(90,140,170,.8))"],
["2026.12.18 · 18 sec","鳳鳴歸雲","鳳凰飛過天街，落在園林，回首清嘯。","The Phoenix Comes Home","linear-gradient(140deg,rgba(220,80,50,.82),rgba(240,140,60,.78))"],
["2026.12.16 · 3 min","稱心","她在家裡已經許久不曾這樣笑過了。","Her Heart’s Desire","linear-gradient(140deg,rgba(217,164,65,.85),rgba(230,190,90,.78))"],
["2026.12.16 · 3 min","如願","從前她在人堆裡也是一眼就能認出來的。","As He Had Wished","linear-gradient(140deg,rgba(124,93,220,.82),rgba(167,139,250,.78))"],
["2026.12.15 · 1 min","薄倖","此生曾許一人痴，花窗共綰鬢邊絲。","","linear-gradient(140deg,rgba(80,110,180,.82),rgba(110,160,220,.78))"],
["2026.12.15 · 1 min","自是為賦新詩強說愁","一夜寒燈照白頭，半生零落付東流。","","linear-gradient(140deg,rgba(60,140,130,.82),rgba(90,180,160,.78))"],
["2026.12.14 · 1 min","漁父 · 續貂四首","李煜原作一首，狗尾續貂四首。","","linear-gradient(140deg,rgba(70,130,90,.82),rgba(120,180,120,.78))"],
["2026.12.14 · 4 min","Within a Few Inches","方寸之間。同一個小故事，寫了兩遍。","","linear-gradient(140deg,rgba(190,110,150,.82),rgba(225,150,180,.78))"],
["2026.11.11 · 1 min","星河入酒","醉邀明月斟滄海，笑攬星河入酒中。","","linear-gradient(140deg,rgba(50,60,130,.85),rgba(90,110,190,.8))"],
["2026.10.20 · 1 min","討天子檄","看《蘭香如故》，戲作小檄文一篇。","","linear-gradient(140deg,rgba(120,70,50,.85),rgba(170,110,75,.8))"],
["2026.12.13 · 2 min","Hello, Blog","Writing here is keeping. 想寫的東西，寫在自己站上才算留下。","","linear-gradient(140deg,rgba(40,40,45,.88),rgba(80,75,65,.82))"]
];
;

var page=0,per=5,pages=Math.ceil(posts.length/per);
function renderFolder(anim){if(!document.getElementById('files'))return;
 var slice=posts.slice(page*per,page*per+per);
 document.getElementById('files').innerHTML=slice.map(function(p,j){
  var i=page*per+j,top=36+j*86,rot=(j-2)*1.1,x=(j-2)*10;
  return '<a class="file'+(anim?' flip':'')+'" href="#article" data-i="'+i+'" style="background:'+p[4].replace(/\.[0-9]+\)/g,'.97)')+';top:'+top+'px;z-index:'+(10+j)+';transform:rotate('+rot+'deg) translateX('+x+'px)"><p class="date">'+(i+1)+' · '+p[0]+'</p><h2>'+p[1]+'</h2><p class="ex">'+p[2]+'</p>'+(p[3]?'<p class="ex-en">'+p[3]+'</p>':'')+'</a>';}).join('');
 var a=page*per+1,b=Math.min(posts.length,page*per+per);
 document.getElementById('range').textContent=a+' – '+b+' / '+posts.length;
 document.getElementById('front-range').textContent=a+' – '+b;
 document.getElementById('prev').disabled=page===0;
 document.getElementById('next').disabled=page>=pages-1;
 document.getElementById('dots').innerHTML=Array.from({length:pages},function(_,k){return '<i class="'+(k===page?'on':'')+'"></i>'}).join('');
 /* whole-card tap handled by delegated listener below */
}
function go(d){var n=Math.min(pages-1,Math.max(0,page+d));if(n!==page){page=n;renderFolder(true);}}
var _n=document.getElementById('next'),_p=document.getElementById('prev'),_f=document.getElementById('folder');
if(_n)_n.onclick=function(){go(1)};if(_p)_p.onclick=function(){go(-1)};
if(_f)_f.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.file'))return;if(page<pages-1)go(1);else{page=0;renderFolder(true);}});

function openArticle(i){var slugs=['xieyunfu','guiyun','paper-boat','fengming','chengxin','ruyuan','boxin','qiangchou','yufu','fangcun','xinghe','xiwen','hello'];if(slugs[i])location.href='/blog/'+slugs[i]+'/';}
document.addEventListener('click',function(e){
 var c=e.target.closest?e.target.closest('.file'):null;
 if(!c)return;
 e.preventDefault();e.stopPropagation();
 openArticle(+c.dataset.i);
},true);
if(document.getElementById('files'))renderFolder(false);
var curView=null;
var names={home:1,kin:1,phoel:1,anmeng:1,room:1,chat:1,blog:1,article:1,guestbook:1,photos:1,enlarge:1,share:1};
/* Source stack: Back returns to the page you actually came from.
   No fixed parent, no default jump to Blog. Deep-linking into a page
   with no source leaves Back hidden instead of inventing a parent. */
var navStack=[];
function showView(h){
 if(!names[h])h='home';
 document.querySelectorAll('.view').forEach(function(v){v.classList.toggle('on',v.id==='v-'+h)});
 document.body.dataset.view=h;
 curView=h;
 var bb=document.getElementById('backBtn');
 var parents={blog:'home',kin:'home',phoel:'kin',anmeng:'kin',room:'kin',chat:'kin',article:'blog',photos:'home',enlarge:'photos',share:'enlarge',guestbook:'home'};
 if(bb){var hasPrev=h!=='home'&&(navStack.length>0||!!parents[h]);bb.style.visibility='visible';bb.style.display='';bb.style.opacity=hasPrev?'1':'0.55';bb.disabled=!hasPrev;bb.setAttribute('aria-hidden','false');bb.setAttribute('aria-disabled',hasPrev?'false':'true');}
 window.scrollTo(0,0);
}
function navigate(h){if(window.__routes&&window.__routes[h]){location.href=window.__routes[h];return;}}
function setView(h){navigate(h);}
var _bb=document.getElementById('backBtn');if(_bb)_bb.addEventListener('click',function(e){e.preventDefault();var parents={blog:'/',kin:'/',phoel:'/kin/',anmeng:'/kin/',room:'/kin/',chat:'/kin/',photos:'/phoel/',enlarge:'/phoel/photos/',share:'/phoel/enlarge/'+location.search,guestbook:'/'};location.href=parents[curView]||'/';});
/* Internal links navigate explicitly (hash alone is unreliable in local previews). */
document.addEventListener('click',function(e){
 var a=e.target.closest?e.target.closest('a[href^="#"]'):null;
 if(!a||a.classList.contains('file'))return;
 var h=(a.getAttribute('href')||'').slice(1);
 if(!names[h])return;
 e.preventDefault();e.stopPropagation();
 navigate(h);
});

function qrCode(text){
  var EXP=[],LOG=[],x=1,i;
  for(i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d;}
  for(i=255;i<512;i++)EXP[i]=EXP[i-255];
  function mul(a,b){return a&&b?EXP[LOG[a]+LOG[b]]:0;}
  var EC=[[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27]]; // ec per block, blocks, data per block
  var bytes=[],j;
  for(i=0;i<text.length;i++){var c=text.charCodeAt(i);
    if(c<128)bytes.push(c);else if(c<2048)bytes.push(192|(c>>6),128|(c&63));
    else bytes.push(224|(c>>12),128|((c>>6)&63),128|(c&63));}
  var v=0;while(v<6&&bytes.length>EC[v][1]*EC[v][2]-2)v++;
  if(v>5)throw new Error('too long');
  var ecLen=EC[v][0],nBlk=EC[v][1],dLen=EC[v][2],cap=nBlk*dLen,ver=v+1;
  var bits=[];
  function put(val,len){for(var k=len-1;k>=0;k--)bits.push((val>>k)&1);}
  put(4,4);put(bytes.length,8);
  for(i=0;i<bytes.length;i++)put(bytes[i],8);
  put(0,Math.min(4,cap*8-bits.length));
  while(bits.length%8)bits.push(0);
  var data=[];for(i=0;i<bits.length;i+=8){var b=0;for(j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b);}
  for(i=0;data.length<cap;i++)data.push(i%2?0x11:0xec);
  // Reed-Solomon generator
  var gen=[1];
  for(i=0;i<ecLen;i++){var ng=new Array(gen.length+1).fill(0);
    for(j=0;j<gen.length;j++){ng[j]^=gen[j];ng[j+1]^=mul(gen[j],EXP[i]);}gen=ng;}
  function ecOf(block){var r=new Array(ecLen).fill(0);
    for(var a=0;a<block.length;a++){var f=block[a]^r.shift();r.push(0);
      if(f)for(var b=0;b<ecLen;b++)r[b]^=mul(gen[b+1],f);}
    return r;}
  var blocks=[],ecs=[];
  for(i=0;i<nBlk;i++){var bl=data.slice(i*dLen,(i+1)*dLen);blocks.push(bl);ecs.push(ecOf(bl));}
  var out=[];
  for(i=0;i<dLen;i++)for(j=0;j<nBlk;j++)out.push(blocks[j][i]);
  for(i=0;i<ecLen;i++)for(j=0;j<nBlk;j++)out.push(ecs[j][i]);
  // matrix
  var N=ver*4+17,m=[],fn=[];
  for(i=0;i<N;i++){m.push(new Array(N).fill(0));fn.push(new Array(N).fill(0));}
  function set(px,py,val){if(px>=0&&px<N&&py>=0&&py<N){m[py][px]=val;fn[py][px]=1;}}
  function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){
    var d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,(d===3||d<=1)?1:0);}}
  finder(3,3);finder(N-4,3);finder(3,N-4);
  for(i=8;i<N-8;i++){set(i,6,i%2?0:1);set(6,i,i%2?0:1);}
  var ALIGN=[[],[6,18],[6,22],[6,26],[6,30],[6,34]];
  var al=ALIGN[v];
  for(i=0;i<al.length;i++)for(j=0;j<al.length;j++){
    if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0))continue;
    for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)
      set(al[j]+dx,al[i]+dy,Math.max(Math.abs(dx),Math.abs(dy))===1?0:1);}
  for(i=0;i<9;i++){if(!fn[8][i]){fn[8][i]=1;}if(!fn[i][8]){fn[i][8]=1;}}
  for(i=0;i<8;i++){fn[8][N-1-i]=1;fn[N-1-i][8]=1;fn[8][i]=1;fn[i][8]=1;}
  set(8,N-8,1);
  // place data, mask 0: (row+col) even -> flip
  var bitIdx=0,total=out.length*8;
  for(var col=N-1;col>0;col-=2){
    if(col===6)col=5;
    for(var vert=0;vert<N;vert++)for(var k=0;k<2;k++){
      var px=col-k,up=((col+1)&2)===0,py=up?N-1-vert:vert;
      if(fn[py][px])continue;
      var bit=bitIdx<total?(out[bitIdx>>3]>>(7-(bitIdx&7)))&1:0;bitIdx++;
      if((px+py)%2===0)bit^=1;
      m[py][px]=bit;
    }
  }
  // format information for level M (00) + mask 0, BCH computed
  var fmt=0,rem=fmt;
  for(i=0;i<10;i++)rem=(rem<<1)^(((rem>>9)&1)?0x537:0);
  var fbits=((fmt<<10)|rem)^0x5412;
  function fbit(k){return (fbits>>k)&1;}   // k = 14 is the first bit written
  for(i=0;i<6;i++)m[8][i]=fbit(14-i);
  m[8][7]=fbit(8);m[8][8]=fbit(7);m[7][8]=fbit(6);
  for(i=0;i<6;i++)m[5-i][8]=fbit(5-i);
  for(i=0;i<7;i++)m[N-1-i][8]=fbit(14-i);
  for(i=0;i<8;i++)m[8][N-8+i]=fbit(7-i);
  m[N-8][8]=1;
  return {size:N,get:function(px,py){return m[py][px];}};
}

function drawQR(){try{var c=document.getElementById('sc-qr');if(!c)return;var q=qrCode('https://iupp.me/phoel/'),x=c.getContext('2d'),cell=212/q.size;x.fillStyle='#fff';x.fillRect(0,0,212,212);x.fillStyle='#1c1a16';for(var gy=0;gy<q.size;gy++)for(var gx=0;gx<q.size;gx++)if(q.get(gx,gy))x.fillRect(gx*cell,gy*cell,cell+0.6,cell+0.6);}catch(e){}}
document.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('.ph-tile'):null;if(!t)return;var img=t.querySelector('img');var q='?src='+encodeURIComponent(img.src)+'&en='+encodeURIComponent(t.dataset.en)+'&zh='+encodeURIComponent(t.dataset.zh);location.href='/phoel/enlarge/'+q;});
(function(){var q=new URLSearchParams(location.search),src=q.get('src'),en=q.get('en'),zh=q.get('zh');if(!src)return;
 var ei=document.getElementById('en-img');if(ei){ei.src=src;ei.alt=en||'';document.getElementById('en-cap').textContent=en||'';document.getElementById('en-zh').textContent=zh||'';var a=document.getElementById('to-share');if(a)a.href='/phoel/share/'+location.search;}
 var si=document.getElementById('sc-img');if(si){si.src=src;document.getElementById('sc-cap').textContent=en||'';document.getElementById('sc-zh').textContent=zh||'';}
})();
drawQR();


(function(){
var PHOTOS=[{"src": "/phoel/assets/photo-01.jpg", "alt": "Rainy harbour, colourful playground", "en": "Rainy harbour", "zh": "雨天的海濱", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-02.jpg", "alt": "Hotel atrium restaurant", "en": "Hotel atrium", "zh": "酒店中庭", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-03.jpg", "alt": "Apple Store, Causeway Bay", "en": "Apple Store", "zh": "銅鑼灣", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-04.jpg", "alt": "Tower by the harbour at dusk", "en": "Harbour tower", "zh": "海旁高樓", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-05.jpg", "alt": "Victoria Harbour at night", "en": "Victoria Harbour", "zh": "維港夜景", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-06.jpg", "alt": "Old tower lit red and gold", "en": "Old tower, lit up", "zh": "燈火古樓", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-07.jpg", "alt": "Hotel room, suitcase by the door", "en": "Hotel room", "zh": "酒店房間", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-08.jpg", "alt": "Lantern archway at dusk", "en": "Lantern archway", "zh": "燈籠拱門", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-09.jpg", "alt": "Corridor of red lanterns", "en": "Red lanterns", "zh": "紅燈籠長廊", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-10.jpg", "alt": "Green Xiaomi YU7 Max", "en": "Green Xiaomi YU7 Max", "zh": "小米 YU7 Max", "w": 1400, "h": 1400}, {"src": "/phoel/assets/photo-11.jpg", "alt": "City at night from above", "en": "City at night", "zh": "夜晚的城市", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-12.jpg", "alt": "Golden glass towers", "en": "Golden towers", "zh": "金色大樓", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-13.jpg", "alt": "Ruins of St. Paul's, Macau", "en": "Ruins of St. Paul's", "zh": "澳門大三巴", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-14.jpg", "alt": "Fountain with a winged statue", "en": "Winged fountain", "zh": "金色噴泉", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-15.jpg", "alt": "The Londoner Macao, Big Ben", "en": "The Londoner", "zh": "澳門倫敦人", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-16.jpg", "alt": "The Venetian Macao, indoor street", "en": "The Venetian", "zh": "威尼斯人", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-17.jpg", "alt": "Golden armillary sphere", "en": "Armillary sphere", "zh": "金色渾天儀", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-18.jpg", "alt": "Hotel suite living room", "en": "Hotel suite", "zh": "酒店套房", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-19.jpg", "alt": "The Venetian, another angle", "en": "The Venetian", "zh": "威尼斯人", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-20.jpg", "alt": "The Londoner at night", "en": "The Londoner", "zh": "澳門倫敦人", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-21.jpg", "alt": "The Londoner lobby fountain", "en": "Lobby fountain", "zh": "大堂噴泉", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-22.jpg", "alt": "Hotel bedroom at night", "en": "Hotel bedroom", "zh": "酒店臥室", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-23.jpg", "alt": "Wukang Building, Shanghai", "en": "Wukang Building", "zh": "武康大樓", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-24.jpg", "alt": "Giant Disney bear", "en": "Giant bear", "zh": "迪士尼大熊", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-25.jpg", "alt": "Lucifer the cat", "en": "Lucifer", "zh": "路西法貓", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-26.jpg", "alt": "Lotso bears", "en": "Lotso", "zh": "草莓熊", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-27.jpg", "alt": "White classical building", "en": "White building", "zh": "白色建築", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-28.jpg", "alt": "Rocky shore in the sun", "en": "Rocky shore", "zh": "陽光石灘", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-29.jpg", "alt": "Beach from above", "en": "Beach from above", "zh": "海灘俯瞰", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-30.jpg", "alt": "Inside a white church", "en": "Inside the church", "zh": "教堂內部", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-31.jpg", "alt": "Temple with a dragon roof", "en": "Dragon-roof temple", "zh": "古廟龍脊", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-32.jpg", "alt": "Stone paifang in the old town", "en": "Stone paifang", "zh": "石牌坊", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-33.jpg", "alt": "Boat on a water-town canal", "en": "Water-town boat", "zh": "水鄉小船", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-34.jpg", "alt": "Street in Japan", "en": "Street in Japan", "zh": "日本街頭", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-35.jpg", "alt": "Gallery stairwell", "en": "Gallery stairs", "zh": "畫廊樓梯", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-36.jpg", "alt": "Long arched tunnel", "en": "Arched tunnel", "zh": "拱形隧道", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-37.jpg", "alt": "Guanyin statue above long stairs", "en": "Guanyin above the stairs", "zh": "山頂觀音", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-38.jpg", "alt": "Riverside pier", "en": "Riverside pier", "zh": "江邊碼頭", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-39.jpg", "alt": "Golden statue by the palms", "en": "Golden statue", "zh": "金色雕像", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-40.jpg", "alt": "Golden standing Buddha", "en": "Golden Buddha", "zh": "金身大佛", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-41.jpg", "alt": "Hongyadong, Chongqing at night", "en": "Hongyadong", "zh": "洪崖洞", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-42.jpg", "alt": "Chongqing riverfront at night", "en": "Chongqing riverfront", "zh": "重慶江邊", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-43.jpg", "alt": "Glass spiral staircase", "en": "Glass staircase", "zh": "玻璃旋梯", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-44.jpg", "alt": "Light rail curving over the river", "en": "Light rail", "zh": "輕軌彎道", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-45.jpg", "alt": "Hotel room, morning after", "en": "Hotel room", "zh": "酒店房間", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-46.jpg", "alt": "Lakeside path, tall trees", "en": "Lakeside path", "zh": "湖邊步道", "w": 1050, "h": 1400}, {"src": "/phoel/assets/photo-47.jpg", "alt": "Zhengyi Gate, Xizhou", "en": "Zhengyi Gate", "zh": "正義門", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-48.jpg", "alt": "Old-town paifang", "en": "Old-town paifang", "zh": "古城牌坊", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-49.jpg", "alt": "Hotel room with green curtains", "en": "Hotel room", "zh": "酒店房間", "w": 1400, "h": 1050}, {"src": "/phoel/assets/photo-50.jpg", "alt": "Golden Dai-style gate", "en": "Dai-style gate", "zh": "傣式大門", "w": 1400, "h": 1050}];
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function initWall(id,statusId){
 var wall=document.getElementById(id),sentinel=document.querySelector('[data-wall-sentinel="'+id+'"]'),
     status=document.getElementById(statusId),shown=0,busy=false;
 if(!wall||!sentinel)return null;
 function visible(){var v=wall.closest('.view');return !v||v.classList.contains('on');}
 function appendBatch(){
  if(busy||shown>=PHOTOS.length)return;busy=true;
  var batch=Math.floor(shown/10),html='';
  for(var i=shown;i<Math.min(shown+10,PHOTOS.length);i++){
   var p=PHOTOS[i];
   html+='<figure class="ph-tile" data-i="'+i+'" data-en="'+esc(p.en)+'" data-zh="'+esc(p.zh)+'" '
        +'style="animation-delay:'+((i-shown)*70)+'ms">'
        +'<div class="ph"><img class="face" src="'+p.src+'" alt="'+esc(p.alt)+'" loading="'+(batch===0?'eager':'lazy')+'" decoding="async"></div>'
        +'<figcaption><span class="cap-en">'+esc(p.en)+'</span><span class="zh cap-zh">'+esc(p.zh)+'</span></figcaption></figure>';
  }
  wall.insertAdjacentHTML('beforeend',html);
  shown=Math.min(shown+10,PHOTOS.length);busy=false;
  if(status)status.textContent=shown+' / 50 · 原序漸進，捲動續出 · 點任意一張做分享卡';
  if(shown>=PHOTOS.length){sentinel.textContent='五十格齊了 · Fifty frames';sentinel.classList.add('done');}
 }
 function maybe(){if(!visible()||shown>=PHOTOS.length)return;
  var r=sentinel.getBoundingClientRect();
  if(r.top<window.innerHeight+320)appendBatch();}
 appendBatch(); /* first 10, original order */
 if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){if(es[0].isIntersecting)maybe();},
   {rootMargin:'320px 0px'}).observe(sentinel);
 }
 var lastCheck=0;
 addEventListener('scroll',function(){var now=Date.now();
  if(now-lastCheck>120){lastCheck=now;maybe();}},{passive:true});
 setInterval(maybe,900); /* fallback: webviews that throttle IO/rAF */
 sentinel.addEventListener('click',appendBatch); /* manual fallback */
 return {count:function(){return shown;},next:appendBatch};
}
window.__photoWalls={photos:initWall('photos-wall','photos-status'),
                     phoel:initWall('phoel-photos','phoel-status')};
})();
window.__routes={home:'/',kin:'/kin/',room:'/iuppme/',phoel:'/phoel/',anmeng:'/zhao-anmeng/',chat:'/chat/',blog:'/blog/',guestbook:'/guestbook/',photos:'/phoel/photos/',enlarge:'/phoel/enlarge/',share:'/phoel/share/'};
(function(){var p=location.pathname;var rev={};Object.keys(window.__routes).forEach(k=>rev[window.__routes[k]]=k);var v=rev[p]||'blog';window.__routeInit=false;showView(v);window.__routeInit=true;})();

/* Wordmark black key: visible key (SVG rect y=2..102/104) exactly m-height, bottom on baseline */
(function(){function fit(){document.querySelectorAll('.wordmark').forEach(function(wm){var me=wm.querySelector('.me'),k=wm.querySelector('.blackkey');if(!me||!k)return;var cs=getComputedStyle(me),fs=parseFloat(cs.fontSize),S=4,cv=document.createElement('canvas').getContext('2d');cv.font=cs.fontWeight+' '+(fs*S)+'px '+cs.fontFamily;var asc=cv.measureText('m').actualBoundingBoxAscent/S;if(!asc)return;var h=asc*104/100;k.style.height=h+'px';k.style.transform='none';var probe=document.createElement('span');probe.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';me.appendChild(probe);var baseline=probe.getBoundingClientRect().top;probe.remove();var kr=k.getBoundingClientRect();k.style.transform='translateY('+(baseline-(kr.bottom-h*2/104))+'px)';});}
fit();addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);})();

/* Seal pinned to the photo itself: centre on the top edge, visible width about 18% of
   the photo width (1.0 proportion), half in half out - any aspect ratio. */
(function(){function pin(){document.querySelectorAll('.paper-seal').forEach(function(seal){
 var box=seal.parentElement,img=box?box.querySelector('img:not(.paper-seal)'):null;
 if(!img||!img.offsetWidth)return;
 seal.style.width=(img.offsetWidth*0.24)+'px';
 seal.style.left=(img.offsetLeft+img.offsetWidth/2)+'px';
 seal.style.top=img.offsetTop+'px';
});}
pin();addEventListener('resize',pin);addEventListener('load',pin);
document.querySelectorAll('#en-img,#sc-img').forEach(function(i){i.addEventListener('load',pin);});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pin);
setTimeout(pin,300);setTimeout(pin,1200);})();
