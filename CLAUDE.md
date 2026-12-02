# CLAUDE.md – Game Projects (porteføljeside)

Kontekst for Claude når nettsiden skal videreutvikles i en ny chat eller i Claude Code.
Les hele filen før du gjør endringer, og **oppdater den når noe vesentlig endres**.

Sist oppdatert: 2026-12-02

---

## 1. Kort om prosjektet

En porteføljeside som viser spillene eieren lager i **Godot**, sammen med Claude. Spillene kan
**spilles direkte i nettleseren**. Siden har ingen «om meg»-side. Eieren ønsket den bevisst bort, så
ikke legg den til uten å spørre.

- **Nettside:** https://backwardpizza.github.io/Portfolio/
- **Repo:** https://github.com/BackwardPizza/Portfolio (offentlig, branch `main`)
- **Lokal mappe:** `D:\Portfolio` (Windows)
- **Publisering:** GitHub Pages, «Deploy from a branch», `main` og `/ (root)`
- **Git-verktøy:** eieren bruker **GitHub Desktop** (Commit og deretter Push), ikke terminal-git

### Om eieren
- Kommuniser på **norsk**. Teksten på selve nettsiden er på **engelsk** («Game Projects», «Play»,
  «About the game», «Fullscreen»). Plassholdertekster eieren har bedt om, kan være norske.
- Lager spill i Godot og bruker Claude til planlegging og programmering. Er ikke webutvikler, så
  forklar nye begreper kort og gi konkrete steg.
- Har Node.js v20 installert. Den gamle **Python 2.7** ligger først i PATH, så `python` gir 2.7.
  Bruk derfor **`npx http-server`** og ikke Python for lokal testing.

---

## 2. Teknisk oppbygging

**Ren statisk side.** Den består av HTML, CSS og vanlig JavaScript, uten rammeverk, byggesteg,
npm-avhengigheter eller server-kode. Hold det slik med mindre eieren ber om noe annet. Alle stier er
**relative**, fordi siden ligger under `/Portfolio/` på GitHub Pages. Bruk aldri stier som starter med `/`.

```
Portfolio/
├── index.html              Forsiden: tittel og liste over spill
├── game.html               Spillsiden: game.html?id=<id>
├── CLAUDE.md               Denne filen
├── README.md               Kort GitHub-beskrivelse (laget av GitHub)
├── .nojekyll               Hindrer at GitHub Pages kjører Jekyll. Ikke slett den.
├── .gitattributes          * text=auto
├── tools/optimize-games.mjs  Flytter Godot-motoren til engine/ (se punkt 4b)
├── engine/
│   └── godot-<ver>-<hash>/ Felles Godot-motor: godot.js, godot.wasm, audio-worklets (~38 MB)
├── assets/
│   ├── css/style.css       Alt utseende. Designvariablene ligger i :root øverst.
│   ├── js/projects.js      ← DATA: lista over spill (window.PROJECTS)
│   ├── js/common.js        window.Site: el(), media(), gameUrl(), ratioNumber(), reveal()
│   ├── js/home.js          Bygger forsiden
│   ├── js/game.js          Bygger spillsiden
│   └── images/             Prosjektbilder (starforger.jpg)
└── games/
    └── <id>/               Spillets index.html (peker til engine/), index.pck og ikoner (~300 KB)
```

Scriptene lastes i denne rekkefølgen på begge sidene: `projects.js`, så `common.js`, så `home.js`
eller `game.js`. Det er ingen ES-moduler og ingen `fetch` av JSON, så `projects.js` fungerer også fra disk.

