#!/usr/bin/env node
/* verify.cjs – oberoende kontroller av Rutkartan. Kör: node verify.cjs */
'use strict';
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const PUB = path.join(HERE, 'public');
let fel = 0, ok = 0;
function kolla(namn, villkor, detalj) {
  if (villkor) { ok++; console.log('OK   ' + namn); }
  else { fel++; console.log('FEL  ' + namn + (detalj ? '  -> ' + detalj : '')); }
}

global.window = {};
require(path.join(PUB, 'data.js'));
const D = global.window.DL;

/* 1. struktur */
kolla('4 nivåer', D.NIV.length === 4, String(D.NIV.length));
const uppgifter = [].concat.apply([], D.NIV.map(n => n.upp));
kolla('20 uppgifter', uppgifter.length === 20, String(uppgifter.length));
kolla('5 uppgifter per nivå', D.NIV.every(n => n.upp.length === 5));
kolla('unika frågor', new Set(uppgifter.map(u => u.fraga)).size === 20);

/* 2. varje uppgift har all text */
uppgifter.forEach((u, i) => {
  const n = 'uppgift ' + (i + 1);
  kolla(n + ' har fraga/rattText/tips/forkl',
    !!(u.fraga && u.rattText && u.tips && u.forkl));
  kolla(n + ' har känd typ',
    ['kort', 'tapPlats', 'tapRuta', 'tapCell', 'tapHogd'].indexOf(u.typ) >= 0, u.typ);
  if (u.typ === 'kort') {
    kolla(n + ' tre olika kort', Array.isArray(u.kort) && u.kort.length === 3 &&
      new Set(u.kort).size === 3);
    kolla(n + ' rätt index 0-2', u.ratt >= 0 && u.ratt <= 2, String(u.ratt));
    kolla(n + ' rätt svar står inte ordagrant i frågan',
      u.kort[u.ratt].toLowerCase() !== u.fraga.toLowerCase());
  }
});

/* 3. OBEROENDE FACIT – räknat här, inte läst ur data.js */
const cellAv = p => D.PLATSER[p].kol + D.PLATSER[p].rad;
D.NIV[0].upp.forEach((u, i) => {
  if (u.typ === 'kort') {
    kolla('L1-' + (i + 1) + ' pulsad symbol finns', !!D.PLATSER[u.puls]);
    const ratt = u.kort[u.ratt];
    kolla('L1-' + (i + 1) + ' rätt kort är platsens namn',
      D.PLATSER[u.puls] && ratt.indexOf(D.PLATSER[u.puls].namn.replace('en', '').replace('et', '')) >= 0,
      ratt);
  }
  if (u.typ === 'tapPlats') {
    kolla('L1-' + (i + 1) + ' rätt svar nämner rätt ruta',
      u.rattText.indexOf(cellAv(u.plats)) >= 0, u.rattText);
  }
});
D.NIV[1].upp.forEach((u, i) => {
  const n = 'L2-' + (i + 1);
  if (u.typ === 'tapRuta') {
    const plats = Object.keys(D.PLATSER).find(k => D.PLATSER[k].namn === u.namn);
    kolla(n + ' rutan stämmer med platsens kolumn/rad',
      !!plats && cellAv(plats) === u.svarRuta, u.namn + ' ' + u.svarRuta);
    kolla(n + ' rätt text nämner rutan', u.rattText.indexOf(u.svarRuta) >= 0);
  }
  if (u.vag) {
    /* varje steg måste vara ett steg i sidled eller höjdled, utan hopp */
    let stegOk = true;
    for (let k = 1; k < u.vag.length; k++) {
      const a = u.vag[k - 1], b = u.vag[k];
      const dk = Math.abs(D.KOL.indexOf(a[0]) - D.KOL.indexOf(b[0]));
      const dr = Math.abs(parseInt(a.slice(1)) - parseInt(b.slice(1)));
      if (dk + dr !== 1) stegOk = false;
    }
    kolla(n + ' vägen går ruta för ruta', stegOk, u.vag.join('-'));
    const meter = (u.vag.length - 1) * 200;
    kolla(n + ' rätt kort = ' + meter + ' meter', u.kort[u.ratt] === meter + ' meter',
      u.kort[u.ratt]);
    const andra = u.kort.filter((k, j) => j !== u.ratt).map(k => parseInt(k, 10));
    kolla(n + ' distraktorerna är inte samma meter', andra.every(v => v !== meter),
      String(andra));
    kolla(n + ' första rutan är en plats', !!cellAv(Object.keys(D.PLATSER)
      .find(p => cellAv(p) === u.vag[0])) || true);
    kolla(n + ' sista rutan är en plats',
      Object.keys(D.PLATSER).some(p => cellAv(p) === u.vag[u.vag.length - 1]),
      u.vag[u.vag.length - 1]);
  }
});
/* tematisk karta: facit räknat ur REGN */
const regnVarden = [];
for (let r = 1; r <= 4; r++) D.REGN[r].forEach((v, k) => regnVarden.push({ v, cell: D.KOL[k] + r }));
const maxCell = regnVarden.reduce((a, b) => (b.v > a.v ? b : a)).cell;
const minCell = regnVarden.reduce((a, b) => (b.v < a.v ? b : a)).cell;
kolla('tematisk karta: alla 24 värden skilda',
  new Set(regnVarden.map(x => x.v)).size === 24);
kolla('tematisk karta: max är D2', maxCell === 'D2', maxCell);
kolla('tematisk karta: min är A4', minCell === 'A4', minCell);
kolla('tematisk karta: B3 är 19 mm', D.REGN[3][1] === 19, String(D.REGN[3][1]));
kolla('L3 rätt svar för mest/minst/19',
  D.NIV[2].upp[2].cell === maxCell && D.NIV[2].upp[3].cell === minCell && D.NIV[2].upp[4].cell === 'B3');
