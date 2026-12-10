/* Roamcard Studio — 纯前端虚构游戏卡片生成器 */
(function () {
  'use strict';

  var canvas = document.getElementById('cardCanvas');
  var ctx = canvas.getContext('2d');
  var W = canvas.width;
  var H = canvas.height;

  /* ---------------- 数据池（全部虚构） ---------------- */
  var FIRST = {
    masc: ['Kai', 'Orin', 'Ren', 'Dax', 'Nico', 'Ari', 'Soren', 'Emil'],
    fem: ['Mira', 'Juno', 'Sable', 'Nova', 'Iris', 'Vera', 'Lys', 'Tesa']
  };
  var LAST = ['Rovens', 'Solane', 'Vexly', 'Marrow', 'Quill', 'Hollis', 'Dray', 'Larke', 'Calden', 'Nox'];
  var ROLES = ['FIELD AGENT', 'CLUB MEMBER', 'NIGHT RUNNER', 'ARCHIVE KEEPER', 'STAGE CREW', 'LORE GUIDE'];
  var TIERS = ['STANDARD', 'SILVER', 'GOLD', 'OBSIDIAN'];
  var CITIES = ['Novaport', 'Lumen Bay', 'Everglen', 'Port Halcyon', 'Rivenwood', 'Aster Row'];

  var THEMES = {
    midnight: {
      bg: ['#0a0e15', '#18212e'],
      accent: '#e2b877',
      accentSoft: 'rgba(226,184,119,0.16)',
      line: 'rgba(226,184,119,0.30)',
      text: '#f6f1e6',
      sub: '#baac92',
      chip: 'rgba(226,184,119,0.12)',
      texture: 'arcs'
    },
    neon: {
      bg: ['#080812', '#221038'],
      accent: '#ff5cc8',
      accentSoft: 'rgba(255,92,200,0.16)',
      line: 'rgba(255,92,200,0.32)',
      text: '#f6f1ff',
      sub: '#b9aede',
      chip: 'rgba(63,227,255,0.12)',
      texture: 'grid'
    },
    paper: {
      bg: ['#f5eee0', '#e7dcc4'],
      accent: '#1f4d3e',
      accentSoft: 'rgba(31,77,62,0.10)',
      line: 'rgba(31,77,62,0.28)',
      text: '#20302a',
      sub: '#6b7a70',
      chip: 'rgba(31,77,62,0.10)',
      texture: 'dots'
    }
  };

  var state = {
    theme: 'midnight',
    persona: 'any',
    profile: null,
    photo: null
  };

  /* ---------------- 工具 ---------------- */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function pad(n, len) { return String(n).padStart(len, '0'); }

  function roundRect(c, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function spaced(c, text, x, y, gap) {
    var cx = x;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      c.fillText(ch, cx, y);
      cx += c.measureText(ch).width + gap;
    }
    return cx - x - (text.length ? gap : 0);
  }

  function spacedWidth(c, text, gap) {
    var w = 0;
    for (var i = 0; i < text.length; i++) w += c.measureText(text[i]).width + gap;
    return w - (text.length ? gap : 0);
  }

  /* ---------------- 资料生成 ---------------- */
  function generateProfile() {
    var gender = state.persona === 'any' ? pick(['masc', 'fem']) : state.persona;
    var name = pick(FIRST[gender]) + ' ' + pick(LAST);
    var issuedYear = 2023 + Math.floor(Math.random() * 3);
    var issuedMonth = 1 + Math.floor(Math.random() * 12);
    var expireYear = issuedYear + 2;
    return {
      name: name,
      handle: '@' + name.toLowerCase().replace(/[^a-z]+/g, '.'),
      no: 'RC ' + pad(Math.floor(Math.random() * 9000) + 1000, 4) + ' ' + pad(Math.floor(Math.random() * 9000) + 1000, 4),
      role: pick(ROLES),
      tier: pick(TIERS),
      city: pick(CITIES),
      issued: pad(issuedMonth, 2) + '/' + String(issuedYear).slice(2),
      expires: pad(issuedMonth, 2) + '/' + String(expireYear).slice(2)
    };
  }

  /* ---------------- 纹理 ---------------- */
  function drawTexture(t) {
    ctx.save();
    if (t.texture === 'arcs') {
      ctx.strokeStyle = 'rgba(226,184,119,0.10)';
      ctx.lineWidth = 2;
      for (var r = 180; r <= 900; r += 120) {
        ctx.beginPath();
        ctx.arc(W - 120, -40, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      for (var y = 0; y < H; y += 46) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    } else if (t.texture === 'grid') {
      ctx.strokeStyle = 'rgba(125,211,252,0.08)';
      ctx.lineWidth = 1;
      for (var x = 0; x < W; x += 78) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (var yy = 0; yy < H; yy += 78) {
        ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
      }
      var gl1 = ctx.createRadialGradient(W - 160, 80, 0, W - 160, 80, 520);
      gl1.addColorStop(0, 'rgba(255,92,200,0.28)');
      gl1.addColorStop(1, 'rgba(255,92,200,0)');
      ctx.fillStyle = gl1; ctx.fillRect(0, 0, W, H);
      var gl2 = ctx.createRadialGradient(120, H - 60, 0, 120, H - 60, 460);
      gl2.addColorStop(0, 'rgba(63,227,255,0.20)');
      gl2.addColorStop(1, 'rgba(63,227,255,0)');
      ctx.fillStyle = gl2; ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = 'rgba(31,77,62,0.10)';
      for (var dx = 30; dx < W; dx += 34) {
        for (var dy = 30; dy < H; dy += 34) {
          ctx.beginPath();
          ctx.arc(dx, dy, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(31,77,62,0.16)';
      ctx.lineWidth = 3;
      roundRect(ctx, 46, 46, W - 92, H - 92, 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------------- 照片 ---------------- */
  function drawPhoto(x, y, w, h, r, t) {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();

    if (state.photo) {
      var img = state.photo;
      var iw = img.width || 1;
      var ih = img.height || 1;
      var scale = Math.max(w / iw, h / ih);
      var dw = iw * scale;
      var dh = ih * scale;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = t.texture === 'dots' ? 'rgba(31,77,62,0.08)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = t.texture === 'dots' ? 'rgba(31,77,62,0.35)' : 'rgba(255,255,255,0.30)';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.40, w * 0.145, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.86, w * 0.34, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t.texture === 'dots' ? 'rgba(31,77,62,0.6)' : 'rgba(255,255,255,0.42)';
      ctx.font = '600 15px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('YOUR PHOTO', x + w / 2, y + h - 18);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------------- 卡片绘制 ---------------- */
  var FONT = '"Inter","Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
  var MONO = '"JetBrains Mono","Cascadia Mono",Consolas,"Courier New",monospace';

  function drawCard() {
    var t = THEMES[state.theme];
    var p = state.profile;
    var light = state.theme === 'paper';

    ctx.clearRect(0, 0, W, H);

    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, t.bg[0]);
    bg.addColorStop(1, t.bg[1]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawTexture(t);

    /* 外框 */
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 3;
    roundRect(ctx, 26, 26, W - 52, H - 52, 30);
    ctx.stroke();

    /* 顶部：品牌 */
    ctx.save();
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(92, 86, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = t.accent;
    ctx.font = '800 30px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('R', 92, 88);
    ctx.restore();

    ctx.fillStyle = t.text;
    ctx.font = '800 30px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    var wm = spaced(ctx, 'ROAMCARD', 136, 94, 3);
    ctx.fillStyle = t.sub;
    ctx.font = '600 13px ' + FONT;
    spaced(ctx, 'CARD STUDIO · FICTIONAL MEMBERSHIP', 138, 118, 2.4);

    /* 右上角票种 */
    ctx.save();
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 2;
    roundRect(ctx, W - 432, 56, 342, 60, 12);
    ctx.stroke();
    ctx.fillStyle = t.accentSoft;
    ctx.fill();
    ctx.fillStyle = t.accent;
    ctx.font = '700 22px ' + FONT;
    ctx.textAlign = 'left';
    var pillText = 'GAME NPC PASS';
    spaced(ctx, pillText, W - 432 + (342 - spacedWidth(ctx, pillText, 2.2)) / 2, 95, 2.2);
    ctx.restore();

    /* 照片 */
    var px = 90, py = 300, pw = 330, ph = 400;
    drawPhoto(px, py, pw, ph, 20, t);

    /* 会员编号（照片下方） */
    ctx.fillStyle = t.sub;
    ctx.font = '600 12px ' + FONT;
    spaced(ctx, 'MEMBER NO.', px + 2, 748, 2.4);
    ctx.fillStyle = t.text;
    ctx.font = '600 24px ' + MONO;
    ctx.fillText(p ? p.no : '—', px, 784);

    /* 条码（虚构） */
    var bx = px, by = 812, bw = 330, bh = 44;
    var seed = (p ? p.no : 'RC 0000 0000').replace(/\D/g, '') || '48217390';
    ctx.save();
    ctx.fillStyle = t.text;
    var cursor = bx;
    for (var i = 0; i < 46 && cursor < bx + bw; i++) {
      var digit = Number(seed[i % seed.length]);
      var wBar = 2 + (digit % 4);
      var gap = 2 + ((digit + i) % 3);
      var hBar = bh - (i % 3 === 0 ? 0 : 8);
      ctx.fillRect(cursor, by, wBar, hBar);
      cursor += wBar + gap;
    }
    ctx.restore();
    ctx.fillStyle = t.sub;
    ctx.font = '500 11px ' + MONO;
    ctx.fillText('FICTIONAL BARCODE · NOT SCANNABLE', bx, by + bh + 22);

    /* 右侧信息 */
    var rx = 480;
    ctx.textAlign = 'left';

    ctx.fillStyle = t.sub;
    ctx.font = '600 12px ' + FONT;
    spaced(ctx, 'MEMBER NAME', rx, 330, 2.8);

    ctx.fillStyle = t.text;
    ctx.font = '800 54px ' + FONT;
    ctx.fillText(p ? p.name : '—', rx - 3, 392);

    ctx.fillStyle = t.sub;
    ctx.font = '500 21px ' + MONO;
    ctx.fillText(p ? p.handle : '', rx, 430);

    /* 分隔线 */
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, 468);
    ctx.lineTo(W - 90, 468);
    ctx.stroke();

    /* 三列小字段 */
    var cols = [
      { label: 'TIER', value: p ? p.tier : '—' },
      { label: 'ISSUED', value: p ? p.issued : '—' },
      { label: 'EXPIRES', value: p ? p.expires : '—' }
    ];
    for (var c = 0; c < cols.length; c++) {
      var cx = rx + c * 330;
      ctx.fillStyle = t.sub;
      ctx.font = '600 12px ' + FONT;
      spaced(ctx, cols[c].label, cx, 508, 2.8);
      ctx.fillStyle = t.text;
      ctx.font = '700 30px ' + FONT;
      ctx.fillText(cols[c].value, cx - 1, 552);
    }

    /* 角色 / 俱乐部 */
    ctx.fillStyle = t.sub;
    ctx.font = '600 12px ' + FONT;
    spaced(ctx, 'ROLE', rx, 618, 2.8);
    spaced(ctx, 'HOME CLUB', rx + 420, 618, 2.8);

    ctx.fillStyle = t.text;
    ctx.font = '700 30px ' + FONT;
    ctx.fillText(p ? p.role : '—', rx - 1, 660);
    ctx.fillText(p ? p.city : '—', rx + 419, 660);

    /* 签名 */
    ctx.save();
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, 792);
    ctx.lineTo(rx + 380, 792);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = t.text;
    ctx.font = 'italic 700 34px "Segoe Script","Bradley Hand",cursive';
    ctx.fillText(p ? p.name : '', rx + 4, 776);

    ctx.fillStyle = t.sub;
    ctx.font = '600 11px ' + FONT;
    spaced(ctx, 'SIGNATURE · FICTIONAL', rx, 820, 2.4);

    /* 右下角 SAMPLE 徽标 */
    ctx.save();
    ctx.translate(W - 236, 742);
    ctx.rotate(-0.06);
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    roundRect(ctx, 0, 0, 196, 86, 10);
    ctx.stroke();
    ctx.fillStyle = t.accentSoft;
    ctx.fill();
    ctx.fillStyle = t.accent;
    ctx.textAlign = 'center';
    ctx.font = '800 24px ' + FONT;
    ctx.fillText('SAMPLE', 98, 38);
    ctx.font = '700 13px ' + FONT;
    ctx.textAlign = 'left';
    var badgeText = 'NOT A REAL ID';
    spaced(ctx, badgeText, 98 - spacedWidth(ctx, badgeText, 1.8) / 2, 64, 1.8);
    ctx.restore();
    ctx.textAlign = 'left';

    /* 底部说明条 */
    ctx.save();
    ctx.fillStyle = t.accentSoft;
    ctx.fillRect(26, 884, W - 52, 64);
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(26, 884); ctx.lineTo(W - 26, 884); ctx.stroke();
    ctx.fillStyle = t.sub;
    ctx.font = '600 14px ' + FONT;
    ctx.textAlign = 'center';
    var foot = 'SAMPLE · NOT A REAL ID · FICTIONAL CHARACTER DATA · NO LEGAL EFFECT';
    spaced(ctx, foot, W / 2 - spacedWidth(ctx, foot, 2.6) / 2, 923, 2.6);
    ctx.restore();
    ctx.textAlign = 'left';

    /* 全卡平铺水印 */
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 9);
    ctx.font = '800 46px ' + FONT;
    ctx.fillStyle = light ? 'rgba(31,77,62,0.10)' : 'rgba(255,255,255,0.12)';
    ctx.textAlign = 'center';
    for (var wy = -700; wy <= 700; wy += 190) {
      var offset = (Math.round(wy / 190) % 2) * 260;
      for (var wx = -1100 + offset; wx <= 1100; wx += 520) {
        ctx.fillText('SAMPLE · NOT A REAL ID', wx, wy);
      }
    }
    ctx.restore();
    ctx.textAlign = 'left';
  }

  /* ---------------- 状态同步 ---------------- */
  function renderProfileList() {
    var p = state.profile;
    document.getElementById('fName').textContent = p.name;
    document.getElementById('fNo').textContent = p.no;
    document.getElementById('fTier').textContent = p.tier + ' · ' + p.role;
    document.getElementById('fCity').textContent = p.city;
    document.getElementById('fDates').textContent = p.issued + ' → ' + p.expires;
  }

  function generate() {
    state.profile = generateProfile();
    renderProfileList();
    drawCard();
  }

  /* ---------------- 主题 / 人设 ---------------- */
  document.querySelectorAll('.theme-swatch').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.theme-swatch').forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');
      state.theme = btn.dataset.theme;
      drawCard();
    });
  });

  document.querySelectorAll('.chip[data-persona]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.chip[data-persona]').forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');
      state.persona = btn.dataset.persona;
      generate();
    });
  });

  document.getElementById('generateBtn').addEventListener('click', generate);

  /* ---------------- 裁剪 ---------------- */
  var modal = document.getElementById('cropModal');
  var cropper = document.getElementById('cropper');
  var cropImg = document.getElementById('cropImg');
  var zoomRange = document.getElementById('zoomRange');
  var photoHint = document.getElementById('photoHint');
  var removeBtn = document.getElementById('removePhotoBtn');

  var crop = { img: null, zoom: 1, ox: 0, oy: 0, vw: 0, vh: 0, base: 1, dragging: false, sx: 0, sy: 0 };

  function clampOffsets() {
    if (!crop.img) return;
    var s = crop.base * crop.zoom;
    var iw = crop.img.width * s;
    var ih = crop.img.height * s;
    crop.ox = Math.min(0, Math.max(crop.vw - iw, crop.ox));
    crop.oy = Math.min(0, Math.max(crop.vh - ih, crop.oy));
  }

  function applyCrop() {
    var s = crop.base * crop.zoom;
    clampOffsets();
    cropImg.style.width = crop.img.width + 'px';
    cropImg.style.height = crop.img.height + 'px';
    cropImg.style.transform = 'translate(' + crop.ox + 'px,' + crop.oy + 'px) scale(' + s + ')';
  }

  function openCrop(img) {
    crop.img = img;
    crop.zoom = 1;
    modal.hidden = false;
    cropImg.src = img.src;
    // 等弹层布局完成再量尺寸
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        crop.vw = cropper.clientWidth;
        crop.vh = cropper.clientHeight;
        crop.base = Math.max(crop.vw / img.width, crop.vh / img.height);
        crop.ox = (crop.vw - img.width * crop.base) / 2;
        crop.oy = (crop.vh - img.height * crop.base) / 2;
        zoomRange.value = '1';
        applyCrop();
      });
    });
  }

  function closeCrop() {
    modal.hidden = true;
    crop.img = null;
  }

  zoomRange.addEventListener('input', function () {
    if (!crop.img) return;
    var prev = crop.base * crop.zoom;
    var centerX = (crop.vw / 2 - crop.ox) / prev;
    var centerY = (crop.vh / 2 - crop.oy) / prev;
    crop.zoom = parseFloat(zoomRange.value);
    var s = crop.base * crop.zoom;
    crop.ox = crop.vw / 2 - centerX * s;
    crop.oy = crop.vh / 2 - centerY * s;
    applyCrop();
  });

  cropper.addEventListener('pointerdown', function (e) {
    if (!crop.img) return;
    crop.dragging = true;
    crop.sx = e.clientX - crop.ox;
    crop.sy = e.clientY - crop.oy;
    cropper.setPointerCapture(e.pointerId);
  });

  cropper.addEventListener('pointermove', function (e) {
    if (!crop.dragging) return;
    crop.ox = e.clientX - crop.sx;
    crop.oy = e.clientY - crop.sy;
    applyCrop();
  });

  ['pointerup', 'pointercancel'].forEach(function (ev) {
    cropper.addEventListener(ev, function () { crop.dragging = false; });
  });

  document.getElementById('cropCancel').addEventListener('click', closeCrop);

  document.getElementById('cropConfirm').addEventListener('click', function () {
    if (!crop.img) return;
    var OUT = 800;
    var out = document.createElement('canvas');
    out.width = OUT;
    out.height = OUT;
    var octx = out.getContext('2d');
    var s = crop.base * crop.zoom;
    var sx = -crop.ox / s;
    var sy = -crop.oy / s;
    var sw = crop.vw / s;
    var sh = crop.vh / s;
    octx.drawImage(crop.img, sx, sy, sw, sh, 0, 0, OUT, OUT);
    state.photo = out;
    removeBtn.disabled = false;
    photoHint.textContent = '照片已就绪（仅保存在本地内存，未上传）。';
    photoHint.classList.remove('is-error');
    closeCrop();
    drawCard();
  });

  document.getElementById('photoInput').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      photoHint.textContent = '请选择图片文件（JPG / PNG / WEBP）。';
      photoHint.classList.add('is-error');
      return;
    }
    var img = new Image();
    img.onload = function () { openCrop(img); };
    img.onerror = function () {
      photoHint.textContent = '图片读取失败，请换一张试试。';
      photoHint.classList.add('is-error');
    };
    img.src = URL.createObjectURL(file);
    e.target.value = '';
  });

  document.getElementById('sampleBtn').addEventListener('click', function () {
    var img = new Image();
    img.onload = function () {
      cropImg.dataset.sample = '1';
      openCrop(img);
    };
    img.src = 'assets/sample-avatar.png';
  });

  removeBtn.addEventListener('click', function () {
    state.photo = null;
    removeBtn.disabled = true;
    photoHint.textContent = '已移除照片，卡片将显示占位剪影。';
    drawCard();
  });

  /* ---------------- 下载 ---------------- */
  document.getElementById('downloadBtn').addEventListener('click', function () {
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var a = document.createElement('a');
      var no = (state.profile ? state.profile.no : 'RC').replace(/\s/g, '-');
      a.href = URL.createObjectURL(blob);
      a.download = 'roamcard-game-pass-' + no + '.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1500);
    }, 'image/png');
  });

  document.getElementById('resetBtn').addEventListener('click', function () {
    state.photo = null;
    removeBtn.disabled = true;
    photoHint.textContent = '请使用你有权使用的照片；照片只在本地处理，不会上传。';
    generate();
  });

  /* ---------------- 初始化 ---------------- */
  generate();
})();
