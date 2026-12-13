/* Rutkartan – app. Allt ritas i kod (SVG), ingen talsyntes, bara mp3. */
(function () {
  'use strict';
  var D = window.DL;

  var VBW = 960, VBH = 700, X0 = 34, Y0 = 30, CW = 148, CH = 140, KOLV = 6, RADER = 4;

  var S = {
    play: false, niva: 0, i: 0, fel: 0,
    stjarnorNiva: 0, stjarnorTot: 0,
    starter: [0, 0, 0, 0], klarad: [false, false, false, false],
    ljud: true, svart: false, hint: false
  };
  window.__game = { S: S, DL: D, startaNiva: function (n) { startaNiva(n); } };

  var el = function (id) { return document.getElementById(id); };

  /* ---------- ljud (mp3 bara) ---------- */
  function sag(t) {
    if (!S.ljud || !t) return;
    if (typeof window.__rost === 'function') {
      if (!window.__rost(t)) console.warn('saknar mp3:', t);
    } else console.warn('saknar mp3:', t);
  }
  var audioCtx = null;
  function blip(freq, tid) {
    if (!S.ljud) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.value = 0.06; o.connect(g); g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (tid || 0.25));
      o.stop(audioCtx.currentTime + (tid || 0.25));
    } catch (e) { /* autoplay spärr – tyst */ }
  }
  function rapportera(ev, data) {
    if (window.skolappar && typeof window.skolappar.event === 'function') {
      try { window.skolappar.event(ev, data); } catch (e) {}
    }
  }

  /* ---------- geometri ---------- */
  function cellXY(cell) {
    var k = D.KOL.indexOf(cell[0]), r = parseInt(cell.slice(1), 10) - 1;
    return { k: k, r: r, x: X0 + k * CW, y: Y0 + r * CH };
  }
  function mMitt(cell) { var c = cellXY(cell); return { x: c.x + CW / 2, y: c.y + CH / 2 }; }
  function platsCell(p) { return D.PLATSER[p].kol + D.PLATSER[p].rad; }

  /* ---------- symboler (vanliga karttecken, egna former) ---------- */
  function symbol(id, cx, cy, s) {
    s = s || 1;
    var t = 'transform="translate(' + cx + ',' + cy + ') scale(' + s + ')"';
    var st = 'stroke="#2B2A26" stroke-width="4" fill="#FFFFFF" stroke-linejoin="round"';
    var ro = 'fill="#2B2A26"';
    switch (id) {
      case 'skola':
        return '<g ' + t + '><path d="M-34 6 L0 -26 L34 6 L34 30 L-34 30 Z" ' + st + '/>' +
          '<line x1="0" y1="-26" x2="0" y2="-52" stroke="#2B2A26" stroke-width="3"/>' +
          '<path d="M0 -52 L22 -46 L0 -40 Z" fill="#2A5DB0" stroke="#2B2A26" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="0" cy="-6" r="7" fill="#F2B441" stroke="#2B2A26" stroke-width="3"/>' +
          '<rect x="-24" y="10" width="10" height="9" fill="#2A5DB0"/><rect x="14" y="10" width="10" height="9" fill="#2A5DB0"/>' +
          '<rect x="-8" y="12" width="16" height="18" ' + ro + '/></g>';
      case 'kyrka':
        return '<g ' + t + '><path d="M-30 8 L0 -18 L30 8 L30 30 L-30 30 Z" ' + st + '/>' +
          '<rect x="-5" y="-58" width="10" height="42" ' + st + '/>' +
          '<rect x="-14" y="-44" width="28" height="9" ' + st + '/>' +
          '<rect x="-8" y="12" width="16" height="18" ' + ro + '/></g>';
      case 'sjukhus':
        return '<g ' + t + '><rect x="-34" y="-26" width="68" height="56" rx="10" ' + st + '/>' +
          '<rect x="-6" y="-16" width="12" height="36" fill="#D64545"/>' +
          '<rect x="-18" y="-4" width="36" height="12" fill="#D64545"/></g>';
      case 'butik':
        return '<g ' + t + '><rect x="-34" y="-8" width="68" height="38" ' + st + '/>' +
          '<path d="M-38 -8 L-34 -30 L34 -30 L38 -8 Z" fill="#F2B441" stroke="#2B2A26" stroke-width="4" stroke-linejoin="round"/>' +
          '<rect x="-10" y="8" width="20" height="22" ' + ro + '/></g>';
      case 'lekplats':
        // a swing: two A-legs, the top bar and a seat on two ropes
        return '<g ' + t + '><path d="M-34 30 L-24 -26 L-14 30 M14 30 L24 -26 L34 30 M-26 -26 L26 -26" fill="none" stroke="#2B2A26" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<line x1="-8" y1="-26" x2="-8" y2="12" stroke="#2B2A26" stroke-width="3"/>' +
          '<line x1="8" y1="-26" x2="8" y2="12" stroke="#2B2A26" stroke-width="3"/>' +
          '<rect x="-13" y="11" width="26" height="7" rx="3" fill="#E4572E"/></g>';
      case 'busshal':
        return '<g ' + t + '><circle cx="0" cy="0" r="30" fill="#FFFFFF" stroke="#2A5DB0" stroke-width="6"/>' +
          '<rect x="-14" y="-18" width="9" height="36" fill="#2A5DB0"/>' +
          '<rect x="7" y="-18" width="9" height="36" fill="#2A5DB0"/>' +
          '<rect x="-14" y="-5" width="30" height="9" fill="#2A5DB0"/></g>';
    }
    return '';
  }

  /* ---------- kartor ---------- */
  function gridRutor(extraAttr) {
    var ut = '';
    for (var r = 0; r < RADER; r++) for (var k = 0; k < KOLV; k++) {
      var cell = D.KOL[k] + (r + 1);
      ut += '<rect data-cell="' + cell + '" x="' + (X0 + k * CW) + '" y="' + (Y0 + r * CH) +
        '" width="' + CW + '" height="' + CH + '" fill="#000" fill-opacity="0" ' + (extraAttr || '') + '/>';
    }
    return ut;
  }
  function gridLinje() {
    var ut = '';
    for (var k = 0; k <= KOLV; k++)
      ut += '<line x1="' + (X0 + k * CW) + '" y1="' + Y0 + '" x2="' + (X0 + k * CW) + '" y2="' + (Y0 + RADER * CH) + '" stroke="#C9BFA6" stroke-width="2"/>';
    for (var r = 0; r <= RADER; r++)
      ut += '<line x1="' + X0 + '" y1="' + (Y0 + r * CH) + '" x2="' + (X0 + KOLV * CW) + '" y2="' + (Y0 + r * CH) + '" stroke="#C9BFA6" stroke-width="2"/>';
    ut += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (KOLV * CW) + '" height="' + (RADER * CH) + '" fill="none" stroke="#A99B7C" stroke-width="3"/>';
    return ut;
  }
  function gridEtiketter() {
    var ut = '';
    for (var k = 0; k < KOLV; k++)
      ut += '<text x="' + (X0 + k * CW + CW / 2) + '" y="21" text-anchor="middle" font-size="19" font-weight="700" fill="#7A6F57">' + D.KOL[k] + '</text>';
    for (var r = 0; r < RADER; r++)
      ut += '<text x="17" y="' + (Y0 + r * CH + CH / 2 + 7) + '" text-anchor="middle" font-size="19" font-weight="700" fill="#7A6F57">' + (r + 1) + '</text>';
    return ut;
  }
  function band(bredd) {
    return '<rect x="0" y="596" width="' + (VBW) + '" height="104" fill="#FFF9EE"/>' +
      '<line x1="0" y1="596" x2="' + VBW + '" y2="596" stroke="#E3D9C2" stroke-width="2"/>';
  }

  function svgStad(u) {
    var s = '<svg viewBox="0 0 ' + VBW + ' ' + VBH + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Karta över en påhittad stad i sex kryssrutor">';
    s += '<rect x="0" y="0" width="' + VBW + '" height="' + VBH + '" fill="#FBF7EF"/>';
    s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (KOLV * CW) + '" height="' + (RADER * CH) + '" fill="#EEE8D8"/>';
    /* dekor: å, kullar, vägar */
    s += '<path d="M 470 30 C 510 150 460 260 505 380 C 545 490 500 545 545 590" fill="none" stroke="#BBDCE6" stroke-width="24" stroke-linecap="round" opacity="0.9"/>';
    s += '<ellipse cx="' + (X0 + 3.5 * CW) + '" cy="' + (Y0 + 3.5 * CH) + '" rx="66" ry="52" fill="#DDE8CE"/>';
    s += '<ellipse cx="' + (X0 + 5.5 * CW) + '" cy="' + (Y0 + 0.5 * CH) + '" rx="60" ry="46" fill="#DDE8CE"/>';
    s += gridLinje() + gridEtiketter();
    /* vägen för skala-frågor */
    if (u && u.vag) {
      var pts = u.vag.map(function (c) { var m = mMitt(c); return m.x + ',' + m.y; }).join(' ');
      s += '<polyline class="vag" points="' + pts + '" fill="none" stroke="#E4572E" stroke-width="9" stroke-dasharray="16 13" stroke-linecap="round"/>';
    }
    /* platser */
    D.NYCKEL.forEach(function (p) {
      var pl = D.PLATSER[p], m = mMitt(pl.kol + pl.rad);
      s += '<g class="plats" data-plats="' + p + '">' + symbol(pl.sym || p, m.x, m.y, 1.05) + '</g>';
    });
    /* pulsmarkering av symbol i nivå 1 */
    if (u && u.puls) {
      var mp = mMitt(platsCell(u.puls));
      s += '<circle class="pulsera" pointer-events="none" cx="' + mp.x + '" cy="' + mp.y + '" r="52" fill="none" stroke="#E4572E" stroke-width="7"/>';
      s += '<rect class="pulsera" pointer-events="none" x="' + (cellXY(platsCell(u.puls)).x + 4) + '" y="' + (cellXY(platsCell(u.puls)).y + 4) + '" width="' + (CW - 8) + '" height="' + (CH - 8) + '" fill="none" stroke="#E4572E" stroke-width="5" rx="10"/>';
    }
    /* markering när svaret visas */
    if (u && u.mark) {
      var c = cellXY(u.mark);
      s += '<rect class="rattmark" pointer-events="none" x="' + (c.x + 5) + '" y="' + (c.y + 5) + '" width="' + (CW - 10) + '" height="' + (CH - 10) + '" fill="none" stroke="#2E9E5B" stroke-width="7" rx="10"/>';
    }
    /* rutor (tryckytor) */
    s += gridRutor();
    /* nyckel */
    s += band();
    s += '<text x="10" y="622" font-size="17" font-weight="700" fill="#7A6F57">KARTANS NYCKEL</text>';
    s += '<text x="' + (VBW - 10) + '" y="622" text-anchor="end" font-size="17" font-weight="700" fill="#E4572E">SKALA: 1 RUTA = 200 M</text>';
    D.NYCKEL.forEach(function (p, i) {
      var x = 14 + i * 155;
      s += '<rect x="' + x + '" y="632" width="148" height="58" rx="10" fill="#FFFFFF" stroke="#E3D9C2" stroke-width="2"/>';
      s += symbol(D.PLATSER[p].sym || p, x + 32, 667, 0.5);
      s += '<text x="' + (x + 62) + '" y="667" font-size="15" fill="#2B2A26">' + kortNamn(D.PLATSER[p].namn) + '</text>';
    });
    s += '</svg>';
    return s;
  }
  function idPlatsFor(cell) {
    for (var p in D.PLATSER) if (platsCell(p) === cell) return p;
    return null;
  }
  function kortNamn(n) { return n.replace('Busshållplatsen', 'Hållplats').replace('Lekplatsen', 'Lekplats').replace('Sjukhuset', 'Sjukhus').replace('Butiken', 'Butik'); }

  function bandFor(v) { for (var i = 0; i < D.REGNBAND.length; i++) if (v >= D.REGNBAND[i].min && v <= D.REGNBAND[i].max) return D.REGNBAND[i]; return D.REGNBAND[0]; }

  function svgTematisk(u) {
    var s = '<svg viewBox="0 0 ' + VBW + ' ' + VBH + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Tematisk karta som visar regn i millimeter per ruta">';
    s += '<rect x="0" y="0" width="' + VBW + '" height="' + VBH + '" fill="#FBF7EF"/>';
    for (var r = 1; r <= 4; r++) for (var k = 0; k < 6; k++) {
      var v = D.REGN[r][k], b = bandFor(v);
      var x = X0 + k * CW, y = Y0 + (r - 1) * CH;
      s += '<rect x="' + x + '" y="' + y + '" width="' + CW + '" height="' + CH + '" fill="' + b.farg + '"/>';
      s += '<text x="' + (x + CW / 2) + '" y="' + (y + CH / 2 + 10) + '" text-anchor="middle" font-size="34" font-weight="700" fill="' + b.text + '">' + v + '</text>';
    }
    s += gridLinje() + gridEtiketter();
    if (u && u.mark) {
      var c = cellXY(u.mark);
      s += '<rect class="rattmark" pointer-events="none" x="' + (c.x + 5) + '" y="' + (c.y + 5) + '" width="' + (CW - 10) + '" height="' + (CH - 10) + '" fill="none" stroke="#2E9E5B" stroke-width="7" rx="10"/>';
    }
    s += gridRutor();
    s += band();
    s += '<text x="10" y="622" font-size="17" font-weight="700" fill="#7A6F57">FÄRGSKALA: NEDERBÖRD I MILLIMETER (SKOLÖVNINGENS MÄTVÄRDEN)</text>';
    D.REGNBAND.forEach(function (b, i) {
      var x = 14 + i * 232;
      s += '<rect x="' + x + '" y="636" width="220" height="46" rx="8" fill="' + b.farg + '" stroke="#C9BFA6" stroke-width="2"/>';
      s += '<text x="' + (x + 110) + '" y="666" text-anchor="middle" font-size="22" font-weight="700" fill="' + b.text + '">' + b.etikett + ' mm</text>';
    });
    s += '</svg>';
    return s;
  }

  function kontur(cx, cy, rx, ry, seed) {
    var d = '', n = 56;
    for (var i = 0; i <= n; i++) {
      var t = i / n * Math.PI * 2;
      var f = 1 + 0.09 * Math.sin(3 * t + seed) + 0.05 * Math.sin(5 * t + seed * 2);
      var x = cx + rx * f * Math.cos(t), y = cy + ry * f * Math.sin(t);
      d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d + ' Z';
  }

  function svgTopo(u) {
    var cx = 560, cy = 320;
    var k10 = kontur(cx, cy, 330, 240, 1.2), k20 = kontur(cx, cy, 250, 180, 2.4),
        k30 = kontur(cx, cy, 170, 122, 0.6), k40 = kontur(cx, cy, 95, 70, 3.1);
    var sjox = 165, sjoy = 470;
    var sjö = kontur(sjox, sjoy, 120, 78, 4.2);
    var s = '<svg viewBox="0 0 ' + VBW + ' ' + VBH + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Topografisk karta med höjdkurvor var tionde meter och en sjö">';
    s += '<rect x="0" y="0" width="' + VBW + '" height="' + VBH + '" fill="#FBF7EF"/>';
    s += '<rect x="14" y="14" width="' + (VBW - 28) + '" height="' + (VBH - 28 - 92) + '" fill="#EEE8D8" rx="14"/>';
    s += '<path d="' + k10 + '" fill="#E9EEDC"/>';
    s += '<path d="' + k20 + '" fill="#E3EAD1"/>';
    s += '<path d="' + k30 + '" fill="#DCE5C7"/>';
    s += '<path class="zon" data-zon="topp" d="' + k40 + '" fill="#D9E4C4"/>';
    s += '<path class="zon" data-zon="sjo" d="' + sjö + '" fill="#BBDCE6"/>';
    s += '<path d="' + k10 + '" fill="none" stroke="#B08968" stroke-width="3" pointer-events="none"/>';
    s += '<path d="' + k20 + '" fill="none" stroke="#B08968" stroke-width="3" pointer-events="none"/>';
    s += '<path d="' + k30 + '" fill="none" stroke="#B08968" stroke-width="3" pointer-events="none"/>';
    s += '<path d="' + k40 + '" fill="none" stroke="#B08968" stroke-width="3" pointer-events="none"/>';
    s += '<path d="' + sjö + '" fill="none" stroke="#7FA9BC" stroke-width="3" pointer-events="none"/>';
    /* each height on its own line, in one row on the right-hand side, where the lines are far apart, on a patch of the map's colour */
    [[330, 240, 1.2, '10', '#E9EEDC'], [250, 180, 2.4, '20', '#E3EAD1'], [170, 122, 0.6, '30', '#DCE5C7'],
     [95, 70, 3.1, '40', '#D9E4C4']].forEach(function (k) {
      var t = 0, f = 1 + 0.09 * Math.sin(3 * t + k[2]) + 0.05 * Math.sin(5 * t + k[2] * 2);
      var x = cx + k[0] * f * Math.cos(t), y = cy + k[1] * f * Math.sin(t);
      s += '<rect x="' + (x - 17).toFixed(1) + '" y="' + (y - 14).toFixed(1) + '" width="34" height="26" rx="6" fill="' + k[4] + '" pointer-events="none"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 8).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="700" fill="#8A6A4A" pointer-events="none">' + k[3] + '</text>';
    });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#E4572E"/>';
    s += '<text x="' + cx + '" y="' + (cy + 40) + '" text-anchor="middle" font-size="21" font-weight="700" fill="#2B2A26">Topp 40 m</text>';
    s += '<text x="' + sjox + '" y="' + (sjoy + 9) + '" text-anchor="middle" font-size="24" font-weight="700" fill="#2A5DB0">Sjön 0 m</text>';
    if (u && u.mark === 'topp') s += '<circle class="rattmark" pointer-events="none" cx="' + cx + '" cy="' + cy + '" r="60" fill="none" stroke="#2E9E5B" stroke-width="7"/>';
    if (u && u.mark === 'sjo') s += '<path class="rattmark" pointer-events="none" d="' + sjö + '" fill="none" stroke="#2E9E5B" stroke-width="7"/>';
    if (u && u.pulsZon === 'topp') s += '<circle class="pulsera" pointer-events="none" cx="' + cx + '" cy="' + cy + '" r="74" fill="none" stroke="#E4572E" stroke-width="7"/>';
    if (u && u.pulsZon === 'sjo') s += '<path class="pulsera" pointer-events="none" d="' + sjö + '" fill="none" stroke="#E4572E" stroke-width="7"/>';
    s += '<text x="24" y="' + (VBH - 62) + '" font-size="19" font-weight="700" fill="#7A6F57">HÖJDKURVOR</text>';
    s += '<text x="24" y="' + (VBH - 34) + '" font-size="19" fill="#2B2A26">Varje streck binder punkter med samma höjd. Stegen är 10 meter.</text>';
    s += '</svg>';
    return s;
  }

  /* ---------- render ---------- */
    function render() {
    var n = D.NIV[S.niva], u = n.upp[S.i];
    el('fragText').textContent = u.fraga;
    el('svarText').textContent = '';
    el('nasta').hidden = true;
    S.svart = false; S.fel = 0;
    el('nivaKnapp').textContent = 'Nivå ' + n.nr;
    el('stjarnText').textContent = String(S.stjarnorNiva);

    /* karta */
    var synlig = null;
    if (n.karta === 'stad') synlig = svgStad(u);
    else if (n.karta === 'tematisk') synlig = svgTematisk(u);
    else synlig = svgTopo(u);
    el('scen').innerHTML = synlig;

    /* kort eller peka */
    var k = el('kort');
    k.innerHTML = '';
    if (u.typ === 'kort') {
      k.classList.remove('pek');
      /* the cards in a new order each time, so the right one is not always first */
      var ordning = u.kort.map(function (_, i) { return i; });
      for (var j = ordning.length - 1; j > 0; j--) {
        var r = Math.floor(Math.random() * (j + 1)), t = ordning[j]; ordning[j] = ordning[r]; ordning[r] = t;
      }
      ordning.forEach(function (i) {
        var text = u.kort[i];
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'svarskort'; b.textContent = text; b.dataset.i = i;
        b.addEventListener('click', function () { svarKort(i); });
        k.appendChild(b);
      });
    } else {
      k.classList.add('pek');
      var p = document.createElement('p');
      p.className = 'pekrad';
      p.textContent = n.karta === 'tematisk' ? 'Peka på en ruta.' : 'Peka på kartan.';
      k.appendChild(p);
    }
    sag(u.fraga);
    bindTaps();
  }

  function markeraRatt(u) {
    /* rita grön markering på rätt mål efter att svaret är visat */
    var n = D.NIV[S.niva];
    if (u.typ === 'tapPlats') u2mark(u, platsCell(u.plats));
    else if (u.typ === 'tapRuta') u2mark(u, u.svarRuta);
    else if (u.typ === 'tapCell') u2mark(u, u.cell);
    else if (u.typ === 'tapHogd') u.mark = u.mal;
    var synlig = n.karta === 'stad' ? svgStad(u) : (n.karta === 'tematisk' ? svgTematisk(u) : svgTopo(u));
    el('scen').innerHTML = synlig;
    bindTaps();
  }
  function u2mark(u, cell) { u.mark = cell; u.puls = null; }

  function ratta(u) {
    S.svart = true;
    S.stjarnorNiva++; S.stjarnorTot++;
    el('stjarnText').textContent = String(S.stjarnorNiva);
    el('svarText').textContent = u.rattText;
    sag(u.rattText);
    blip(880, 0.3);
    markeraRatt(u);
    el('nasta').hidden = false;
  }

  function fel(u, knappEl) {
    S.fel++;
    rapportera('hint', 1);
    if (S.fel === 1) {
      el('svarText').textContent = u.tips;
      sag(u.tips);
      blip(300, 0.2);
      if (knappEl) knappEl.classList.add('lagre');
      setTimeout(function () { if (knappEl) knappEl.classList.remove('lagre'); }, 700);
    } else {
      S.svart = true;
      el('svarText').textContent = u.rattText + ' ' + u.forkl;
      sag(u.rattText);
      blip(330, 0.35);
      markeraRatt(u);
      el('nasta').hidden = false;
    }
  }

  function svarKort(i) {
    if (S.svart) return;
    var u = D.NIV[S.niva].upp[S.i];
    if (i === u.ratt) { ratta(u); }
    else {
      var knapp = el('kort').querySelector('[data-i="' + i + '"]');
      if (knapp) knapp.classList.add('fel');
      setTimeout(function () { if (knapp) knapp.classList.remove('fel'); }, 650);
      if (S.fel === 1) {
        /* pulsera rätt kort direkt? nej: efter första felet bara tips */
      }
      fel(u, knapp);
      if (S.svart) {
        var ratt = el('kort').querySelector('[data-i="' + u.ratt + '"]');
        if (ratt) ratt.classList.add('pulseraknapp');
      }
    }
  }

  function bindTaps() {
    var svg = el('scen').querySelector('svg');
    if (!svg) return;
    if (svg.__bundit) return;
    svg.__bundit = true;
    svg.addEventListener('click', function (e) {
      if (S.svart) return;
      var u = D.NIV[S.niva].upp[S.i];
      var zon = e.target.closest ? e.target.closest('[data-zon]') : null;
      var cell = e.target.getAttribute ? e.target.getAttribute('data-cell') : null;
      if (u.typ === 'tapHogd') {
        if (!zon) { fel(u, null); return; }
        if (zon.getAttribute('data-zon') === u.mal) ratta(u); else fel(u, null);
        return;
      }
      if (!cell) return;
      var rattCell = u.typ === 'tapPlats' ? platsCell(u.plats) : (u.typ === 'tapRuta' ? u.svarRuta : u.cell);
      if (cell === rattCell) ratta(u); else fel(u, null);
    });
  }

  /* ---------- nivåer ---------- */
  function startaNiva(n) {
    S.niva = n; S.i = 0; S.stjarnorNiva = 0; S.fel = 0;
    var nv = D.NIV[n];
    render();
    bindTaps();
    sag(nv.intro);
    rapportera('level', nv.nr);
  }

  function nasta() {
    var n = D.NIV[S.niva];
    if (S.i < n.upp.length - 1) {
      S.i++;
      render();
      bindTaps();
      return;
    }
    /* nivå klar */
    S.klarad[S.niva] = true;
    var ruta = el('ruta');
    el('rutaSiffra').textContent = S.stjarnorNiva + ' av ' + n.upp.length + ' stjärnor';
    if (S.niva < D.NIV.length - 1) {
      el('rutaText').textContent = n.slut;
      el('rutaKnapp').textContent = 'Nivå ' + D.NIV[S.niva + 1].nr;
      sag(n.slut);
      window.__slutKnapp = 'niv';
    } else {
      el('rutaText').textContent = D.SLUTLINJE;
      el('rutaSiffra').textContent = S.stjarnorTot + ' av 20 stjärnor';
      el('rutaKnapp').textContent = 'Spela igen';
      sag(D.SLUTLINJE);
      window.__slutKnapp = 'igen';
      rapportera('round_done', Math.round(S.stjarnorTot / 20 * 100));
    }
    ruta.hidden = false;
    blip(1046, 0.4);
  }

  /* ---------- start ---------- */
  function spela() {
    el('startskarm').hidden = true;
    el('hud').hidden = false;
    el('spel').hidden = false;
    S.play = true;
    S.stjarnorTot = 0;
    rapportera('round_start', 1);
    startaNiva(0);
    bindTaps();
  }

  document.addEventListener('DOMContentLoaded', function () {
    el('spela').addEventListener('click', spela);
    el('nasta').addEventListener('click', nasta);
    el('rutaKnapp').addEventListener('click', function () {
      el('ruta').hidden = true;
      if (window.__slutKnapp === 'igen') { S.stjarnorTot = 0; startaNiva(0); }
      else startaNiva(S.niva + 1);
      bindTaps();
    });
    el('ljud').addEventListener('click', function () {
      S.ljud = !S.ljud;
      el('ljud').textContent = S.ljud ? '🔊' : '🔇';
      el('ljud').setAttribute('aria-pressed', S.ljud ? 'true' : 'false');
      el('ljud').setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Slå på ljudet');
      if (!S.ljud && window.__rostStopp) window.__rostStopp();
      if (!S.ljud) rapportera('sound_off', 1);
    });
    /* tangentbord: 1-3 svar, Enter = Nästa */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !el('nasta').hidden) { el('nasta').click(); return; }
      var i = ['1', '2', '3'].indexOf(e.key);
      if (i >= 0 && D.NIV[S.niva].upp[S.i].typ === 'kort' && el('kort').children[i]) {
        el('kort').children[i].click();
      }
    });
  });
})();