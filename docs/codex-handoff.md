# KATI V · Shënime për seancën e ardhshme

Data e përditësimit është **6 dhjetor 2026**. Lexo [udhëzimet e projektit](../AGENTS.md) para se të ndryshosh kodin. Puno në kopjen ekzistuese dhe instalo përditësimin në telefon vetëm pasi të mbyllen ndryshimet dhe përdoruesi ta kërkojë. Për commit dhe push kërkohet miratim i shprehur.

## Ndryshimet e sotme

- **Hyrja në lojë.** Faqet e mirëseardhjes dhe të hyrjes përdorin videon e Canva-s në të majtë, me tekstin dhe butonat në të djathtë. Videoja e paketuar luhet një herë pa zë dhe ka një kuadër statik për Reduce Motion. U korrigjua mbyllja e aplikacionit gjatë hyrjes si mysafir, që ndodhte kur aplikacioni përpiqej ta ndalte videon pasi luajtësi i videos ishte liruar. U rregullua edhe orientimi horizontal i dritareve modale. [Faqosja e hyrjes](../Frontend/src/intro-layout.tsx) · [Komponentët e përbashkët](../Frontend/src/ui.tsx)
- **Menuja kryesore, dyqani, ndihma dhe progresi.** U shtuan karta me ilustrime 3D dhe shfletim horizontal. Menuja ka seksionet Loja, Komuniteti dhe Progresi. Dyqani shfaq paketat e letrave, tavolinën premium dhe avatarin ekskluziv. Ndihma ka pesë tema. Niveli dhe EXP ndan progresin aktual nga shpërblimi i nivelit të radhës. [Menuja](../Frontend/src/home.tsx) · [Dyqani](../Frontend/src/community.tsx) · [Ndihma dhe progresi](../Frontend/src/help-progression.tsx)
- **Renditja.** Karuseli shfaq deri në 10 lojtarë dhe në fund kartën **Të gjithë**. Ajo hap një listë globale vertikale me deri në 100 lojtarë, me emër, shtet, pikë dhe nivel. Lojtari aktual dallohet me blu në vendin e vet. Nëse është jashtë 100-shes, shfaqet një herë pas vendit #100 me renditjen e vet, p.sh. #251. Aktualisht katalogu i demonstrimit ka katër lojtarë. [Karuseli](../Frontend/src/leaderboard.tsx) · [Lista e plotë](../Frontend/src/leaderboard-all.tsx) · [Logjika e renditjes](../Frontend/src/ranking.ts)
- **Miqtë, profili, modalitetet, konfigurimi, turnetë dhe sfidat.** Miqtë shfaqen në karta me avatar dhe status. Profili ka kartën e identitetit pranë fushës së emrit. Modalitetet, turnetë dhe sfidat përdorin karta 3D. Konfigurimi ka miniatura të vendeve dhe të partnerëve përballë për Pa internet, Online, Me botë dhe Trajnim. Online ruan dy formatet me katër vende. [Faqet e komunitetit](../Frontend/src/community.tsx) · [Profili](../Frontend/src/navigation.tsx) · [Modalitetet dhe konfigurimi](../Frontend/src/game-setup.tsx)
- **Faqosja horizontale.** Dora e lojtarit u zhvendos poshtë tavolinës dhe butoni i veprimit mbeti pranë pikëve. Te renditja dhe karuselet, shigjetat dolën anash për të liruar lartësi. Lista e plotë Top 100 mbetet vertikale. [Faqet e lojës](../Frontend/src/play.tsx) · [Karuseli i përbashkët](../Frontend/src/card-carousel.tsx)
- **Tavolina dhe ambientet e qyteteve.** Avatarët katrorë vendosen kryesisht jashtë skajeve të tavolinës. Korniza dhe emblema në cepin e poshtëm majtas shfaqen sipas nivelit demonstrues kur ai është i disponueshëm. Letrat janë më të mëdha, me emrin e autorit sipër. Ndriçon vetëm letra më e lartë e suitës së hapjes. Berati, Shkodra, Korça, Saranda dhe Tirana kanë sfond dhe tabelë emri të veçantë, me të njëjtën sipërfaqe loje. [Tavolina](../Frontend/src/table.tsx) · [Tabela e qytetit](../Frontend/src/city-plaque.tsx) · [Katalogu](../Frontend/src/online-table-catalog.ts)
- **Git dhe iPhone.** Përdoruesi bëri push të commit-it `66b2ae3` në `main`. Pas tij u instaluan në iPhone rregullimi i hyrjes si mysafir dhe faqosja kompakte. Dizajni i fundit i tavolinës dhe ambientet e qyteteve u verifikuan lokalisht. Instalimi i tyre në telefon mbetet për përditësimin e përbashkët.
- **Verifikimi.** TypeScript, lint, të 19 testet e frontend-it dhe eksportet lokale Expo për iOS e Android kaluan me ndryshimet e fundit. Testi i ri kontrollon që një letër jashtë suitës së hapjes nuk merr kryesimin edhe kur ka vlerë më të lartë. Kontrolli i fundit i backend-it në këtë seancë kaloi 39 teste Java para ndryshimeve të frontend-it. [Testet offline](../Frontend/tests/offline.test.mjs)

