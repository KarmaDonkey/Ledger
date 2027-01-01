# Ledger – projektbeskrivning

Klistra in den här filen som första meddelande när du startar en ny chatt om
Ledger, så kan den fortsätta där förra slutade. Senast uppdaterad vid
överlämning 2027-01-01 (appen är v3.28).

## Vad det är

Ledger är hushållsbudgeten i Familjeappar: en PWA för iPhone där jag och min
dotter för in utgifter och ser hur vi ligger till mot budgeten. Den delade
budgeten synkas mellan oss via en delad OneDrive-mapp. Var och en har också en
personlig lista som bara synkas mellan ens egna enheter.

## Var den finns

- Repo: `KarmaDonkey/Ledger` (publikt), gren `main`. Publikt av nödvändighet:
  GitHub Pages på ett gratiskonto publicerar bara publika repon. Inga hemligheter,
  e-postadresser eller kontouppgifter får skrivas i repot.
- Live: https://karmadonkey.github.io/Ledger/ via GitHub Pages.
- Versionen står längst ner i Inställningar. Öppna med `?v=N` i adressen om
  telefonen visar en gammal version.

## Filer

- `index.html`: allt i en fil, vanilla HTML, CSS och JS, inga byggsteg.
- `sw.js`: service worker. Sidan nätet först (sparad kopia offline eller vid
  långsam uppkoppling), filerna i `vendor/tesseract/` cache först.
- `vendor/tesseract/`: Tesseract.js 5.1.1 med svensk språkfil (ca 10 MB), för att
  läsa skärmdumpar från banken direkt på telefonen, även utan nät.
- `README.md`, `PROJEKT.md` (den här filen).
- **Det finns inga automatiska tester i repot.** Testerna som skrevs under
  arbetet (Playwright mot ett simulerat OneDrive och Microsoft-inloggning) låg i
  sessionens tillfälliga mapp och följer inte med. En ny session får skriva om de
  tester den behöver.

## Funktioner hittills (v3.28)

- **Utgifter:** för hand, klistra in en lista, eller läs in en skärmdump från
  banken (på enheten, ingen AI). Datum visas och kan rättas per rad, felläsningar
  som "lgår" förstås, och "Show what the reader saw" visar råtexten. Varning om rader kan ha tappats.
- **Automatisk kategorisering:** regellista i Inställningar (starter: ICA, Coop,
  Thailaan, AM Store, Hemköp, Willys, Lidl → Mat) plus att appen lär sig av
  tidigare kategoriserade köp. Matchning sker i början av ett ord. "Auto"-märkning
  på raden och "Remember"-fråga när man byter. Reglerna synkas.
- **Budget:** månadsbudget, valfri startdag, en buffert per period och en Fun-pott.
  Pengar flyttas för hand mellan bufferten och Fun.
- **Analys:** månad, år, dag. Kategorier med detaljvy (nyckeltal, diagram, köplista),
  jämförelse med förra perioden och de två före (växel Off / Last period / Last 2),
  årsvyn börjar den dag spårningen startade, sektionen **Trips & events** (se nedan).
- **Resor och tillfällen ("Trips & events"):** en egen budget som aldrig räknas mot
  dagsbudget, buffert, streak eller månadens siffror. Valuta valfri (SEK som
  standard), valbar symbol, datum och budget valfria. Utländsk valuta ger kurs,
  automatisk kursuppdatering bara hemma och bara de sista 21 dagarna före avresa,
  "Prepare for the trip" (sparar appen, textläsaren och kursen för offline) och en
  checklista. "Copy for next year" kopierar ett tillfälle med datum ett år senare.
  I Analys finns en egen sektion med detaljvy per resa eller tillfälle.
- **Utländsk valuta:** `amount` är alltid kronor. Posten behåller dessutom valuta,
  originalbelopp och den kurs som användes (ändras aldrig i efterhand). Kurser från
  frankfurter.dev (ECB), sparade i telefonen. Inklistrad text och skärmdumpar känner
  igen THB/baht, EUR, USD, GBP med flera.
- **Shared/Personal:** en växel mellan den delade profilen och den egna.
- **OneDrive-synk:** Microsoft-inloggning med PKCE. Mapparna ligger i
  `FamilyApps/Ledger` (delad) och `FamilyApps/Ledger Personal` (bara mina enheter).
  Gamla mappar direkt under roten hittas fortfarande. Ledgers Client ID är **inbyggt**
  (`1b6e7eb9-e971-42b4-bd83-ce92e4086666`, inte hemligt). "Show setup QR" ger en länk med
  Client ID och den delade mappens id (`#setup=…&folder=…`), som en ny enhet skannar
  eller öppnar en gång. Det ersätter det uppslag ("Delat med mig") som Microsoft
  har stängt av. Knappen "Move my Ledger folders into FamilyApps" syns bara om en
  gammal mapp finns kvar.
