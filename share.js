// Compact QR encoder: byte mode, error-correction level M, versions 1-6 (up to 106 bytes).
// Returns {size, get(x,y)} with no quiet zone. Written for iupp.me's share card.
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
// iupp.me blog share card: a vertical picture of the post with a QR code, drawn in the
// visitor's own browser. Nothing is uploaded and no image file is stored on the site.
(function () {
  var SANS = '-apple-system,BlinkMacSystemFont,"Helvetica Neue","PingFang SC","Microsoft YaHei",sans-serif';
  var SERIF = 'Georgia,"Times New Roman","Songti SC","SimSun",serif';
  var PAPER = '#FDFBF7', INK = '#111111', SOFT = '#54504A', MUTE = '#8C867C', ZH = '#5C5750';
  var W = 1080, H = 1920, M = 84, CW = W - 2 * M;
  var sealImg = new Image(); sealImg.src = '/wax-seal.png?v=4';

  function font(kind, size, weight) {
    return (kind === 'serifI' ? 'italic ' : '') + (weight || 400) + ' ' + size + 'px ' +
           (kind === 'sans' ? SANS : SERIF);
  }
  var STYLE = {
    title:   ['serif', 92, INK, 104, 0, 600],
    titleZh: ['serif', 42, SOFT, 56, 10, 400],
    meta:    ['sans', 23, MUTE, 34, 26, 400],
    lead:    ['serifI', 46, INK, 64, 54, 400],
    leadZh:  ['serif', 33, SOFT, 52, 16, 400],
    h2:      ['serif', 37, INK, 52, 64, 600],
    h2Zh:    ['serif', 28, MUTE, 40, 6, 600],
    p:       ['serif', 33, '#1E1E1E', 54, 24, 400],
    pZh:     ['serif', 30, ZH, 50, 12, 400],
    leadZhMain: ['serif', 35, INK, 54, 48, 400],
    h2ZhMain:   ['serif', 33, INK, 46, 44, 600],
    pZhMain:    ['serif', 31, INK, 50, 20, 400],
    leadSmall:  ['serif', 30, SOFT, 48, 40, 400],
    poemLine:   ['serif', 44, SOFT, 72, 36, 400],
    spacer:     ['serif', 20, SOFT, 44, 0, 400],
    poemMine:   ['serif', 44, INK, 72, 36, 700],
    pZhCenter:  ['serif', 36, INK, 56, 36, 700],
    enCenter:   ['serifI', 26, MUTE, 40, 14, 400],
    coda:       ['serif', 28, MUTE, 44, 72, 400]
  };

  function text(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }

  function collect() {
    var blocks = [], wrap = document.querySelector('.wrap') || document.body;
    function add(kind, t) { if (t) blocks.push([kind, t]); }
    add('title', text(wrap.querySelector('h1')));
    add('titleZh', text(wrap.querySelector('.title-zh')));
    add('meta', text(wrap.querySelector('.meta')));
    var zhFirst = wrap.getAttribute('data-share-first') === 'zh';
    if (wrap.getAttribute('data-share') === 'short') {
      add('leadSmall', text(wrap.querySelector('.lead')));
      var poems = wrap.querySelectorAll('.poem');
      poems.forEach(function (poem, pi) {
        if (pi) add('spacer', '');
        poem.innerHTML.split(/<br\s*\/?>/i).forEach(function (part) {
        var mine = /class="mine"/.test(part);
        var t = part.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (t) add(mine ? 'poemMine' : 'poemLine', t);
        });
      });
      add('coda', text(wrap.querySelector('.coda')));
      return blocks;
    }
    if (zhFirst) {
      var lz = text(wrap.querySelector('.lead-zh')), ld = text(wrap.querySelector('.lead'));
      var zhLead = /[\u4e00-\u9fff]/.test(ld) ? ld : lz;
      if (zhLead) add('leadZhMain', zhLead);
      else if (ld) add('leadSmall', ld);
    }
    else {
      add('lead', text(wrap.querySelector('.lead')));
      add('leadZh', text(wrap.querySelector('.lead-zh')));
    }
    var nodes = wrap.querySelectorAll('h2, p:not(.lead):not(.lead-zh):not(.title-zh):not(.meta):not(.eyebrow)');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.tagName === 'H2') {
        var zh = el.querySelector('.zh'), en = el.cloneNode(true), z = en.querySelector('.zh');
        if (z) z.remove();
        if (zhFirst) { if (zh) add('h2ZhMain', text(zh)); }
        else { add('h2', text(en)); add('h2Zh', text(zh)); }
      } else if (zhFirst) {
        if (el.classList.contains('last')) add('pZhCenter', text(el));
        else if (el.classList.contains('en')) { if (el.style.textAlign === 'center') add('enCenter', text(el)); }
        else if (el.classList.contains('zh-p') || el.classList.contains('zh') || el.closest('.xi')) add('pZhMain', text(el));
      } else if (el.classList.contains('zh')) add('pZh', text(el));
      else add('p', text(el));
    }
    return blocks;
  }

  function wrapLines(ctx, t, f) {
    ctx.font = f;
    var toks = t.match(/[A-Za-z0-9'’\-.,;:!?—–()“”"]+\s*|\s+|./g) || [], lines = [], cur = '';
    for (var i = 0; i < toks.length; i++) {
      if (ctx.measureText(cur + toks[i]).width <= CW || !cur) cur += toks[i];
      else { lines.push(cur.replace(/\s+$/, '')); cur = toks[i].replace(/^\s+/, ''); }
    }
    if (cur.trim()) lines.push(cur.replace(/\s+$/, ''));
    for (var k = 1; k < lines.length; k++)
      while (lines[k] && '，。、；：！？）」』'.indexOf(lines[k][0]) >= 0) {
        lines[k - 1] += lines[k][0]; lines[k] = lines[k].slice(1);
      }
    return lines.filter(function (l) { return l; });
  }

  function draw(url, hero) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
    x.textBaseline = 'top';
    var TOP = 226, QR = 212, QY = H - 100 - QR, LIMIT = QY - 64 - 112 - 52 - 84;
    var blocks = collect(), laid = [], y = 0, cut = false;
    for (var i = 0; i < blocks.length; i++) {
      var kind = blocks[i][0], st = STYLE[kind], f = font(st[0], st[1], st[5]);
      var lines = wrapLines(x, blocks[i][1], f);
      if (TOP + y + st[4] + lines.length * st[3] > (hero ? LIMIT - 476 : LIMIT)) { cut = true; break; }
      y += st[4]; laid.push([kind, y, f, st[2], st[3], lines]); y += lines.length * st[3];
    }
    function drop() { var k = laid.pop(); y = k[1] - STYLE[k[0]][4]; }
    if (cut && laid.length && laid[laid.length - 1][0] === 'p') drop();
    while (laid.length && (laid[laid.length - 1][0] === 'h2' || laid[laid.length - 1][0] === 'h2Zh')) drop();

    // New-generation wordmark: gold sun on the i, black short key as the dot, grey smaller me.
    x.textBaseline = 'alphabetic';
    x.fillStyle = INK; x.font = font('sans', 46, 800);
    var iW = x.measureText('\u0131').width, uppW = x.measureText('upp').width;
    var baseY = 78 + x.measureText('upp').actualBoundingBoxAscent;
    x.fillText('\u0131upp', M, baseY);
    var sunX = M + iW / 2, sunY = baseY - x.measureText('upp').actualBoundingBoxAscent - 8;
    var sg = x.createRadialGradient(sunX - 2, sunY - 2, 1, sunX, sunY, 7);
    sg.addColorStop(0, '#ffe9a8'); sg.addColorStop(.55, '#f2c14e'); sg.addColorStop(1, '#d99a26');
    x.strokeStyle = 'rgba(227,170,53,.85)'; x.lineWidth = 1.4; x.lineCap = 'round';
    [[0,-9,0,-12],[6.4,-6.4,8.5,-8.5],[9,0,12,0],[6.4,6.4,8.5,8.5],[-9,0,-12,0],[-6.4,-6.4,-8.5,-8.5]].forEach(function(r){x.beginPath();x.moveTo(sunX+r[0],sunY+r[1]);x.lineTo(sunX+r[2],sunY+r[3]);x.stroke();});
    x.fillStyle = sg; x.beginPath(); x.arc(sunX, sunY, 6.5, 0, 7); x.fill();
    x.font = font('sans', 31, 200);
    var mAsc = x.measureText('m').actualBoundingBoxAscent, keyX = M + iW + uppW + 3, keyW = 7;
    var kg = x.createLinearGradient(keyX, 0, keyX + keyW, 0);
    kg.addColorStop(0, '#4a4a4f'); kg.addColorStop(.22, '#17171a'); kg.addColorStop(.78, '#050506'); kg.addColorStop(1, '#2c2c30');
    x.fillStyle = kg; x.strokeStyle = '#c9a24d'; x.lineWidth = 1;
    x.beginPath(); x.roundRect(keyX, baseY - mAsc, keyW, mAsc, 2); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(keyX + 1.2, baseY - mAsc + 2, 1.4, mAsc - 6);
    x.fillStyle = '#C9C9C9';
    x.fillText('me', keyX + keyW + 2, baseY);
    x.textBaseline = 'top';
    x.font = font('serif', 23, 400); x.fillStyle = MUTE;
    var sec = 'BLOG  ·  博客';
    x.fillText(sec, W - M - x.measureText(sec).width, 98);
    x.fillStyle = INK; x.fillRect(M, 160, CW, 3);
    if (sealImg.complete && sealImg.naturalWidth) {
      var ss = 200;
      x.save(); x.translate(W * 0.49 - 2.6, 164.7); x.rotate(-4 * Math.PI / 180);
      x.shadowColor = 'rgba(60,5,12,.30)'; x.shadowBlur = 10; x.shadowOffsetY = 5;
      x.drawImage(sealImg, -ss / 2, -ss / 2, ss, ss); x.restore();
    }

    var spare = Math.max(0, LIMIT - TOP - y);
    var heroH = 0;
    if (hero && spare > 340) heroH = Math.min(spare - 104, 640);
    if (heroH) heroH = Math.min(heroH, LIMIT - TOP - 24 - y - 56);
    if (heroH < 260) heroH = 0;
    var top = TOP + (heroH ? 24 : (document.querySelector('[data-share="short"]') ? spare / 2.4 : Math.min(48, spare / 3)));
    laid.forEach(function (b) {
      x.font = b[2]; x.fillStyle = b[3];
      var center = ['poemLine', 'poemMine', 'pZhCenter', 'enCenter', 'coda'].indexOf(b[0]) >= 0;
      b[5].forEach(function (l, n) {
        var lx = center ? M + (CW - x.measureText(l).width) / 2 : M;
        x.fillText(l, lx, top + b[1] + n * b[4]);
      });
    });

    var ny = top + y + 52;
    if (heroH >= 260) {
      var iy = top + y + 56, iw = hero.naturalWidth || hero.width, ih = hero.naturalHeight || hero.height;
      var sc = Math.max(CW / iw, heroH / ih), dw = iw * sc, dh = ih * sc;
      x.save();
      x.shadowColor = 'rgba(60,48,28,.22)'; x.shadowBlur = 28; x.shadowOffsetY = 12;
      x.beginPath(); x.roundRect(M, iy, CW, heroH, 18); x.fillStyle = '#fff'; x.fill();
      x.shadowColor = 'transparent'; x.clip();
      x.drawImage(hero, M + (CW - dw) / 2, iy + (heroH - dh) / 2, dw, dh);
      x.restore();
      ny = iy + heroH + 52;
    }
    x.fillStyle = INK; x.fillRect(M, ny, 56, 3);
    x.font = font('serifI', 30, 400);
    x.fillText(cut ? 'To be continued. Scan or long-press the code to read on.'
                   : 'Scan or long-press the code to read it on iupp.me.', M, ny + 24);
    x.font = font('serif', 28, 600); x.fillStyle = SOFT;
    x.fillText(cut ? '未完，請掃描或長按二維碼閱讀全文。'
                   : '請掃描或長按二維碼，到 iupp.me 閱讀原文。', M, ny + 70);
    x.font = font('serif', 23, 400); x.fillStyle = MUTE;
    wrapLines(x, '長按識別二維碼；如遇微信安全提示，點「繼續訪問」即可——個人小站，無商業備案。', x.font)
      .forEach(function (l, n) { x.fillText(l, M, ny + 112 + n * 34); });

    // signature: four white keys, three black, level with the code
    var kw = 44, kh = 132, kx = M, ky = QY + QR - kh, i2;
    x.lineWidth = 2; x.strokeStyle = INK;
    for (i2 = 0; i2 < 4; i2++) {
      x.fillStyle = '#FFFFFF'; x.fillRect(kx + i2 * kw, ky, kw, kh);
      x.strokeRect(kx + i2 * kw + 1, ky + 1, kw - 2, kh - 2);
    }
    x.fillStyle = INK;
    for (i2 = 0; i2 < 3; i2++) x.fillRect(kx + (i2 + 1) * kw - 13, ky, 26, 80);
    x.font = font('serifI', 24, 400); x.fillStyle = SOFT;
    x.fillText('I, unbound.', kx + 4 * kw + 30, ky + kh - 74);
    x.fillText('Purely personal.', kx + 4 * kw + 30, ky + kh - 40);

    var q = qrCode(url), cell = QR / q.size;
    x.fillStyle = INK;
    for (var gy = 0; gy < q.size; gy++) for (var gx = 0; gx < q.size; gx++)
      if (q.get(gx, gy)) x.fillRect(W - M - QR + gx * cell, QY + gy * cell, cell + 0.6, cell + 0.6);
    return c;
  }

  function heroSource(done) {
    var wrap = document.querySelector('.wrap') || document.body;
    var vid = wrap.querySelector('video');
    if (vid) {
      var v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      var finished = false;
      function finish(hero) { if (!finished) { finished = true; done(hero); } }
      function poster() {
        if (!vid.getAttribute('poster')) return finish(null);
        var pi = new Image();
        pi.onload = function () { finish(pi); };
        pi.onerror = function () { finish(null); };
        pi.src = vid.getAttribute('poster');
      }
      v.onloadedmetadata = function () {
        try { v.currentTime = Math.min(v.duration * 0.45, v.duration - 0.1); }
        catch (e) { poster(); }
      };
      v.onseeked = function () {
        try {
          var fc = document.createElement('canvas');
          fc.width = v.videoWidth; fc.height = v.videoHeight;
          fc.getContext('2d').drawImage(v, 0, 0);
          finish(fc);
        } catch (e) { poster(); }
      };
      v.onerror = poster;
      setTimeout(function () { if (!finished) poster(); }, 4000);
      v.src = vid.currentSrc || vid.getAttribute('src');
      return;
    }
    var imgs = wrap.querySelectorAll('img'), el = null;
    for (var i = 0; i < imgs.length; i++)
      if (!/wax-seal/.test(imgs[i].getAttribute('src') || '')) { el = imgs[i]; break; }
    if (!el) return done(null);
    var im = new Image();
    im.onload = function () { done(im); };
    im.onerror = function () { done(null); };
    im.src = el.currentSrc || el.getAttribute('src');
  }

  function share() {
    if (!sealImg.complete) { sealImg.onload = share; sealImg.onerror = share; return; }
    heroSource(function (hero) { render(hero); });
  }

  function render(hero) {
    var url = location.href.split('#')[0].split('?')[0];
    var canvas;
    try { canvas = draw(url, hero); } catch (e) { return; }
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var name = 'iupp.me-blog-share.png';
      var file = null;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
      var imgUrl = URL.createObjectURL(blob);
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#FDFBF7;opacity:0;transition:opacity .4s ease;';
      ov.innerHTML = '<div style="position:relative;transform:translateY(36px) scale(.97);opacity:0;transition:all .6s cubic-bezier(.2,.7,.3,1)">' +
        '<img alt="" style="height:min(74dvh,800px);display:block;border-radius:10px;box-shadow:0 34px 80px rgba(60,48,28,.22),0 4px 18px rgba(60,48,28,.12)">' +
        '<img id="wax-seal" src="/wax-seal.png?v=4" alt="分享" style="position:absolute;left:48.76%;top:8.50%;width:18.5%;transform:translate(-50%,-50%) rotate(-4deg);cursor:pointer;filter:drop-shadow(0 4px 6px rgba(60,5,12,.32));transition:transform .18s ease">' +
        '</div><div style="color:#8a7a5c;font-size:13px;letter-spacing:.24em">點印章分享 · 點任意處關閉</div>';
      ov.querySelector('img').src = imgUrl;
      document.body.appendChild(ov);
      requestAnimationFrame(function () {
        ov.style.opacity = '1';
        var stage = ov.firstChild;
        stage.style.transform = 'none'; stage.style.opacity = '1';
      });
      function close() {
        ov.style.opacity = '0';
        setTimeout(function () { ov.remove(); URL.revokeObjectURL(imgUrl); }, 420);
      }
      ov.addEventListener('click', function (e) {
        if (e.target.id !== 'wax-seal') close();
      });
      ov.querySelector('#wax-seal').addEventListener('click', function (e) {
        e.stopPropagation();
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: document.title }).catch(function () {});
        } else {
          var a = document.createElement('a');
          a.href = imgUrl; a.download = name;
          document.body.appendChild(a); a.click(); a.remove();
        }
      });
    }, 'image/png');
  }

  function mount() {
    var seal = document.querySelector('.seal-share');
    if (seal) { seal.addEventListener('click', share); return; }
    var footer = document.querySelector('footer');
    if (!footer || document.getElementById('share-card')) return;
    var b = document.createElement('button');
    b.id = 'share-card'; b.type = 'button';
    b.textContent = 'Share card · 分享圖';
    b.style.cssText = 'margin-top:14px;padding:8px 16px;border:1px solid #ddd;border-radius:999px;' +
      'background:#fff;color:#111;font:inherit;font-size:13px;cursor:pointer;';
    b.addEventListener('click', share);
    footer.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