## Statusi i lojës

KATI V është i luajtshëm lokalisht me kalim të pajisjes nga një lojtar te tjetri, në shqip dhe anglisht. Përfshin tre lojtarë, katër lojtarë individualë dhe 2 me 2, me prerje, dorëzim privat të pajisjes, vlefshmëri të lëvizjeve, pikëzim dhe kate shtesë. Ndeshja lokale ruhet në memorien e seancës. [Udhëzuesi i klientit](../Frontend/README.md)

### Hapat e zhvillimit

| Hapi i roadmap-it | Ku jemi |
| --- | --- |
| 1. Themeli i lojës dhe backend-it | Motori Java 21, struktura Spring Boot dhe testet e rregullave janë në projekt. Lidhja e motorit me shërbimin online mbetet për më vonë. |
| 2. Përputhja offline | Motori TypeScript, provat e përbashkëta dhe loja lokale me kalim të pajisjes punojnë. Botët e luajtshëm mbeten për t’u zbatuar. |
| 3. Loja online | Janë në demonstrim katalogu i qyteteve, tarifat shembull, zgjedhja e formatit dhe tavolina. Mbeten autentikimi, WebSocket, matchmaking, dhomat private, rilidhja dhe ruajtja në server. |
| 4. Botët dhe progresi | Ka pamje demonstrimi për botët, sfidat, EXP dhe renditjen. Mbeten nivelet e vështirësisë dhe shërbimet e verifikuara për arritje, vlerësim dhe renditje. |
| 5. Veagle dhe kozmetika | Ka bilanc shembull dhe kategori dyqani. Mbeten portofoli real, inventari, shpërblimet, blerjet dhe historiku i transaksioneve. |

[Rruga e zhvillimit](roadmap.md) · [Arkitektura](architecture.md) · [Ekonomia](economy.md) · [Arritjet](achievements.md)

### Hapat deri te publikimi

| Hapi i udhëzuesit | Ku jemi |
| --- | --- |
| 1. Të përcaktohet përmbajtja e publikimit të parë | Udhëzuesi propozon lojën lokale si kandidat. Përmbajtja përfundimtare mbetet për vendim. |
| 2. Të zhvillohen rregullat dhe aplikacioni | Loja offline dhe përditësimet e ndërfaqes janë zbatuar. Hapi i ardhshëm për rregullat është kalimi i hapjes së dorës te fituesi i dorës paraardhëse. |
| 3. Të mbyllen funksionet dhe testet e publikimit | Është përdorur një instalim testues në iPhone. Mbeten ndeshje të plota në pajisje fizike iOS dhe Android, kontrollet e dorëzimit privat, gjuhëve, madhësisë së tekstit dhe aksesueshmërisë. Tavolina e fundit pret testim fizik. |
| 4. Nënshkrimi dhe ndërtimi për dyqanet | Ka build lokal të nënshkruar për testim në iPhone dhe eksporte Expo për të dy platformat. Mbeten build-et për shpërndarje në App Store dhe Google Play. |
| 5. Të përgatiten faqet e dyqaneve | Mbeten përshkrimet, pamjet përfundimtare, klasifikimi dhe deklaratat e privatësisë. |
| 6. Të publikohet në App Store | Mbeten TestFlight, dorëzimi për shqyrtim dhe publikimi. |
| 7. Të publikohet në Google Play | Mbeten build-i për shpërndarje, testimi në Play Console, dorëzimi dhe publikimi. |
| 8. Të operohet loja pas publikimit | Mbeten monitorimi i gabimeve dhe rishikimeve, përditësimet dhe mirëmbajtja. |