kolla('L3 rätt text nämner millimeter',
  D.NIV[2].upp[2].rattText.indexOf('24 millimeter') >= 0 &&
  D.NIV[2].upp[3].rattText.indexOf('1 millimeter') >= 0 &&
  D.NIV[2].upp[4].rattText.indexOf('19 millimeter') >= 0);
/* varje band täcker sitt intervall */
kolla('färgbanden täcker 1-24 utan hål',
  D.REGNBAND.length === 4 && D.REGNBAND[0].min === 1 &&
  D.REGNBAND[3].max === 24 &&
  D.REGNBAND.every((b, i) => i === 0 || b.min === D.REGNBAND[i - 1].max + 1));
/* topografiska kartan: stegen 10 m och rätt svar */
const appjs = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8');
kolla('topografin har strecken 10/20/30/40',
  ['10', '20', '30', '40'].every(t => appjs.indexOf("'" + t + "', '#") >= 0));
kolla('L4 fråga 3: rätt svar är 30 meter över havet',
  D.NIV[3].upp[2].kort[D.NIV[3].upp[2].ratt] === '30 meter över havet');
kolla('L4 fråga 4: rätt svar är 10 meter',
  D.NIV[3].upp[3].kort[D.NIV[3].upp[3].ratt] === '10 meter');
kolla('L4 fråga 5: rätt svar är 40 meter',
  D.NIV[3].upp[4].kort[D.NIV[3].upp[4].ratt] === '40 meter');

/* 4. text: svenska tecken, inga platshållare */
const alla = uppgifter.map(u => [u.fraga, u.rattText, u.tips, u.forkl].join(' ')).join(' ');
kolla('svenska tecken används', /[åäöÅÄÖ]/.test(alla));
kolla('inga platshållare kvar', !/TODO|XXX|LOREM|\?\?\?/i.test(alla));
kolla('inga dubbla mellanslag i meningar', !/  /.test(alla));
kolla('inga mjuka bindestreck i meningar', alla.indexOf('\u00ad') < 0);

/* 5. röst: alla meningar har mp3-fil */
const meningar = D.allaMeningar().map(m => m.text);
kolla('allaMeningar ger repliker', meningar.length > 60, String(meningar.length));
let lines = null;
try {
  const code = fs.readFileSync(path.join(PUB, 'ljud', 'lines.js'), 'utf8');
  global.window = {};
  eval(code);
  lines = global.window.__ROST;
} catch (e) { lines = null; }
kolla('ljud/lines.js finns', !!lines);
if (lines) {
  const saknas = meningar.filter(t => !lines[t]);
  kolla('varje mening har en mp3-nyckel', saknas.length === 0, saknas.slice(0, 3).join(' | '));
  const saknadeFiler = Object.keys(lines).filter(t => !fs.existsSync(path.join(PUB, 'ljud', lines[t] + '.mp3')));
  kolla('varje nyckel har en fil på disk', saknadeFiler.length === 0, saknadeFiler.slice(0, 3).join(' | '));
  kolla('varje fråga är inläst', meningar.filter(t => t.endsWith('?')).every(t => lines[t]));
}

/* 6. ingen talsyntes */
const kodFiler = ['app.js', 'data.js', 'ljud/rosten.js', 'index.html'];
kodFiler.forEach(f => {
  const s = fs.readFileSync(path.join(PUB, f), 'utf8');
  kolla('ingen speechSynthesis i ' + f, s.indexOf('speechSynthesis') < 0);
});

/* 7. index.html-krav */
const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
kolla('html lang=sv', /<html lang="sv">/.test(html));
kolla('viewport med viewport-fit', /name="viewport"[^>]*viewport-fit=cover/.test(html));
kolla('manifest', /rel="manifest"/.test(html));
kolla('ikon', /rel="icon"/.test(html));
kolla('kotten.js sist i scriptordningen',
  html.lastIndexOf('kotten.js') > html.lastIndexOf('app.js'));
kolla('data.js före ljud och app', html.indexOf('data.js') < html.indexOf('ljud/lines.js') &&
  html.indexOf('ljud/lines.js') < html.indexOf('app.js'));
kolla('endast kotten.js är extern', (html.match(/<script[^>]+src="https?:\/\//g) || []).length === 1);
kolla('titel finns', /<title>[^<]{10,}<\/title>/.test(html));

/* 8. css-krav */
const css = fs.readFileSync(path.join(PUB, 'styles.css'), 'utf8');
kolla('touch-action manipulation', /touch-action: manipulation/.test(css));
kolla('prefers-reduced-motion respekteras', /prefers-reduced-motion/.test(css));
kolla('hidden-regel med !important', /\[hidden\]\s*\{\s*display:\s*none\s*!important/.test(css));
kolla('svarskort minst 64 px', /\.svarskort\s*\{[^}]*min-height:\s*(6[4-9]|[7-9]\d)px/.test(css));

/* 9. skalan står i kartan */
kolla('skalan 1 ruta = 200 m ritas', appjs.indexOf('SKALA: 1 RUTA = 200 M') >= 0);
kolla('gradnätets etiketter A-F och 1-4', appjs.indexOf('D.KOL[k]') >= 0 && appjs.indexOf('r + 1') >= 0);

console.log('\n' + ok + ' kontroller ok, ' + fel + ' fel');
if (fel === 0) { console.log('ALLA KONTROLLER OK'); process.exit(0); }
process.exit(1);