- **Skydd mot en andra Ledger:** "Create a new Ledger" kräver två tryck med varning
  och erbjuds aldrig på en telefon som använt en delad Ledger.
- **Inte min dator (nödåtkomst utan telefon):** länken `…/Ledger/#borrowed` (står i
  "Show setup QR") eller valet "Using someone else's computer?" på en tom första
  skärm. Allt ligger då i sessionsminnet, ingenting i webbläsaren, ingen bakgrundsfil,
  ingen cache, ingen förnyelsenyckel (inloggningen räcker ca en timme), automatisk
  utloggning efter 15 minuters inaktivitet och knappen "Sign out and clear this
  computer" som också loggar ut Microsoft. Det går inte att skapa en ny Ledger där.
- **Lite glädje:** capybara-märken, säsongsteman (Halloween, jul med
  tomtecapybara, ljusslinga, snö och en snöscen med tomte, gran och ren fäst längst
  ner, sommar, fredag den 13:e).

## Data

- `localStorage`, nycklar med prefixet `ledger.` och `.v1`. Delad profil
  `ledger.shared.*`, personlig `ledger.personal.*`. OneDrive-inställningar i
  `ledger.onedrive.v1`, valutakurser i `ledger.fx.v1`, hemtidszon i `ledger.homeTz.v1`.
  I läget "Inte min dator" är allt i `sessionStorage` i stället.
- Synkade inställningsgrupper (nyast vinner): allowance, monthStartDay, fun,
  categories, rules, trips. Poster slås ihop på id med `updatedAt`, borttagna är
  tombstones i 180 dagar.
- En resa eller ett tillfälle lagras i `trips`. Utgifter på dem har `bucket: 'trip'`
  och `tripId`. **Märkningen `trip` ska behållas** så att äldre appversioner räknar
  rätt, och `entriesInPeriod` utesluter den.

## Viktiga regler och saker att veta

- **Fråga alltid innan du börjar bygga.** Förklara först, bygg när jag säger "bygg".
  Ibland säger jag "bygg och publicera sen till main": då räcker det.
- En merge till `main` publicerar appen: fråga "Ska jag publicera vX till main?" och
  vänta på mitt ja, om jag inte redan sagt det.
- Höj `APP_VERSION` i `index.html` vid varje appändring och skriv versionen i
  commit-meddelandet, t.ex. "(v3.29)". Bara dokumentation höjer inte versionen.
- Repot är publikt: inga nycklar, e-postadresser eller kontouppgifter. Client ID är inte hemligt.
- **Om jag tar bort hemskärmsikonen kan appens lokala data försvinna.** Varna och se
  till att allt är synkat till OneDrive först. Ändra inte ikonen utan att jag ber om det.
- **Ledger är helt på engelska.** Det jag själv kan ändra (kategorier, regler, namn på
  resor) får vara på svenska. Svenska ord som appen läser från banken ska vara kvar.
  Svara mig på svenska.
- Dela aldrig hela mappen `FamilyApps`, bara varje appmapp för sig. `Ledger Personal`
  ska ligga bredvid `Ledger`, aldrig inuti.
- Klicka aldrig "Uppgradera" i Azure. Azure-krediten är slut men appregistreringar är
  gratis och Ledger fungerar.
- Gemensamma regler finns i `KarmaDonkey/projekt-nav` (`konventioner/gemensamt.md`,
  `konventioner/familjeappar.md`) och OneDrive-mönstret i `monster/onedrive.md`.
- Varje session har sin egen arbetsgren (`claude/…`), som står i sessionens instruktioner.
  GitHub raderar grenen när en pull request slås ihop. Skapa om den från senaste `main` med en
  vanlig `git push -u` (tvingad push är blockerad).
- Samordnarsessionen (projekt-nav) kan skicka meddelanden till Ledger-sessionen, men
  Ledger-sessionen har inget verktyg för att svara. Jag får klistra in svar.

## Microsoft-inloggning och Azure

- Appregistreringen (namn Ledger) ligger under ett personligt Microsoft-konto som
  inte är samma som det jag synkar OneDrive med. **Vilket konto står inte här** (repot
  är publikt). Se min anteckning och projekt-nav. Tenant-länkar och entra.microsoft.com
  fungerade inte; det som fungerade var portal.azure.com i ett privat fönster med rätt konto.