[Udhëzuesi nga zhvillimi te publikimi](development-to-release.md)

## Ndryshimet për herën tjetër

1. **Fituesi hap dorën e radhës.** Pas përfundimit të dorës, lojtari që e mori luan i pari në dorën pasuese. Ky është ndryshim nga rregulli aktual, ku hapësi kalon një vend në drejtim orar pavarësisht fituesit. Së pari përditëso [rregullat](game-design.md), pastaj motorët Java dhe TypeScript, provat e përbashkëta dhe pamjet demonstrative. Hapja e dorës së parë pas prerjes trajtohet sipas rregullit ekzistues.
2. **Korniza për çdo nivel.** Krijo një kornizë të fitueshme për secilin nivel dhe lidhe me pamjen e avatarit dhe emblemën e nivelit.
3. **Dizajne letrash.** Krijo disa stile letrash që lojtarët mund t’i blejnë me Veagle ose me para reale.
4. **Dizajne tavolinash.** Krijo disa stile tavolinash që lojtarët mund t’i blejnë me Veagle ose me para reale.
5. **Veagle Pass.** Përgatit konceptin e abonimit mujor me dhurata që hapen duke plotësuar sfidat mujore.
6. **Pamja sipas lojtarit që ka radhën.** Korniza e lojtarit aktiv ndriçon dhe avatari i tij zmadhohet pak. Sipërfaqja e tavolinës merr dizajnin që ka zgjedhur ai lojtar. Kur dy ose më shumë lojtarë pasues kanë të njëjtin dizajn, tavolina vazhdon të shfaqë të njëjtën pamje. Kalimi duhet të jetë i menjëhershëm, me sipërfaqen vazhdimisht të dukshme dhe pa dridhje ose artefakte. Të sqarohet nëse kalimi duhet të ketë një animacion të lehtë. Çdo letër e hedhur ruan dizajnin e zgjedhur nga lojtari që e hodhi, kështu që në të njëjtën dorë mund të shfaqen katër stile letrash.
7. **Foto profili.** Lojtari mund të zgjedhë një avatar ose të vendosë foton e vet.
8. **Largimi dhe rikthimi gjatë ndeshjes.** Një bot zë përkohësisht vendin e çdo lojtari që largohet. Lojtari ka një afat për t’u rikthyer dhe e vazhdon ndeshjen nga gjendja ku e kanë çuar boti dhe lojtarët e tjerë. Kur afati mbaron, shfaqet mesazhi që sesioni ka përfunduar dhe ndeshja regjistrohet si humbje për atë lojtar. Kohëzgjatja e afatit mbetet për vendim.
9. **Turne sezonal.** Blloko hyrjen te Turnetë nga menuja kryesore dhe shto një ikonë informacioni **i** që hap shpjegimin. Turneu organizohet një herë në dy muaj dhe zgjat një javë. Mund të marrin pjesë vetëm lojtarët në Top 100, deri në 64 persona në 32 ekipe me nga dy. Formati kalon nga 32 te 16 ekipe, pastaj te 8, gjysmëfinalet dhe finalja mes dy ekipeve. Vendi i parë dhe i dytë marrin çmim. Koncepti parashikon tarifë hyrjeje dhe çmime në para reale, me një çmim të konsiderueshëm për ekipin fitues. Tarifa, shumat dhe mënyra e administrimit të parave e pagesave për fituesit vendosen më vonë.
