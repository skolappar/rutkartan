# Rutkartan – koncept och testplan

**Mål (en sak):** kunna läsa en karta. Karta i tre delar ur Lgr22-punkten: symboler i
kartans nyckel, gradnät (i vilken ruta ligger saken?) och topografiska kartor
(höjdkurvor: var är det högst, vad betyder ett streck).

**Målgrupp och årskurs:** geografi åk 4–6 (katalogens ålder 3–6, ämne Samhälle).
Tom Lgr22-cell: **GE.4-6.3.1** – "Digitala och analoga kartor och deras uppbyggnad med
gradnät, färger, symboler och skala. Topografiska och tematiska kartor." – fanns i 0 av
177 katalograder (admin-ytan 2026-12-01). Befintliga kartappar: Kotten och skogskartan
(räkna rutor till meter, MA.4-6.3.4) och Karttest (världskarta, GE.1-3.3.3/GE.4-6.1.5) –
ingen tränar kartans egen uppbyggnad.

**Kärnmekanik (touch först):** två tryck typer, aldrig drag – tryck direkt på kartan
(symbol eller ruta) eller på ett av tre stora svarskort. Allt ritas i kod (SVG): en
påhittad karta över stan med rutnät A–F / 1–4, kartnyckel med sex symboler, och en
topografisk karta med höjdkurvor var 10 meter. Frågan skrivs ut OCH läses upp med
mp3-röst.

**5-minuterssession:** 15 uppgifter i tre nivåer, fem i varje.
- Nivå 1 – **Symboler**: "Var är lekplatsen?" → peka på symbolen på kartan (kartnymckeln
  ligger bredvid). Ett fel ger uppmaning "Titta i kartans nyckel", två fel pulserar rätt
  symbol.
- Nivå 2 – **Gradnät**: "I vilken ruta ligger kyrkan?" → peka på rutan. Rätt svar visar
  och säger rutans namn ("Kyrkan ligger i ruta C2").
- Nivå 3 – **Höjdkurvor**: var och en av fem: peka på toppen, peka på lägsta punkten,
  och tre kortfrågor (vad betyder strecket märkt 30 / hur mycket höjer sig marken per
  streck / stiger eller faller marken från sjön till toppen).

**Belöning barnet kan berätta om:** stjärnor per nivå och slutrutan "Alla nivåer klara!
15 stjärnor av 15".

**Fakta och källor (hittas aldrig på):**
- Höjdkurvor: streck binds punkter med samma höjd; i appens karta är steget 10 meter
  (strecken är märkta 10, 20, 30, 40). Källa: lärobok/geografiska grunder – kontrolleras
  mot Skolverkets ämnesbeskrivning och allmän kartlära.
- Kartnyckel/symboler: standardformer enligt Lantmäteriets kartnyckel (skola, kyrka,
  sjukhus, butik, lekplats, busshållplats).
- Kartan och staden är **påhittade** – inga påståenden om verkliga platser.
- Lgr22-citatet hämtas ordagrant ur Skolverkets Syllabus API (get_curriculum).

**Varför det funkar på iPad:** en stor karta i fokus, tryck med tummen rakt på kartan,
inga menyer, inga dragningar, inga små knappar.

## Testplan (mätbara krav – innan kod)

1. `node verify.cjs`: 15 uppgifter mot handskriven facitlista (oberoende av appens
   svarFor); varje frågas rätt svar finns på kartan; rutnamn A–F × 1–4 stämmer med
   symbolens cell; höjdkurvsvar mot tabelen 10/20/30/40; tre kort per kortfråga med
   exakt ett rätt; ingen fråga avslöjar svaret; rösttäckning – varje replik har mp3;
   `speechSynthesis` = 0 i appens kod. 0 fel.
2. Spelbart med bara fingrar: `Input.dispatchTouchEvent` på ett helt genomspelat varv
   per nivå (15/15) OCH minst en nivå på driftsatt URL.