- Redirect-adresser i registreringen (Ensidesprogram / Single-page application),
  bekräftat med skärmdump 2027-01-01: Ledgers egen adress, Abroad
  (`https://karmadonkey.github.io/Abroad/`), Headspace (`…/Headspace/`) och den gemensamma
  inloggningssidan (`…/Familjeappar/auth.html`). Ta inte bort någon av dem. Microsofts
  utloggning återvänder till Ledgers egen adress.
- Behörighet som används: `Files.ReadWrite User.Read`, plus `offline_access` utom i
  läget "Inte min dator". Abroad använder `Files.ReadWrite.All`; se punkten om dotterns konto under Öppna frågor.

## Öppna frågor och sådant som är halvgjort

- **Delad mapp utan "Delat med mig":** Microsoft har stängt av uppslaget. Lösningen i
  Ledger (mappens id i setup-länken) är byggd men **inte prövad med min dotters riktiga
  konto**. Oklart om hennes konto kommer åt mappen via id innan hon öppnat
  inbjudningsmejlet. Headspace provar en annan väg (delningslänk via `/shares/…`). Jämför
  när de är testade och behåll den enklaste för henne.
- **Behörighet för dotterns konto (kontrollera om hennes test misslyckas):** Ledger ber bara om
  `Files.ReadWrite`, som enligt Microsoft gäller den inloggades egna filer. Att öppna en mapp i
  någon annans OneDrive via id kan kräva `Files.ReadWrite.All` (som Abroad använder). Det är
  inte bekräftat hur det fungerar för privata Microsoft-konton. Får hon 403 eller 404 på den
  delade mappen är detta det första att pröva. Att lägga till behörigheten gör att alla måste
  godkänna inloggningen på nytt.
- **Abroad** använder Ledgers registrering sedan v2.0 och mappstrukturen `FamilyApps/` sedan v2.1,
  med samma setup-länk (`#setup=…&folder=…`). Inget kvar att göra i Ledger för det.
- **Gemensam inloggningssida:** `Familjeappar/auth.html` finns sedan Familjeappar v1.8 och är testad
  på iPhone (Safari och hemskärmsapp). Den är till för nya appar. **Ledger behåller sin egen
  inloggning** enligt `konventioner/familjeappar.md`; byt bara om jag ber om det.
- Tester saknas i repot (se ovan). Överväg att lägga Playwright-testerna i en `tests/`-mapp.

## Kända fel och begränsningar

- Textläsaren är på svenska och läser inte thailändsk text. Läsning av tecknet ฿ är
  obekräftad; texterna THB och baht läses bra.
- En gammal appversion på en enhet kan tappa symbolen på en resa när den synkar
  inställningar (påverkar inga utgifter).
- Jultemat gäller bara i december och den fasta scenen kan skymma nederkanten av listan
  (listan har extra utrymme längst ner).
- Offline-läget har testats i en simulerad webbläsare, inte på min iPhone.

## Det som ska testas på riktigt

1. **Inte min dator:** öppna `…/Ledger/#borrowed` i ett privat fönster på en annan dator,
   logga in, lägg in en utgift och tryck "Sign out and clear this computer". Kolla
   Microsofts riktiga utloggningssida (den kan visa en kontoväljare) och att man
   landar på "Signed out".
2. **Min dotters anslutning** med en ny setup-länk (Show setup QR) efter att hon
   accepterat inbjudan, på en ny eller frånkopplad telefon.
3. **Offline på iPhone inför Thailand (mars 2027):** skapa resan, tryck "Prepare for
   the trip" på wifi, slå på flygplansläge och öppna appen, lägg in 250 baht, klistra in
   en skärmdump. Ha Ledger på hemskärmen.
4. **Analysens "Trips & events"** med riktiga data, och att jultemat försvinner i januari.

## Relaterade projekt

- **Familjeappar** `KarmaDonkey/Familjeappar`: startsidan med brickan till Ledger.
- **Shoppinglistan** `KarmaDonkey/Shoppinglist`: synkar via Supabase i stället.
- **Abroad** `KarmaDonkey/Abroad`: använder Ledgers OneDrive-lösning och appregistrering.
- **Föreningsbokföring** `KarmaDonkey/forening-bokforing`: samma OneDrive-mönster.
- **projekt-nav** `KarmaDonkey/projekt-nav`: översikt och samordning av alla projekt.