### Datamodell (`assets/js/projects.js`)
```js
{
  id: "prosjekt-1",                       // adresse (?id=) og mappenavnet games/<id>/
  title: "StarForger",
  description: "Kort tekst på forsiden",
  image: "assets/images/starforger.jpg",  // "" gir en plassholder
  game: "games/prosjekt-1/index.html",
  aspectRatio: "16 / 9",                  // styrer spillrammen
  info: ""                                // tekst på spillsiden. En liste ["…","…"] gir flere avsnitt.
}
```
Rekkefølgen i lista er rekkefølgen på forsiden. Spill per 2026-12-02 (begge Godot 4.7, felles motor
`engine/godot-4.7-stable-597437cc/`, viewport 1920×1080):
- **StarForger** (`prosjekt-1`), bilde `starforger.jpg`. Beskrivelsen og info-teksten er fortsatt plassholdere.
- **Small Fellas** (`small-fellas`), bilde `small-fellas.jpg`. Beskrivelse: «An incredible game about a small fella finding his way through life.»
- **Robot Game** (`robot-game`), bilde `robot-game.jpg`, 3D. Arbeidstittel, så navnet kan endres. Beskrivelsen er en plassholder.
- **PokePath** (`pokepath`), prosjektnavn i Godot «PokePath», uten bilde. Beskrivelsen er en plassholder. Lagrer data i `user://`
  (IndexedDB). Ble 2026-12-02 publisert med kjente feil: flyttede filer under `res://HUD/Assets/` og `res://Enemy/enemy_data.gd`
  gjør at veske- og pokedex-knappene, team-visningen og Pelipper-fienden mangler ressurser eller skript.

**Lagring (`user://`) på nett:** Alle spillene deler origin `backwardpizza.github.io`, og Godot skiller lagringer på
prosjektnavnet (`application/config/name`). Prosjektnavnene må derfor være unike, og bytter man prosjektnavn, mister man gamle lagringer.

### Slik virker sidene
- **Forsiden (`home.js`)** sender en `HEAD`-forespørsel til hvert `game`. **Bare prosjekter der
  spillfilene finnes, vises.** Det var et ønske fra eieren. Fra `file://` kan den ikke sjekke, og da
  vises alt. Telleren («01 project») teller bare de som vises.
- **Spillsiden (`game.js`)** finner prosjektet fra `?id=`. Den sjekker om spillet finnes med
  `HEAD` og setter da inn en `<iframe>` med `allow="fullscreen; autoplay; gamepad; …"`. Spillet får
  fokus når det lastes og når man klikker i rammen. Fullscreen-knappen kaller `requestFullscreen`
  på iframen. Det finnes egne meldinger for ukjent id, manglende spillfiler og visning fra `file://`.
  Er `info` tom, står det «Her kommer informasjon om spillet.»
- `[hidden] { display:none !important }` finnes fordi knapper med `display:inline-flex` ellers
  overstyrer `hidden`.

---

## 3. Design

**Mål:** stilfullt og elegant, mørkt som Claude-appen (mørkegrått og sort). Stort og luftig.
Prosjektene skal **ikke se ut som kort**: ingen synlige rammer eller bokser, bare luft og tynne linjer.

### Farger og typografi (`:root` i style.css)
| Variabel | Verdi | Bruk |
|---|---|---|
| `--bg` | `#141312` | sort bakgrunn |
| `--bg-top` | `#1f1e1c` | mørkegrå radial toning øverst på siden |
| `--surface` | `#1c1b19` | bak bilder |
| `--line` | `rgba(236,233,225,.08)` | hårfine skillelinjer |
| `--text` | `#ece9e1` | varm off-white |
| `--muted` | `#a19e96` | brødtekst og beskrivelser |
| `--faint` | `#6b6862` | små etiketter og nummer |
| `--accent` | `#d97757` | Claude-terrakotta. **Brukes sparsomt:** Play-hover, fokusring, markering |

- **Overskrifter:** serif (`--serif`: Iowan Old Style, Palatino Linotype, Palatino, Georgia), vekt 400,
  litt negativ bokstavavstand.
- **Brødtekst:** systemfont (`--sans`). Ingen eksterne fonter eller CDN-er.
- **Etiketter** («01», «01 PROJECT», «ABOUT THE GAME»): 0.78rem, store bokstaver, bokstavavstand 0.22em, `--faint`.

### Forsiden
- Stor serif-tittel «Game Projects» (clamp 3–6.5rem) med teller under.
- Hvert prosjekt er en `li.project` i full bredde med **grid 7fr / 5fr** (bilde / tekst), skilt med
  1px `--line`. Lista har også en linje i bunnen.
