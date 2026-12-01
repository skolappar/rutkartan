/* Rutkartan – all data. Kartan och staden är påhittade.
   Fakta: höjdkurvor (streck = punkter på samma höjd, här steget 10 m),
   fmtalning färgskala, kartnyckelns symboler (vanliga karttecken,
   inspirerade av Lantmäteriets kartnyckel).
   GE.4-6.3.1 hämtad ordagrant ur Skolverkets Syllabus API. */
window.DL = (function () {
  'use strict';

  var KOL = ['A', 'B', 'C', 'D', 'E', 'F'];
  var NIVANVN = ['Kartans nyckel', 'Gradnät och skala', 'Tematisk karta', 'Höjdkurvor'];

  var PLATSER = {
    lekplats: { namn: 'Lekplatsen', kol: 'A', rad: 2, x: 1, y: 1 },
    skola:    { namn: 'Skolan',     kol: 'B', rad: 1, x: 1, y: 0 },
    kyrka:    { namn: 'Kyrkan',     kol: 'E', rad: 1, x: 4, y: 0 },
    sjukhus:  { namn: 'Sjukhuset',  kol: 'F', rad: 3, x: 5, y: 2 },
    butik:    { namn: 'Butiken',    kol: 'C', rad: 3, x: 2, y: 2 },
    busshal:  { namn: 'Busshållplatsen', kol: 'E', rad: 4, x: 4, y: 3 }
  };
  var NYCKEL = ['skola', 'kyrka', 'sjukhus', 'butik', 'lekplats', 'busshal'];

  /* tematisk karta: regn i millimeter, skolövningens egna mätvärden.
     rad 1 överst, kolumn A vänster. Alla 24 värden skilda. */
  var REGN = {
    1: [5, 9, 14, 3, 21, 11],
    2: [17, 2, 8, 24, 6, 13],
    3: [10, 19, 4, 15, 7, 22],
    4: [1, 12, 23, 16, 18, 20]
  };
  var REGNBAND = [
    { min: 1, max: 6, farg: '#EAF3FA', text: '#2B2A26', etikett: '1–6' },
    { min: 7, max: 12, farg: '#B9D8EE', text: '#2B2A26', etikett: '7–12' },
    { min: 13, max: 18, farg: '#7FB6DF', text: '#2B2A26', etikett: '13–18' },
    { min: 19, max: 24, farg: '#3E86C1', text: '#FFFFFF', etikett: '19–24' }
  ];
  var SKALA_M_PER_RUTA = 200;

  function ruta(kol, rad) { return kol + rad; }
  function cellsTill(vag) { return vag.length - 1; } /* antal steg */
  function meterAv(vag) { return cellsTill(vag) * SKALA_M_PER_RUTA; }

  var NIV = [
    { nr: 1, karta: 'stad', rubrik: NIVANVN[0], intro: 'Nivå 1. Kartans nyckel.', slut: 'Bra läst i kartnyckeln!', upp: [
      { typ: 'kort', puls: 'kyrka',
        fraga: 'Vad står den här symbolen för i kartans nyckel?',
        kort: ['Kyrkan', 'Sjukhuset', 'Butiken'], ratt: 0,
        rattText: 'Den symbolen står för kyrkan.',
        tips: 'Kolla i kartans nyckel nertill.',
        forkl: 'Kyrkan har sin egen symbol i nyckeln – en byggnad med ett litet kors.' },
      { typ: 'kort', puls: 'lekplats',
        fraga: 'Vad står den symbolen som lyser för i kartans nyckel?',
        kort: ['Busshållplatsen', 'Lekplatsen', 'Butiken'], ratt: 1,
        rattText: 'Den symbolen står för lekplatsen.',
        tips: 'Kolla i kartans nyckel nertill.',
        forkl: 'Leta efter samma symbol i nyckeln – där står vad varje symbol betyder.' },
      { typ: 'kort', puls: 'skola',
        fraga: 'Vad står den symbolen för i kartans nyckel?',
        kort: ['Skolan', 'Sjukhuset', 'Kyrkan'], ratt: 0,
        rattText: 'Den symbolen står för skolan.',
        tips: 'Kolla i kartans nyckel nertill.',
        forkl: 'Skolan har en egen symbol i kartans nyckel.' },
      { typ: 'tapPlats', plats: 'butik',
        fraga: 'Var finns butiken på kartan?',
        rattText: 'Butiken ligger i ruta C3.',
        tips: 'Hitta symbolen för butiken i nyckeln och leta sedan efter den på kartan.',
        forkl: 'Butiken känns igen på sin symbol i ruta C3.' },
      { typ: 'tapPlats', plats: 'sjukhus',
        fraga: 'Var finns sjukhuset på kartan?',
        rattText: 'Sjukhuset ligger i ruta F3.',
        tips: 'Hitta symbolen för sjukhuset i nyckeln och leta sedan efter den på kartan.',
        forkl: 'Sjukhuset känns igen på det röda korset i ruta F3.' }
    ] },
    { nr: 2, karta: 'stad', rubrik: NIVANVN[1], intro: 'Nivå 2. Gradnät och skala.', slut: 'Bra med gradnätet!', upp: [
      { typ: 'tapRuta', svarRuta: 'E1', namn: 'Kyrkan',
        fraga: 'I vilken ruta ligger kyrkan?',
        rattText: 'Kyrkan ligger i ruta E1.',
        tips: 'Följ kolumnen med bokstaven uppifrån och raden med siffran vid sidan.',
        forkl: 'Kyrkan står i kolumn E och rad 1 – alltså ruta E1.' },
      { typ: 'tapRuta', svarRuta: 'E4', namn: 'Busshållplatsen',
        fraga: 'I vilken ruta ligger busshållplatsen?',
        rattText: 'Busshållplatsen ligger i ruta E4.',
        tips: 'Följ kolumnen med bokstaven uppifrån och raden med siffran vid sidan.',
        forkl: 'Busshållplatsen står i kolumn E och rad 4 – alltså ruta E4.' },
      { typ: 'kort', vag: ['A2', 'B2', 'C2', 'C3'],
        fraga: 'Kartan har skalan 1 ruta = 200 meter. Hur långt är det från lekplatsen till butiken? Vägen är streckad.',
        kort: ['300 meter', '600 meter', '3000 meter'], ratt: 1,
        rattText: 'Vägen tar 3 rutor – det blir 600 meter.',
        tips: 'Räkna hur många rutor vägen tar och gå på skalan i nyckeln.',
        forkl: '3 rutor × 200 meter = 600 meter.' },
      { typ: 'kort', vag: ['A2', 'B2', 'C2', 'D2', 'E2', 'F2', 'F3'],
        fraga: 'Hur långt är det från lekplatsen till sjukhuset? Vägen är streckad.',
        kort: ['120 meter', '1200 meter', '12000 meter'], ratt: 1,
        rattText: 'Vägen tar 6 rutor – det blir 1200 meter.',
        tips: 'Räkna rutorna längs den streckade vägen.',
        forkl: '6 rutor × 200 meter = 1200 meter.' },
      { typ: 'kort', vag: ['E1', 'D1', 'C1', 'B1', 'A1', 'A2'],
        fraga: 'Hur långt är det från kyrkan till lekplatsen? Vägen är streckad.',
        kort: ['100 meter', '500 meter', '1000 meter'], ratt: 2,
        rattText: 'Vägen tar 5 rutor – det blir 1000 meter.',
        tips: 'Räkna rutorna längs den streckade vägen.',
        forkl: '5 rutor × 200 meter = 1000 meter.' }
    ] },
    { nr: 3, karta: 'tematisk', rubrik: NIVANVN[2], intro: 'Nivå 3. Tematisk karta.', slut: 'Bra tolkad färgkarta!', upp: [
      { typ: 'kort',
        fraga: 'Vad betyder den mörkaste färgen i kartans nyckel?',
        kort: ['Mest regn: 19 till 24 millimeter', 'Minst regn: 1 till 6 millimeter', 'Här har det aldrig regnat'], ratt: 0,
        rattText: 'Den mörkaste färgen betyder mest regn: 19 till 24 millimeter.',
        tips: 'Kolla färgskalan i kartans nyckel.',
        forkl: 'Färgskalan går från ljus (1 till 6 millimeter) till mörk (19 till 24 millimeter).' },
      { typ: 'kort',
        fraga: 'Vad betyder den ljusaste färgen i kartans nyckel?',
        kort: ['1 till 6 millimeter regn', '19 till 24 millimeter regn', 'Här har det aldrig regnat'], ratt: 0,
        rattText: 'Den ljusaste färgen betyder minst regn: 1 till 6 millimeter.',
        tips: 'Kolla färgskalan i kartans nyckel.',
        forkl: 'Ljus färg är 1 till 6 millimeter, mörk färg är 19 till 24 millimeter.' },
      { typ: 'tapCell', cell: 'D2',
        fraga: 'Var regnar det mest enligt färgskalan?',
        rattText: 'Mest regn, 24 millimeter, finns i ruta D2.',
        tips: 'Leta efter den mörkaste rutan på kartan.',
        forkl: 'Ruta D2 är mörkast – 24 millimeter – och ligger i det mörkaste bandet i nyckeln.' },
      { typ: 'tapCell', cell: 'A4',
        fraga: 'Var regnar det minst enligt färgskalan?',
        rattText: 'Minst regn, 1 millimeter, finns i ruta A4.',
        tips: 'Leta efter den ljusaste rutan på kartan.',
        forkl: 'Ruta A4 är ljusast – 1 millimeter – och ligger i det ljusaste bandet i nyckeln.' },
      { typ: 'tapCell', cell: 'B3',
        fraga: 'Var har det regnat 19 millimeter?',
        rattText: '19 millimeter finns i ruta B3.',
        tips: 'Siff­ran står i varje ruta – leta efter 19.'.replace('­', ''),
        forkl: 'Ruta B3 har 19 millimeter och hör till det mörkaste färgbandet 19–24.' }
    ] },
    { nr: 4, karta: 'topo', rubrik: NIVANVN[3], intro: 'Nivå 4. Höjdkurvor.', slut: 'Bra höjdkurvor!', upp: [
      { typ: 'tapHogd', mal: 'topp',
        fraga: 'Var är det högst på kartan?',
        rattText: 'Högst är toppen: 40 meter över havet.',
        tips: 'Leta efter strecket med den högsta siffran.',
        forkl: 'Det minsta strecket är märkt 40 – det är toppen av kullen.' },
      { typ: 'tapHogd', mal: 'sjo',
        fraga: 'Var ligger sjön – den lägsta punkten?',
        rattText: 'Sjön ligger längst i väster: 0 meter.',
        tips: 'Sjön är det blå området på kartan.',
        forkl: 'Vattnet ligger lägre än det nedersta höjdkurvorst­recket: 0 meter.'.replace('­', '') },
      { typ: 'kort',
        fraga: 'Vad betyder strecket som är märkt 30?',
        kort: ['30 meter över havet', '30 meter mellan varje streck', '30 träd på höjden'], ratt: 0,
        rattText: 'Strecket går genom alla punkter som ligger 30 meter över havet.',
        tips: 'Titta på streckens siffror på kartan.',
        forkl: 'Ett höjdkurvorst­reck binder punkter med samma höjd: 30 meter över havet.'.replace('­', '') },
      { typ: 'kort',
        fraga: 'Hur mycket höjer sig marken mellan två streck?',
        kort: ['10 meter', '20 meter', '100 meter'], ratt: 0,
        rattText: 'Det är 10 meter mellan varje streck.',
        tips: 'Titta på siffrorna vid strecken.',
        forkl: 'Strecken är märkta 10, 20, 30 och 40 – alltså 10 meter emellan.' },
      { typ: 'kort',
        fraga: 'Hur mycket stiger marken från sjön till toppen?',
        kort: ['10 meter', '40 meter', '400 meter'], ratt: 1,
        rattText: 'Sjön ligger på 0 meter och toppen på 40 – skillnaden är 40 meter.',
        tips: 'Räkna från sjöns noll till toppens 40.',
        forkl: 'Höjdskillnaden är 40 − 0 = 40 meter.' }
    ] }
  ];

  var SLUTLINJE = 'Alla fyra nivåer är klara!';

  function allaMeningar() {
    var ut = [], sedd = {};
    function ta(t) { if (t && !sedd[t]) { sedd[t] = 1; ut.push({ text: t, röst: 'sv' }); } }
    NIV.forEach(function (n) {
      ta(n.intro); ta(n.slut);
      n.upp.forEach(function (u) {
        ta(u.fraga); ta(u.rattText); ta(u.tips); ta(u.forkl);
      });
    });
    ta(SLUTLINJE);
    return ut;
  }

  function spridningsMeningar() { /* används av generate.py via node */
    return allaMeningar();
  }

  return {
    KOL: KOL, NIVANVN: NIVANVN, PLATSER: PLATSER, NYCKEL: NYCKEL,
    REGN: REGN, REGNBAND: REGNBAND, SKALA_M_PER_RUTA: SKALA_M_PER_RUTA,
    NIV: NIV, SLUTLINJE: SLUTLINJE, allaMeningar: allaMeningar
  };
})();