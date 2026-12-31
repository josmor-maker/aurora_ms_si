# Builds sl/index.html as a Slovenian mirror of index.html (Murska Sobota).
import pathlib, re, json, sys
root = pathlib.Path(sys.argv[1])
s = (root / 'index.html').read_text()

FORM = 'https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=tpejibd5PkuU8kAQ2uIXLrJv-EePheRJta7aDIBSXTNUNFk4SklIWFJaVUM5U1UxWERXSUZWVTU1Ry4u'
COST = 'Polna članarina stane 90 € + DDV na mesec. Nekdanji člani, ki so se odselili, lahko ostanejo podporni člani za 25 € + DDV na mesec. Obe vključujeta dostop 24/7, kavo in kuhinjico.'
SUPPORT = 'Nekdo, ki je bil polni član, se je odselil in še vedno želi podpirati prostor. Stane 25 € + DDV na mesec, pri nas pa lahko delaš 24/7, kadar si spet v mestu.'
WHO = 'Aurora Coworking Murska Sobota je samovzdržna pobuda, ki gradi skupnost, in ne nepremičninski posel. Osredotočamo se na člane, ne na kvadratne metre. Prostor upravlja Skrivnostni Otok d.o.o. so. p. Je del mreže Aurora Coworking, ki deluje tudi v Ljubljani.'
DESC = 'Co-working prostor, ki ga vodijo ljudje, ki v njem delajo. Visoke mize ob oknih, kuhinjica, pravi kavni aparat in dva hladilnika. Za člane odprto 24/7.'

# --- the head and the search data -------------------------------------------------------------
head_pairs = [
    ('<html lang="en" class="no-js">', '<html lang="sl" class="no-js">'),
    ('<title>Coworking Murska Sobota · Aurora Coworking, Slovenska ulica 15</title>', '<title>Coworking Murska Sobota · Aurora Coworking, Slovenska ulica 15</title>'),
    ('<meta name="description" content="A coworking space run by the people who work in it. Tall tables by the windows, a kitchenette, a proper coffee machine and two fridges. Open 24/7 for members.">', f'<meta name="description" content="{DESC}">'),
    ('<meta property="og:description" content="A coworking space run by the people who work in it. Tall tables by the windows, a kitchenette, a proper coffee machine and two fridges. Open 24/7 for members.">', f'<meta property="og:description" content="{DESC}">'),
    ('<link rel="canonical" href="https://ms.auroracoworking.com/">', '<link rel="canonical" href="https://ms.auroracoworking.com/sl/">'),
    ('<meta property="og:url" content="https://ms.auroracoworking.com/">', '<meta property="og:url" content="https://ms.auroracoworking.com/sl/">\n<meta property="og:locale" content="sl_SI">'),
    ('<link rel="alternate" type="text/markdown" href="/index.md" title="This page as Markdown">', '<link rel="alternate" type="text/markdown" href="/sl/index.md" title="Ta stran v Markdownu">'),
    ('"url": "https://ms.auroracoworking.com/",', '"url": "https://ms.auroracoworking.com/sl/",'),
    ('"priceRange": "25€–90€ per month + VAT",', '"priceRange": "25 €–90 € na mesec + DDV",'),
    ('"name": "24/7 access for members"', '"name": "Dostop 24/7 za člane"'),
    ('"name": "Free coffee"', '"name": "Brezplačna kava"'),
    ('"name": "Kitchenette with two fridges"', '"name": "Kuhinjica z dvema hladilnikoma"'),
    ('"name": "Tall tables by the windows"', '"name": "Visoke mize ob oknih"'),
    ('"name": "Full Member", "price": "90", "priceCurrency": "EUR", "description": "Any free spot, 24/7 access, coffee, kitchenette, social space and member events. Price per month, VAT not included."',
     '"name": "Polni član", "price": "90", "priceCurrency": "EUR", "description": "Katerokoli prosto mesto, dostop 24/7, kava, kuhinjica, družabni prostor in dogodki članov. Cena na mesec, brez DDV."'),
    ('"name": "Support Member", "price": "25", "priceCurrency": "EUR", "description": "For former Full Members: use the space when visiting, 24/7 access. Price per month, VAT not included."',
     '"name": "Podporni član", "price": "25", "priceCurrency": "EUR", "description": "Za nekdanje polne člane: prostor uporabljaš, ko prideš na obisk, dostop 24/7. Cena na mesec, brez DDV."'),
]
faq_ld = [
    ('Lahko prostor najprej vidim?', 'Da. Rezerviraj prvi obisk z obrazcem na tej strani. Član ti pokaže prostor, kava pa je na nas.'),
    ('Koliko stane coworking v Murski Soboti?', COST),
    ('Kje je Aurora Coworking Murska Sobota?', 'Slovenska ulica 15, 9000 Murska Sobota, nasproti Mestne občine in ob evangeličanski cerkvi.'),
    ('Je prostor odprt tudi ponoči in ob vikendih?', 'Da. Člani imajo dostop 24 ur na dan, 7 dni v tednu.'),
    ('Kaj je podporni član?', SUPPORT),
    ('Kdo vodi Auroro?', WHO),
]

