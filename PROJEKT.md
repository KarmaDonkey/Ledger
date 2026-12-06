# Ledger – projektbeskrivning

Klistra in den här filen som första meddelande när du startar en ny chatt om
Ledger, så kan den fortsätta där förra slutade.

## Vad det är

Ledger är hushållsbudgeten i Familjeappar: en PWA för iPhone där jag och min
dotter för in utgifter och ser hur vi ligger till mot budgeten. Den delade
budgeten synkas mellan oss via en delad OneDrive-mapp. Var och en har också en
personlig lista som bara synkas mellan ens egna enheter.

## Var den finns

- Repo: `KarmaDonkey/Ledger` (publikt), gren `main`.
- Live: https://karmadonkey.github.io/Ledger/ via GitHub Pages.
- Versionen står längst ner på sidan (v3.23 när den här filen skrevs).

## Filer

- `index.html`: allt i en fil, vanilla HTML, CSS och JS. Source Serif 4 och
  IBM Plex Sans/Mono, ljust och mörkt tema. Accentfärg guld.
- `sw.js`: service worker. Sidan nätet först (med sparad kopia offline eller
  vid långsam uppkoppling), filerna i `vendor/tesseract/` cache först.
- `vendor/tesseract/`: Tesseract.js med svensk språkfil, för att läsa
  skärmdumpar från banken direkt på telefonen.
- `README.md`, `PROJEKT.md` (den här filen).

## Funktioner hittills

- **Utgifter:** lägg till för hand, klistra in en lista (t.ex. från Claude
  eller ett kalkylark) eller läs in en skärmdump från banken. Datum visas och
  kan rättas, och köp kategoriseras automatiskt efter butik.
- **Budget:** månadsbudget (allowance), valfri startdag för månaden, en buffert
  per period och en Fun-pott. Pengar kan flyttas för hand mellan bufferten och Fun.
- **Analys:** per månad, år och period, kategorier med detaljvy, jämförelse
  med de två senaste perioderna och en trend för över/under budget. Årsvyn
  börjar den dag spårningen startade.
- **Resor och valuta:** resor med egen budget, utgifter i utländsk valuta,
  kurser från frankfurter.dev (ECB) som sparas för offline.
- **Gemensam/Personlig:** en växel mellan den delade profilen och den egna.
  Helt separata data.
- **OneDrive-synk** (se projekt-nav `monster/onedrive.md`): Microsoft-inloggning
  med PKCE, Client ID skrivs in i appen (eller via QR-kod/länk till en ny enhet).
  Mapparna ligger i `FamilyApps/Ledger` (delad) och `FamilyApps/Ledger Personal`
  (bara mina enheter). Visar vem som har tillgång och vem som lagt in varje post.
  Tyst förnyad inloggning vid start, med en knapp om det behövs.
- **Lite glädje:** capybara-märken för mål och streaks, säsongsteman
  (Halloween, jul med jultomte-capybara och snö, sommar, fredag den 13:e).
- Länken till Familjeappar finns i sidhuvudet.

## Data

- `localStorage`, nycklar med prefixet `ledger.` och `.v1`. Den delade profilen
  har `ledger.shared.*` (entries, categories, allowance, buckets, badges …),
  den personliga `ledger.*` utan `shared`. OneDrive-inställningar i
  `ledger.onedrive.v1`, valutakurser i `ledger.fx.v1`.
- Poster har `updatedAt` och borttagna sparas som tombstones (180 dagar), så att
  två enheter kan slås ihop utan att skriva över varandra.

## Viktiga regler och saker att veta

- **Fråga alltid innan du börjar bygga.** Förklara först, bygg när jag säger till.
- Repot är publikt: inga nycklar eller hemligheter i koden. Client ID skrivs in i appen.
- **Om jag tar bort hemskärmsikonen kan appens lokala data försvinna**, till
  exempel de personliga utgifterna. Varna mig och se till att det finns en
  säkerhetskopia (eller att allt är synkat till OneDrive) innan du föreslår något sådant.
- Ändra inte ikonen utan att jag uttryckligen ber om det.
- Höj `APP_VERSION` i `index.html` vid varje ändring och skriv versionen i
  commit-meddelandet, t.ex. "(v3.24)".
- En merge till `main` publicerar appen: fråga "Ska jag publicera vX till main?"
  och vänta på mitt ja.
- **Ledger är helt på engelska** (beslutat 2026-12-06). En app har ett språk, inte
  blandat. Ny text i gränssnittet skrivs på engelska. Svenska ord som appen läser in
  från banken (t.ex. veckodagar i skärmdumpar) ska vara kvar.
- Gemensamma regler för alla projekt finns i `KarmaDonkey/projekt-nav`
  (`konventioner/gemensamt.md` och `konventioner/familjeappar.md`).

## Öppna frågor

- Ska den svenska som finns kvar i gränssnittet översättas? Det gäller
  standardkategorierna (Kläder, Nöje, Räkningar, Övrigt), helgdagarnas namn,
  växeln Gemensam/Personlig, "God Jul!", "Fortsätt så!" och inbjudningstexten i OneDrive.

## Relaterade projekt

- **Familjeappar** `KarmaDonkey/Familjeappar`: startsidan med brickan till Ledger.
- **Shoppinglistan** `KarmaDonkey/Shoppinglist`: synkar via Supabase i stället.
- **Abroad** `KarmaDonkey/Abroad`: ska använda Ledgers OneDrive-lösning i v2.
- **Föreningsbokföring** `KarmaDonkey/forening-bokforing`: bygger på samma
  OneDrive-mönster, i en mer utbyggd form.
- **projekt-nav** `KarmaDonkey/projekt-nav`: översikt och samordning av alla projekt.