3. Pröva felvägen: 1 fel = uppmaning utan stjärnförlust, 2 fel = pulserande rätt
   svar + förklaring, uppgiften flyttar sig inte förrän rätt svar.
4. Allt ryms: `scrollHeight - innerHeight == 0` och `scrollWidth - innerWidth == 0`
   i 1024×768, 768×1024, 390×844, 1440×900 – både startskärm och spel (klicka
   `#startskarm .play` först).
5. Minsta tryckyta ≥ 44 px för alla synliga kontroller (karta-celler ~130×110 px,
   svarskort ~76 px höga) – mätt med getBoundingClientRect i spelet.
6. Svensk text i barnets nivå (åk 4–6), å ä ö, "du", kommatecken i decimaler.
7. Ingen inloggning, ingen reklam, inga länkar ut, inga tredjepartsresurser utöver
   kodsnutten `https://www.skolappar.org/kotten.js`. Mp3 i `ljud/` (Shipholms röst omni),
   `lines.js` före `rosten.js`, `__rostFinns` verifieras på en faktisk replik,
   minst ett `.mp3`-anrop räknas i webbläsaren.
8. Kottens hörn (80×80 uppe till vänster) tomt i start, spel och slutruta i tre
   storlekar.
9. Kortbild: en skärmdump 1200×900 (4:3) av ett riktigt spelmoment (gradnät-karta med
   markerad fråga), ingen pålagd titel.

## Validering (go/no-go)

**Första rundan (andra agent, `hermes -z`, 2026-12-01): NO-GO (fixbar).**
Skäl: (a) nivå 1–2 låg under åk 4–6 ("peka på lekplatsen" = lågstadiet, 15 rätt på
90 sekunder, ingen anledning att stanna 5 minuter); (b) GE.4-6.3.1 namnger sex delar –
konceptet gav tre, **skala saknades helt**; (c) teknisk risk: 390×844 med karta +
nyckel + fråga + tre kort mot `scrollHeight==0`, och mp3 per slumpad fråga.

**Reviderad konceptversion B (gäller): fyra nivåer × fem = 20 uppgifter (≈5 min för åk 4–6),**
alla sex delarna i punkten täckta:
- **Nivå 1 – Symboler i nyckeln:** symbolen pulserar på kartan, frågan är "Vad betyder
  den här symbolen i kartans nyckel?" – tre kort (läsning krävs, passar 10–12 år), plus
  två "var finns X?"-frågor där barnet pekar direkt på kartan.
- **Nivå 2 – Gradnät och skala:** "I vilken ruta ligger kyrkan?" (peka på rutan, svar
  "C2" skrivs och läses) OCH "1 ruta = 200 m … hur långt är det?" (tre kort) – **skala
  införs här**, rutans kortnamn kedjas till meter.
- **Nivå 3 – Tematiska kartar (färger):** en färgkartnyckel (millimeter nederbörd,
  uppmätt som skolövningens egna data, uppges som övningens data, inte verklighet):
  "Vad betyder den mörkaste färgen?", "Var regnar det mest?" (peka på ruta),
  och en kedja: bästa rutan att sitta i = härklänt minst.
- **Nivå 4 – Topografiska kartor:** höjdkurvor 10/20/30/40 (varje streck 10 m, samma
  höjd längs strecket): kedjefrågor ("Från sjön till toppen: hur mycket stiger marken?",
  "stiger eller faller", "vad betyder strecket märkt 30?") plus två pekfrågor
  (högsta/lägsta punkten).
Slutruta: "Alla nivåer klara! 20 stjärnor av 20".

**Också tillagd i v3 av bygget:** telefonlayouten (390×844) kapar kartans höjd och lägger
nyckeln under kartan; mätning efter `#startskarm .play` som vanligt. Frågor och alla
svar är genererade i `data.js` och dumpas av `generate.py` till `stemmer.json`, så mp3
nyckeln alltid är den exakta slumpade frågan.

**Andra rundan:** görs efter att verify.cjs och första speltestet är klara (samma agent
kör då ett skarpt återbesök av de tre skälen).