- **Annethvert prosjekt speilvendes.** Da byttes også kolonnene (`5fr / 7fr`) slik at **alle bildene
  har nøyaktig samme størrelse**. Det var et ønske fra eieren, så ikke ødelegg det.
- Bilder: 16:9, `object-fit: cover`, radius 6px, myk skygge, rolig zoom (1.035) ved hover.
  Uten bilde vises en plassholder med mørk radial toning og tittelen i blek kursiv serif.
- Teksten har nummer («01»), serif-tittel, beskrivelse og en **Play-knapp** (pilleform, off-white med
  mørk tekst, terrakotta ved hover, ▶-ikon). Bildet lenker også til spillet.
- Elementene tones mykt inn ved scrolling (IntersectionObserver). Det respekterer `prefers-reduced-motion`.
- Under 860px: én kolonne, bildet over teksten.

### Spillsiden
- Øverst: lenken «‹ Game Projects» tilbake til forsiden.
- `.stage-inner` gir spillrammen, tittelen og Fullscreen-knappen **samme bredde, så kantene står på
  linje**. Det var et ønske fra eieren. Bredden er
  `min(100%, max(--min-width, (100svh − 200px) × ratio))` med `--min-width: 720px`.
  Spillet fyller altså skjermhøyden, men blir aldri smalere enn 720px.
- Under rammen: stor serif-tittel til venstre og en diskret «Fullscreen»-knapp (ghost, pille) til høyre.
- God avstand lenger ned (100–200px), deretter en linje og et todelt grid: «ABOUT THE GAME» som
  etikett til venstre og teksten (1.1rem, `--muted`) til høyre.

---

## 4. Godot Web-eksport (viktig)

Eieren bruker Godot 4 (versjon 4.3 eller nyere er nødvendig for eksport med én tråd).

1. **Renderer:** Prosjektene bruker *Forward+* på PC. Det er greit, fordi
   `rendering/renderer/rendering_method.web` står på `gl_compatibility`. Sjekk at den ikke er endret
   (gl_mobile gir svart skjerm). Effekter som bare finnes i Forward+ (f.eks. SDFGI) virker ikke på nettet.
2. **Prosjekt > Eksporter > Web-preset:** **Thread Support AV**, Extensions Support AV, «Export With Debug» AV.
   Uten tråder trengs ingen COOP/COEP-headere, og derfor virker GitHub Pages.
3. **Eksportsti:** `D:\Portfolio\games\<id>\index.html`. **Ikke gi eksportfilene nye navn.**
4. Hurtigtest i Godot: knappen **Remote Deploy**, så **Run in Browser** (krever at presetet er «Runnable»).
6. **Kjør alltid `node tools/optimize-games.mjs` etter eksport** (se 4b).
5. Kun C# kan ikke eksporteres til web i Godot 4. Spillene bruker GDScript.

### 4b. Felles motor (plassbesparelse)
En vanlig eksport legger hele Godot-motoren (~38 MB `index.wasm`) i hver spillmappe. `tools/optimize-games.mjs`
(Node, ingen avhengigheter) gjør dette for hver mappe i `games/`:
- identifiserer motoren (Godot-versjon og sha256 av .wasm og .js) og kopierer den til `engine/godot-<ver>-<hash>/godot.*`
  hvis den ikke finnes der fra før
- skriver om spillets `index.html`: `<script src>` og `GODOT_CONFIG.executable` peker til `../../engine/<id>/godot`,
  og `mainPack` settes til `index.pck` (motorlasteren i Godot 4.7 bruker `executable` som basesti for .wasm,
  .js og audio-worklets)
- sletter spillets egen `index.js`, `index.wasm` og worklet-filer
- kan trygt kjøres flere ganger, støtter `--dry-run` og viser hvilke motorer som brukes og ikke brukes

**Spill som skal dele motor, må eksporteres med nøyaktig samme Godot-versjon** (nå 4.7 stable) **og med «Export With Debug» AV**.
En debug-eksport gir en egen motor, og skriptet advarer om det.
En annen versjon gir en ny `engine/`-mappe automatisk. Motorer som ikke lenger brukes, rapporteres og kan slettes.
Testet 2026-12-01: StarForger kjører med den felles motoren i Chrome. Spill med GDExtensions hoppes over.

