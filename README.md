# Rutkartan

Rutkartan is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://rutkartan.skolappar.org/** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/rutkartan

> Läs kartor på riktigt: kartans nyckel och symboler, gradnätet (A–F, 1–4), skalan 1 ruta = 200 meter, en tematisk färgkarta och höjdkurvor var 10 meter. Fyra nivåer, 20 uppgifter, frågan skrivs och läses upp.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Läs kartor på riktigt: kartans nyckel och symboler, gradnätet (A–F, 1–4), skalan 1 ruta = 200 meter, en tematisk färgkarta och höjdkurvor var 10 meter. Fyra nivåer, 20 uppgifter, frågan skrivs och läses upp.

![Rutkartan](public/kort.png)

**Spela:** https://rutkartan.skolappar.org · **På Skolappar:** [skolappar.org/app/rutkartan](https://www.skolappar.org/app/rutkartan) · öppen källkod (MIT)

## Om appen

Rutkartan tränar kartans uppbyggnad i geografi åk 4–6 (Lgr22 GE.4-6.3.1) i fyra nivåer med fem uppgifter var.

Nivå 1 – kartans nyckel: en symbol pulserar på kartan och eleven väljer vad den betyder (skola, kyrka, sjukhus, butik, lekplats, busshållplats), och pekar sedan på butiken och sjukhuset på kartan. Nivå 2 – gradnät och skala: i vilken ruta ligger kyrkan (E1)? Hur långt är det mellan två platser när vägen är streckad och 1 ruta = 200 meter? Nivå 3 – tematisk karta: en färgkarta över regn i millimeter med färgskala, eleven läser nyckeln, hittar mest och minst regn och rutan med 19 millimeter. Nivå 4 – topografisk karta: höjdkurvor märkta 10, 20, 30 och 40 meter, eleven pekar på toppen och på sjön (0 meter) och räknar ut hur mycket marken stiger mellan två streck och från sjön till toppen.

Kartan, staden och regnsiffrorna är påhittade och finns bara i appen – regnsiffrorna är en skolövnings egna mätvärden, inte ett verkligt klimat. Symbolerna följer vanliga karttecken, inspirerade av Lantmäteriets kartnyckel. Allt ritas i kod, inga bildfiler.

För den vuxne: frågan står skriven och läses upp (mp3, sv-SE-Sofie), så appen fungerar med ljudet avstängt. Rätt svar på första försöket ger en stjärna, fel kostar ingen stjärna: efter ett fel får eleven en riktad ledtråd, efter två pulserar rätt svar med förklaring. En runda tar ungefär fem minuter och slutar med "Alla fyra nivåer är klara!" och antal stjärnor av 20. Ingen inloggning, ingen reklam, inga länkar ut, inga uppgifter om barn.

## Läroplanen

Rutkartan följer Lgr22 och tränar det här centrala innehållet:

- **Geografi, åk 4–6 – Geografins metoder och verktyg:** Digitala och analoga kartor och deras uppbyggnad med gradnät, färger, symboler och skala. Topografiska och tematiska kartor. (GE.4-6.3.1)

## Om Skolappar

Rutkartan är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Rutkartan körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
cd public && python3 -m http.server 8080
```

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## Verify

`node verify.cjs` – runs the app's own checks.

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