# --- the page --------------------------------------------------------------------------------
body_pairs = [
    ('DRAFT — Murska Sobota site in progress.', 'OSNUTEK — stran za Mursko Soboto je v pripravi.'),
    ('<li><a href="#space">The space</a></li>', '<li><a href="#space">Prostor</a></li>'),
    ('<li><a href="#prices">Prices</a></li>', '<li><a href="#prices">Cene</a></li>'),
    ('<li><a href="#members">Members</a></li>', '<li><a href="#members">Člani</a></li>'),
    ('<li><a href="#location">Location</a></li>', '<li><a href="#location">Lokacija</a></li>'),
    ('<a class="lang" href="/sl/" hreflang="sl" lang="sl" title="Slovenščina">SL</a>', '<a class="lang" href="/" hreflang="en" lang="en" title="English">EN</a>'),
    ('<a class="btn" href="#visit">Book a visit</a>', '<a class="btn" href="#visit">Prvi obisk</a>'),
    # hero
    ('<p class="eyebrow">Coworking in Murska Sobota</p>', '<p class="eyebrow">Coworking v Murski Soboti</p>'),
    ('<h1>Your home office <em>away from home</em> <span class="nw">in Murska Sobota.</span></h1>', '<h1>Tvoja pisarna <em class="nw">kot doma</em> <span class="nw">v Murski Soboti.</span></h1>'),
    ('<p class="lead">A coworking space run by the people who work in it. Tall tables by the windows, a kitchenette, a proper coffee machine and two fridges. Open 24/7 for members.</p>', f'<p class="lead">{DESC}</p>'),
    ("Book a first visit ☕ coffee's on us", 'Rezerviraj prvi obisk ☕ kava je na nas'),
    ('>See prices<', '>Poglej cene<'),
    ('from 90€<small>a month + VAT</small>', 'od 90 €<small>na mesec + DDV</small>'),
    ('Open 24/7<small>for members</small>', 'Odprto 24/7<small>za člane</small>'),
    ('<strong>7 min walk</strong><span>from the bus station, 11 from the train</span>', '<strong>7 min peš</strong><span>od avtobusne postaje, 11 od železniške</span>'),
    ('<span>access, weekends too</span>', '<span>dostop, tudi ob vikendih</span>'),
    ('<strong>Close by</strong><span>AJPES, Municipality, banks &amp; postal service</span>', '<strong>Blizu</strong><span>AJPES, Mestna občina, banke in pošta</span>'),
    ('<strong>90€ / 25€</strong><span>full member / support member, per month + VAT</span>', '<strong>90 € / 25 €</strong><span>polni / podporni član, na mesec + DDV</span>'),
    # the space
    ("<p class=\"eyebrow\">What's inside</p>", '<p class="eyebrow">Kaj je notri</p>'),
    ('<h2>Everything you need to get work done. Nothing you pay extra for.</h2>', '<h2>Vse, kar potrebuješ za delo. Nič, kar bi plačal posebej.</h2>'),
    ('<p class="lead">Every member gets the same things. No add-ons, no extras.</p>', '<p class="lead">Vsak član dobi isto. Brez doplačil, brez dodatkov.</p>'),
    ('alt="Illustration of a moka pot, mugs and a coffee grinder"', 'alt="Ilustracija džezve, skodelic in mlinčka za kavo"'),
    ('<span class="tag">Free</span><h3>Proper coffee</h3><p>A real espresso machine and grinder. Included in every membership, and in your first visit.</p>',
     '<span class="tag">Brezplačno</span><h3>Prava kava</h3><p>Pravi espresso aparat in mlinček. Vključeno v vsako članarino in v tvoj prvi obisk.</p>'),
    ('alt="Illustration of an open fridge with lunch boxes"', 'alt="Ilustracija odprtega hladilnika s posodicami za kosilo"'),
    ('<span class="tag">Kitchen</span><h3>Two fridges &amp; a kitchenette</h3><p>Bring lunch from home, keep your drinks cold, warm it up in the microwave. Eat together or at your desk.</p>',
     '<span class="tag">Kuhinja</span><h3>Dva hladilnika in kuhinjica</h3><p>Prinesi kosilo od doma, pijača naj bo hladna, pogrej si ga v mikrovalovni pečici. Jejte skupaj ali vsak za svojo mizo.</p>'),
    ('alt="Illustration of a desk with a monitor by a window"', 'alt="Ilustracija mize z zaslonom ob oknu"'),
    ('<span class="tag">Tables</span><h3>Tall tables by the windows</h3><p>Lots of daylight and room to spread out. Bring your own screen if you like.</p>',
     '<span class="tag">Mize</span><h3>Visoke mize ob oknih</h3><p>Veliko dnevne svetlobe in prostora. Če želiš, prinesi svoj zaslon.</p>'),
    ('alt="Illustration of a door with a sun, a moon and a key card"', 'alt="Ilustracija vrat s soncem, luno in ključno kartico"'),
    ('<h3>Day and night</h3><p>Early bird or night owl, your access works around the clock, weekends included.</p>',
     '<h3>Podnevi in ponoči</h3><p>Zgodnja ptica ali nočna sova: tvoj dostop deluje ves čas, tudi ob vikendih.</p>'),
    ('aria-label="Also in the space"', 'aria-label="Še v prostoru"'),
    ('<li>Small social space with a big table</li><li>Space for member events</li><li>Air conditioning</li><li>Limited free parking</li><li>Access from the street</li><li>Pet friendly</li>',
     '<li>Manjši družabni prostor z veliko mizo</li><li>Prostor za dogodke članov</li><li>Klimatska naprava</li><li>Nekaj brezplačnih parkirnih mest</li><li>Vhod z ulice</li><li>Hišni ljubljenčki dobrodošli</li>'),
    # prices
    ('<p class="eyebrow">Prices</p>', '<p class="eyebrow">Cene</p>'),
    ('<h2>One membership. Everything included.</h2>', '<h2>Ena članarina. Vse vključeno.</h2>'),
    ('Pick any free spot when you come in. Every member gets the same things.', 'Ko prideš, izberi katerokoli prosto mesto. Vsak član dobi isto.'),
    ('<h3>Full Member</h3>', '<h3>Polni član</h3>'),
    ('<p>For freelancers, remote workers and anyone who works better with people around.</p>', '<p>Za frilancerje, ljudi, ki delajo na daljavo, in vse, ki jim delo gre bolje od rok, ko so med ljudmi.</p>'),
    ('<p class="price">90€ <small>/ month + VAT</small></p>', '<p class="price">90 € <small>/ mesec + DDV</small></p>'),
    ('<p class="price">25€ <small>/ month + VAT</small></p>', '<p class="price">25 € <small>/ mesec + DDV</small></p>'),
    ('<li>Any free spot, any day</li>', '<li>Katerokoli prosto mesto, katerikoli dan</li>'),
    ('<li>24/7 access</li>', '<li>Dostop 24/7</li>'),
    ('<li>Free coffee, two fridges &amp; a kitchenette</li>', '<li>Brezplačna kava, dva hladilnika in kuhinjica</li>'),
    ('<li>Social space &amp; member events</li>', '<li>Družabni prostor in dogodki članov</li>'),
    ('<li>Bring your own screen</li>', '<li>Prinesi svoj zaslon</li>'),
    ('>Try it first<', '>Najprej preizkusi<'),
    ('<span class="flag">For former members</span>', '<span class="flag">Za nekdanje člane</span>'),
    ('<h3>Support Member</h3>', '<h3>Podporni član</h3>'),
    ("<p>Moved away, but still one of us? Keep supporting the space, and work from here whenever you're back in town.</p>", '<p>Si se odselil, a si še vedno eden od nas? Še naprej podpiraj prostor in delaj pri nas, kadar si spet v mestu.</p>'),
    ('<li>Use the space when you visit</li>', '<li>Prostor uporabljaš, ko prideš na obisk</li>'),
    ('<li>24/7 access, like everyone</li>', '<li>Dostop 24/7, kot vsi</li>'),
    ('<li>Stay part of the community</li>', '<li>Ostaneš del skupnosti</li>'),
    ('<li>Keep Aurora going</li>', '<li>Pomagaš, da Aurora živi naprej</li>'),
    ('Only for people who were Full Members.', 'Samo za nekdanje polne člane.'),
    ('Prices without VAT (DDV). Ready to join without a visit? <a class="link" href="' + FORM + '">Fill in the membership form</a>.',
     'Cene so brez DDV. Bi se včlanil brez obiska? <a class="link" href="' + FORM + '">Izpolni obrazec za članstvo</a>.'),
    # members
    ("<p class=\"eyebrow\">Who's in the building</p>", '<p class="eyebrow">Kdo je v hiši</p>'),
    ('<h2>Founders, designers, developers, media experts, digital nomads, engineers and the occasional vitamin nerd.</h2>', '<h2>Ustanovitelji, oblikovalci, razvijalci, medijski strokovnjaki, digitalni nomadi, inženirji in občasni navdušenec nad vitamini.</h2>'),
    ("<p class=\"lead\">Aurora is a community first. These are the people you'll share the coffee machine with.</p>", '<p class="lead">Aurora je najprej skupnost. To so ljudje, s katerimi si boš delil kavni aparat.</p>'),
    ('<span>You next?</span>', '<span>Si naslednji ti?</span>'),
    ('Hover a face to see who it is. Want to be up here?', 'Pokaži na obraz in vidiš, kdo je. Bi bil tudi ti tukaj?'),
    ('<p class="eyebrow">Built at Aurora</p>', '<p class="eyebrow">Narejeno v Aurori</p>'),
    ('<h2>What members are working on</h2>', '<h2>Na čem delajo člani</h2>'),
    ('<p class="lead">Products and companies made at these desks. Have a look, try them, say hi in the kitchen.</p>', '<p class="lead">Izdelki in podjetja, ki nastajajo za temi mizami. Poglej jih, preizkusi jih in pozdravi v kuhinji.</p>'),
    ('<p>Turns a sentence or a photo into a dimensionally accurate 3D model, ready to print. CAD for people who never learned CAD.</p>', '<p>Iz stavka ali fotografije naredi natančen 3D model, pripravljen za tisk. CAD za ljudi, ki se CAD-a nikoli niso učili.</p>'),
    ('<p>Product images that turn browsers into buyers. Done for you.</p>', '<p>Fotografije izdelkov, ki obiskovalce spremenijo v kupce. Narejeno namesto tebe.</p>'),
    ('<p>A Slovenian music collective and cultural association: electronic music events, workshops and boutique festivals for people who want real gatherings.</p>', '<p>Slovenski glasbeni kolektiv in kulturno društvo: dogodki elektronske glasbe, delavnice in butični festivali za ljudi, ki si želijo pravih druženj.</p>'),
    ('<p>AI course design for trainers and schools: note what happened in class, get a better lesson next time.</p>', '<p>Oblikovanje tečajev z umetno inteligenco za trenerje in šole: zapiši, kaj se je zgodilo pri uri, in naslednjič dobiš boljšo.</p>'),
    ('<p>A guide to specialty coffee in Slovenia: cafés, roasters, events and barista courses.</p>', '<p>Vodnik po specialty kavi v Sloveniji: kavarne, pražarne, dogodki in baristični tečaji.</p>'),
    ('<p>AI roleplay for sales teams. Reps practice real conversations before the real ones happen and get feedback every time.</p>', '<p>Igranje vlog z umetno inteligenco za prodajne ekipe. Prodajalci vadijo prave pogovore, preden se zgodijo, in vsakič dobijo povratno informacijo.</p>'),
    ('<h3>Your project here?</h3>', '<h3>Tvoj projekt tukaj?</h3>'),
    ("<p>Members: send us a line about what you're building and a link.</p>", '<p>Člani: pošljite nam vrstico o tem, kaj ustvarjate, in povezavo.</p>'),
    ('<span class="url">Add yours</span>', '<span class="url">Dodaj svojega</span>'),
    # location
    ('<p class="eyebrow">Location</p>', '<p class="eyebrow">Lokacija</p>'),
    ('<h2>Across from the Municipality, in the centre of town.</h2>', '<h2>Nasproti Mestne občine, v središču mesta.</h2>'),
    ('<p class="lead">Slovenska ulica 15, 9000 Murska Sobota. Seven minutes on foot from the bus station, eleven from the train station.</p>', '<p class="lead">Slovenska ulica 15, 9000 Murska Sobota. Sedem minut peš od avtobusne postaje, enajst od železniške.</p>'),
    ('<span>Walk from the bus station (500 m) or the train station (800 m) to Slovenska ulica.</span>', '<span>Od avtobusne (500 m) ali železniške postaje (800 m) se sprehodi do Slovenske ulice.</span>'),
    ('<span>Find number 15, across the street from the Municipality and next to the Evangelical Church.</span>', '<span>Poišči številko 15, nasproti Mestne občine in ob evangeličanski cerkvi.</span>'),
    ('<span>The door is right on the street. Walk in, say hi, grab a coffee.</span>', '<span>Vrata so neposredno na ulici. Vstopi, pozdravi in si natoči kavo.</span>'),
    ('>Open in Google Maps<', '>Odpri v Google Zemljevidih<'),
    ('<a class="btn ghost" href="#visit">Book a visit</a>', '<a class="btn ghost" href="#visit">Rezerviraj obisk</a>'),
    ('alt="Illustration of a commuter with a coffee, a train, a bus and Ljubljana castle"', 'alt="Ilustracija popotnika s kavo, vlakom, avtobusom in ljubljanskim gradom"'),
    ('alt="The yellow Aurora Coworking sign with the rising sun, between two arched windows"', 'alt="Rumen napis Aurora Coworking z vzhajajočim soncem med dvema obokanima oknoma"'),
    ('<figcaption>Look for the sun</figcaption>', '<figcaption>Išči sonce</figcaption>'),
    ('alt="Nine Aurora members smiling together in a group photo"', 'alt="Devet nasmejanih članov Aurore na skupinski fotografiji"'),
    ('<figcaption>We love to celebrate</figcaption>', '<figcaption>Radi praznujemo</figcaption>'),
    ('alt="A member smiling behind a plate of layered local cake"', 'alt="Nasmejan član za krožnikom domače plastne sladice"'),
    ('<figcaption>We love local sweets</figcaption>', '<figcaption>Radi imamo domače sladice</figcaption>'),
    ('alt="Three members taking a selfie in the coworking space"', 'alt="Trije člani si v co-working prostoru delajo selfi"'),
    ('<figcaption>We cultivate friendship</figcaption>', '<figcaption>Negujemo prijateljstvo</figcaption>'),
    ('alt="A &quot;Gremo na malico!&quot; sticker held up on Slovenska ulica, with the Aurora sign behind"', 'alt="Nalepka &quot;Gremo na malico!&quot; na Slovenski ulici, za njo napis Aurora"'),
    ('<figcaption>We get lunch together</figcaption>', '<figcaption>Skupaj gremo na malico</figcaption>'),
    # first visit
    ('<p class="eyebrow">First visit</p>', '<p class="eyebrow">Prvi obisk</p>'),
    ('<h2>Come by. The coffee is on us.</h2>', '<h2>Pridi na obisk. Kava je na nas.</h2>'),
    ("<p class=\"lead\">Pick a day and we'll show you around. No pressure, no sales pitch.</p>", '<p class="lead">Izberi dan in pokažemo ti prostor. Brez pritiska, brez prodajanja.</p>'),
    ('<li>A tour of the space</li>', '<li>Ogled prostora</li>'),
    ('<li>Free coffee (obviously)</li>', '<li>Brezplačna kava (seveda)</li>'),
    ('<li>Meet the people who work here</li>', '<li>Spoznaš ljudi, ki delajo tukaj</li>'),
    ('alt="Illustration of two people shaking hands, one offering a coffee"', 'alt="Ilustracija dveh ljudi, ki si sežeta v roke, eden ponuja kavo"'),
    ('<h3>Book your first visit</h3>', '<h3>Rezerviraj prvi obisk</h3>'),
    ('<label for="v-name">Your name</label>', '<label for="v-name">Ime in priimek</label>'),
    ('<label for="v-phone">Phone</label>', '<label for="v-phone">Telefon</label>'),
    ('<label for="v-email">Email <span class="opt">(optional)</span></label>', '<label for="v-email">E-naslov <span class="opt">(neobvezno)</span></label>'),
    ('<legend>Which day?</legend>', '<legend>Kateri dan?</legend>'),
    ('<legend>When?</legend>', '<legend>Kdaj?</legend>'),
    ('value="Morning (9–12)" checked><span>Morning<small>9–12</small></span>', 'value="Dopoldne (9–12)" checked><span>Dopoldne<small>9–12</small></span>'),
    ('value="Afternoon (13–17)"><span>Afternoon<small>13–17</small></span>', 'value="Popoldne (13–17)"><span>Popoldne<small>13–17</small></span>'),
    ('<label for="v-what">What do you work on? <span class="opt">(optional)</span></label>', '<label for="v-what">S čim se ukvarjaš? <span class="opt">(neobvezno)</span></label>'),
    ('placeholder="e.g. freelance designer, startup, remote for a company abroad"', 'placeholder="npr. oblikovalka, startup, delo na daljavo za tuje podjetje"'),
    ('Leave this empty <input', 'Pusti prazno <input'),
    ('>Book my visit ☕<', '>Rezerviraj obisk ☕<'),
    ('We call or email you within a day to confirm. We only use your details to arrange the visit. <a class="link" href="/privacy/">Privacy notice</a>',
     'Termin potrdimo po telefonu ali e-pošti v enem dnevu. Podatke uporabimo samo za dogovor o obisku. <a class="link" href="/sl/zasebnost/">Varstvo zasebnosti</a>'),
    ('<h3>See you <span data-when></span>!</h3>', '<h3>Se vidimo <span data-when></span>!</h3>'),
    ('<p>We got your request and will confirm by phone or email. Your coffee is waiting.</p>', '<p>Prejeli smo tvojo prijavo in jo potrdimo po telefonu ali e-pošti. Kava te čaka.</p>'),
    ('>Add to calendar<', '>Dodaj v koledar<'),
    ('>Directions<', '>Navodila za pot<'),
    # FAQ
    ('<p class="eyebrow">Questions</p><h2>Good to know</h2>', '<p class="eyebrow">Vprašanja</p><h2>Dobro je vedeti</h2>'),
    ("<details><summary>Can I see the space before joining?</summary><p>Yes, and we'd like you to. <a class=\"link\" href=\"#visit\">Book a first visit</a>: a member shows you around, and the coffee is on us.</p></details>",
     '<details><summary>Lahko prostor najprej vidim?</summary><p>Da, in to si tudi želimo. <a class="link" href="#visit">Rezerviraj prvi obisk</a>: član ti pokaže prostor, kava pa je na nas.</p></details>'),
    ('<details><summary>How much does it cost?</summary><p>Full membership is 90€ + VAT a month. Former members who moved away can stay on as Support Members for 25€ + VAT a month. Both include 24/7 access, coffee and the kitchenette.</p></details>',
     f'<details><summary>Koliko stane?</summary><p>{COST}</p></details>'),
    ("<details><summary>What is a Support Member?</summary><p>Someone who was a Full Member, moved away, and still wants to keep the space going. It's 25€ + VAT a month, and you can work from here, 24/7, whenever you're back in town.</p></details>",
     f'<details><summary>Kaj je podporni član?</summary><p>{SUPPORT}</p></details>'),
    ('<details><summary>Is it really open at night and on weekends?</summary><p>Yes. Members have access 24 hours a day, 7 days a week.</p></details>',
     '<details><summary>Je res odprto tudi ponoči in ob vikendih?</summary><p>Da. Člani imajo dostop 24 ur na dan, 7 dni v tednu.</p></details>'),
    ("<details><summary>Who runs Aurora?</summary><p>Aurora Coworking Murska Sobota is a self-sustaining, community-building initiative, not a real-estate business. We focus on members, not square metres. The space is operated by Skrivnostni Otok d.o.o. so. p. It's part of the Aurora Coworking network, also in Ljubljana.</p></details>",
     f'<details><summary>Kdo vodi Auroro?</summary><p>{WHO}</p></details>'),
    # footer
    ('9000 Murska Sobota, Slovenia<br>', '9000 Murska Sobota, Slovenija<br>'),
    ('<ul class="social" aria-label="Social">', '<ul class="social" aria-label="Družbena omrežja">'),
    ('<span class="sr">Email</span>', '<span class="sr">E-pošta</span>'),
    ('<li><a href="/sl/">Coworking Murska Sobota (SL)</a></li>', '<li><a href="/">Coworking Murska Sobota (EN)</a></li>'),
    ('<h4>This page</h4>', '<h4>Na tej strani</h4>'),
    ('<li><a href="/#space">The space</a></li>', '<li><a href="#space">Prostor</a></li>'),
    ('<li><a href="/#prices">Prices</a></li>', '<li><a href="#prices">Cene</a></li>'),
    ('<li><a href="/#members">Members</a></li>', '<li><a href="#members">Člani</a></li>'),
    ('<li><a href="/#visit">Book a first visit</a></li>', '<li><a href="#visit">Rezerviraj prvi obisk</a></li>'),
    ('<h4>Aurora network</h4>', '<h4>Mreža Aurora</h4>'),
    ('aria-label="Special thanks"', 'aria-label="Posebna zahvala"'),
    ('<a href="/privacy/">Privacy notice</a>', '<a href="/sl/zasebnost/">Varstvo zasebnosti</a>'),
    ('<nav class="nav" aria-label="Main">', '<nav class="nav" aria-label="Glavni meni">'),
    # what is left after the specific lines above
    ('Book a first visit', 'Rezerviraj prvi obisk'),
]

for a, b in head_pairs + body_pairs:
    if a not in s:
        sys.exit(f'MISSING: {a[:90]}')
    s = s.replace(a, b)

# FAQ in the search data: rebuild in Slovenian
ld_faq = ',\n        '.join(
    '{ "@type": "Question", "name": %s, "acceptedAnswer": { "@type": "Answer", "text": %s } }' % (json.dumps(q, ensure_ascii=False), json.dumps(t, ensure_ascii=False))
    for q, t in faq_ld)
s, n = re.subn(r'("@type": "FAQPage",\s*"mainEntity": \[\n\s*).*?(\n\s*\]\n\s*\})', lambda m: m.group(1) + ld_faq + m.group(2), s, count=1, flags=re.S)
assert n == 1
for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
    json.loads(blk)

# nothing English may be left in visible text
left = [w for w in ['The space', 'Prices', 'Members:', 'Book a', 'Location', 'Who runs', 'month + VAT', 'Privacy notice', 'Your name', 'optional', 'Directions', 'See you'] if w in re.sub(r'<script.*?</script>', '', s, flags=re.S)]
if left:
    sys.exit(f'English left: {left}')
(root / 'sl' / 'index.html').write_text(s)
print('ok', len(s))