**Ytelse:** Hakking første gang nye ting vises skyldes oftest shaderkompilering i WebGL. Løs det med
en lasteskjerm som «varmer opp» materialer og partikler, og bruk `preload()` i stedet for `load()`
under spilling. Bruk OGG til lyd.

---

## 5. Lokal testing

```
cd D:\Portfolio
npx http-server -p 8000 -c-1
```
Åpne http://localhost:8000. `-c-1` slår av hurtigbufferen. Godot-spill virker ikke fra `file://`
(dobbeltklikk på HTML-filen).

---

## 6. Hosting: beslutninger og grenser

- **Valgt: GitHub Pages.** Grensene er 1 GB publisert side, en myk båndbreddegrense på 100 GB per
  måned, 100 MB per fil og offentlig repo på gratisnivå.
- **Ikke Cloudflare** (Workers eller Pages): grensen er **25 MiB per fil**, og Godots `index.wasm` er
  omtrent **39,5 MB**. Den ble derfor valgt bort.
- Omtrent 38 MB av en eksport er **Godot-motoren** (`.wasm`). Selve spillet (`.pck`) er lite
  (StarForger: 262 KB). **Med felles motor (4b) koster hvert nye spill bare noen hundre KB**, pluss 38 MB
  per Godot-versjon. Det gir plass til hundrevis av spill innenfor 1 GB.
- Besøkende laster ned motoren én gang, og nettleseren husker den for de andre spillene.
- Skulle plassen likevel bli for liten: ett repo per spill med egen GitHub Pages-side.
- Bilder: 16:9, helst 1600×900, JPG eller WebP. **Filnavn skiller mellom store og små bokstaver** på GitHub Pages.

---

## 7. Arbeidsflyt: legge til et nytt spill

1. Eksporter fra Godot til `games/<id>/` (se punkt 4).
2. Kjør `node tools/optimize-games.mjs` fra `D:\Portfolio`.
3. Legg til et objekt i `assets/js/projects.js`, og legg eventuelt et bilde i `assets/images/`.
4. Test lokalt med `npx http-server`.
5. I GitHub Desktop: Commit og deretter Push. Følg med under **Actions** («pages build and
   deployment») eller **Settings > Pages**. Last inn siden på nytt med Ctrl + F5.

---

## 8. Ideer og ting som gjenstår

- [ ] Ekte beskrivelse og info-tekst for StarForger, info-tekst for Small Fellas, og beskrivelse og info for Robot Game
- [x] Robot Game eksportert på nytt uten debug, og debug-motoren er slettet (2026-12-02)
- [ ] PokePath: rett de flyttede filene (se over) og eksporter på nytt

**Bytte navn på et spill:** Endre bare `title` i projects.js. Id-en og mappenavnet kan stå som de er.
Skal adressen også endres: gi mappen i `games/` og bildet nytt navn, og oppdater `id`, `game` og `image`. Gamle lenker til `game.html?id=<gammel>` slutter da å virke.
- [ ] Eget domene (kan kobles til i GitHub Pages)
- [ ] Ev. lasteskjerm/shader-oppvarming i spillene mot hakking
- [ ] Ev. favicon og delingsbilde (Open Graph) for lenker i sosiale medier
- [x] Felles Godot-motor (tools/optimize-games.mjs), 2026-12-01

## 9. Regler for videre arbeid

- Behold stilen: mørkt, rolig og luftig, ingen synlige kort, og aksentfargen brukes sparsomt.
- Ingen rammeverk, byggesteg eller eksterne CDN-er uten at eieren ber om det.
- Bruk bare relative stier. Siden ligger under `/Portfolio/`.
- Les filene på nytt før du endrer dem. Eieren redigerer `projects.js` selv.
- Test med en lokal server, også på smal skjerm, før du sier at noe er ferdig.
- Oppdater denne filen når struktur, design eller beslutninger endres.
