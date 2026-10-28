import type { LucideIcon } from 'lucide-react';
import {
  UserRound, Hammer, Leaf, CarFront, PlugZap, Bike,
  WalletCards, Handshake, UsersRound, Sofa, WashingMachine,
} from 'lucide-react';

export const img = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export type Credit = {
  slug: string;
  label: string;
  group: 'pret' | 'renouvelable';
  Icon: LucideIcon;
  image: string;
  imageAlt: string;
  kicker: string;
  title: string;
  intro: string;
  uses: string[];
  questions: { q: string; a: string }[];
  tip: string;
};

export const credits: Credit[] = [
  {
    slug: 'credit-personnel', label: "Projektilaina", group: 'pret', Icon: UserRound,
    image: 'projet-personnel.jpg', imageAlt: "Henkilö valmistelee rauhassa budjettiaan kotona",
    kicker: "Henkilökohtainen laina", title: "Henkilökohtainen laina projektiin, jota sinun ei tarvitse perustella.",
    intro: "Henkilökohtainen laina on kulutusluotto, jossa on kiinteä summa, kesto ja kuukausierät. Käyttötarkoitus on vapaa: lainanantaja ei yleensä pyydä laskuja. Tässä on keskeisiä asioita ymmärrettäväksi ennen tarjousten vertailua.",
    uses: ["Projektin rahoittaminen ilman suoraa yhteyttä tiettyyn ostokseen", "Suuren menon ryhmitteleminen tiedossa oleviin kuukausieriin", "Täysi näkyvyys takaisinmaksun päättymispäivään"],
    questions: [
      { q: "Miten se eroaa kohdennetusta lainasta?", a: "Kohdennettu laina liittyy tiettyyn ostokseen: jos kauppa peruuntuu, myös luotto raukeaa. Henkilökohtainen laina ei tarjoa tätä suojaa, mutta vastineeksi saat vapauden käyttää varoja." },
      { q: "Mitä mittaria verrata?", a: "Todellista vuosikorkoa (todellinen vuosikorko), joka sisältää korot, käsittelykulut ja pakolliset maksut. Se on ainoa korko, jonka avulla voit vertailla kahta tarjousta keskenään." },
    ],
    tip: "Ennen kuin allekirjoitat, laske käytettävissä oleva tulosi kuukausierän maksun jälkeen, älä vain velkaantumisastettasi.",
  },
  {
    slug: 'pret-travaux', label: "Remonttilaina", group: 'pret', Icon: Hammer,
    image: 'travaux-interieur.jpg', imageAlt: "Valoisa huone remontin aikana",
    kicker: "Remontti", title: "Remontoi kotiasi ja rahoita jokainen työvaihe menetelmällisesti.",
    intro: "Remonttirahoitus voi olla henkilökohtainen laina tai tarjouksella määriteltyihin töihin kohdennettu luotto. Keittiö, kylpyhuone, katto, laajennus: budjetti on valmisteltava yhtä huolellisesti kuin itse remontti.",
    uses: ["Sisä- tai ulkoremontti", "Sähkö- tai putkistoremontti normien mukaiseksi", "Laajennus, veranta, ullakkoremontti"],
    questions: [
      { q: "Tarvitaanko tarjous?", a: "Kohdennetun lainan kohdalla kyllä: lainanantaja pyytää yleensä tarjouksen tai laskun. Luotto on silloin sidottu sopimuksen asianmukaiseen toteuttamiseen urakoitsijan kanssa." },
      { q: "Entä jos remontti ylittää budjetin?", a: "Varaa rahoitussuunnitelmaasi noin 10–15 % yllätysten varalle sen sijaan, että ottaisit kiireessä toisen lainan." },
    ],
    tip: "Pyydä useita yksityiskohtaisia tarjouksia: ne auttavat neuvottelemaan ja määrittämään lainattavan summan tarkasti.",
  },
  {
    slug: 'pret-eco', label: "Ekologinen laina", group: 'pret', Icon: Leaf,
    image: 'transition-energetique.jpg', imageAlt: "Aurinkopaneeleilla varustettu talo kirkkaan taivaan alla",
    kicker: "Energiatehokas remontti", title: "Kuluta vähemmän huomenna, rahoita älykkäästi tänään.",
    intro: "Eristys, lämpöpumppu, ikkunat, aurinkopaneelit: energiatehokkaat remontit voidaan rahoittaa erillisellä lainalla, joka on toisinaan yhdistetty julkisiin tukiin. Toimenpiteiden järjestys on tärkeä.",
    uses: ["Ullakon, seinien tai lattioiden eristys", "Lämmitysjärjestelmän vaihto", "Energiantuotantolaitteiden asennus"],
    questions: [
      { q: "Voiko yhdistää tukiin?", a: "Tilanteestasi ja remonteista riippuen voi olla olemassa julkisia tukijärjestelmiä. Ota selvää osoitteesta france-renov.gouv.fr ennen tarjousten allekirjoittamista." },
      { q: "Tarvitaanko pätevä urakoitsija?", a: "Useimpien tukien osalta vaaditaan RGE-ammattilaisen (RGE) palveluita. Tarkista pätevyys ennen sitoutumista." },
    ],
    tip: "Vertaile kuukausierää odotettuihin energiansäästöihin, mutta älä luota näihin säästöihin budjettisi tasapainottamisessa.",
  },
  {
    slug: 'credit-auto', label: "Autolaina", group: 'pret', Icon: CarFront,
    image: 'credit-auto.jpg', imageAlt: "Nykyaikainen auto maantiellä",
    kicker: "Liikkuminen", title: "Valitse auto ensin, rahoitus sen jälkeen — ja vertaile niitä molempia.",
    intro: "Kohdennettu autolaina, henkilökohtainen laina, leasing osto-optiolla: useat vaihtoehdot rahoittavat uuden tai käytetyn ajoneuvon. Ne sitouttavat eri tavoin, eikä niitä tule vertailla vain kuukausierän perusteella.",
    uses: ["Uuden tai käytetyn ajoneuvon osto", "Liian kalliiksi käyneen auton korvaaminen", "Toinen ajoneuvo kotitaloudelle"],
    questions: [
      { q: "Luotto vai leasing?", a: "Luotolla ostat ajoneuvon omaksesi. LOA-sopimuksessa vuokraat ajoneuvon osto-optiolla: kokonaiskustannukset, osto-optio mukaan lukien, ovat usein korkeammat." },
      { q: "Mikä laina-aika valita?", a: "Pitkä laina-aika pienentää kuukausierää, mutta kasvattaa kokonaiskustannuksia. Vältä laina-aikaa, joka ylittää suunnitellun omistusajan." },
    ],
    tip: "Sisällytä vakuutus, huollot ja polttoaineet kuukausibudjettiisi: kuukausierä on vain osa todellisista kustannuksista.",
  },
  {
    slug: 'pret-voiture-electrique', label: "Luotto sähkö-/hybridiautolle", group: 'pret', Icon: PlugZap,
    image: 'credit-auto.jpg', imageAlt: "Sähköauto maaseudulla",
    kicker: "Sähköinen liikkuminen", title: "Siirry sähköautoiluun rahoitussuunnitelmalla, joka toimii.",
    intro: "Sähkö- tai ladattavan hybridiauton hankintahinta on usein korkeampi, mutta käyttökustannukset voivat olla alhaisemmat. Rahoituksessa tulee ottaa huomioon molemmat sekä latausasema.",
    uses: ["Täyssähköinen tai ladattava hybridiauto", "Latausaseman asennus kotiin", "Vanhan polttomoottoriauton korvaaminen"],
    questions: [
      { q: "Pienentävätkö tuet lainattavaa summaa?", a: "Hankintahetkellä voimassa olevien säädösten mukaisesti tietyt tuet voidaan vähentää hinnasta. Tarkista viralliset ehdot ennen rahoitussumman päättämistä." },
      { q: "Entä latausasema?", a: "Se voidaan sisällyttää projektiin. Pyydä erillinen tarjous, jotta tiedät tarkan kustannuksen." },
    ],
    tip: "Simuloi todelliset latauskustannuksesi sähkösopimuksesi mukaan ennen säästöjen arvioimista.",
  },
  {
    slug: 'credit-moto', label: "Moottoripyöräluotto", group: 'pret', Icon: Bike,
    image: 'credit-moto.jpg', imageAlt: "Moottoripyörä ja kypärä maaseudun tiellä",
    kicker: "Kaksipyöräiset", title: "Moottoripyörä tai skootteri sopivalla rahoituksella.",
    intro: "Moottoripyörät, skootterit ja sähkökäyttöiset kaksipyöräiset: rahoitus noudattaa samoja sääntöjä kuin autoilla, kiinnittäen erityistä huomiota varusteisiin ja vakuutuksiin, jotka usein aliarvioidaan.",
    uses: ["Uusi tai käytetty moottoripyörä", "Skootteri päivittäiseen työmatka-ajoon", "Turvavarusteet ja lisävarusteet"],
    questions: [
      { q: "Voiko varusteet rahoittaa?", a: "Henkilökohtaisella lainalla kyllä, koska käyttötarkoitus on vapaa. Kertaluottoon sidotun rahoituksen osalta se riippuu siitä, mitä tilauslomakkeessa lukee." },
      { q: "Mikä on kohtuullinen laina-aika?", a: "Kaksipyöräisen kohdalla lyhyt laina-aika rajoittaa kokonaiskustannuksia ja riskiä maksaa takaisin ajoneuvoa, joka on jo myyty edelleen." },
    ],
    tip: "Pyydä vakuutustarjous ennen ostoa: hinta vaihtelee merkittävästi iskutilavuuden ja profiilisi mukaan.",
  },
  {
    slug: 'credit-renouvelable-sans-carte-direct', label: "Jatkuva luotto", group: 'renouvelable', Icon: WalletCards,
    image: 'projet-personnel.jpg', imageAlt: "Henkilö tarkistaa tilitietojaan",
    kicker: "Luottotili", title: "Jatkuva luotto: luottotili käytettäväksi suunnitelmallisesti.",
    intro: "Jatkuva luotto tarjoaa summan, joka palautuu käyttöön takaisinmaksujen myötä. Se on joustava, mutta yleensä kalliimpi kuin lyhennyslaina. Ymmärrä se ennen kuin käytät sitä.",
    uses: ["Kertaluonteisten ja tilapäisten menojen kattamiseen", "Luottotilin pitäminen varalla ilman määriteltyä projektia", "Toistuvan tilin ylityksen välttäminen lyhyellä aikavälillä"],
    questions: [
      { q: "Miksi se on usein kalliimpi?", a: "Sen korot ovat yleensä korkeammat kuin henkilökohtaisen lainan. Suuria ja yksilöityjä menoja varten lyhennyslaina on usein sopivampi." },
      { q: "Voiko sen irtisanoa?", a: "Kyllä, milloin tahansa. Laki velvoittaa myös luotonantajaa tiedottamaan vuosittain luoton jatkamisen ehdoista." },
    ],
    tip: "Aseta itsellesi päivämäärä luoton täysimääräiselle takaisinmaksulle, vaikka sopimus ei sitä edellyttäisikään.",
  },
  {
    slug: 'besoin-dargent-immediat', label: "Välitön rahan tarve", group: 'renouvelable', Icon: Handshake,
    image: 'projet-personnel.jpg', imageAlt: "Henkilö arvioi menojaan",
    kicker: "Yllättävä meno", title: "Yllättävä meno? Harkitse kymmenen minuuttia ennen luoton ottamista.",
    intro: "Kiireellinen remontti, odottamaton lasku: hetkellinen paine voi johtaa nopeaan lainanottoon. Muutama yksinkertainen tarkistus auttaa välttämään yllätystä muuttumasta pysyväksi vaikeudeksi.",
    uses: ["Asunnon tai ajoneuvon kiireellinen korjaus", "Korvaamaton terveydenhuollon meno", "Poikkeuksellinen lasku, jonka maksua voi porrastaa"],
    questions: [
      { q: "Onko olemassa vaihtoehtoja?", a: "Maksuajan pidentäminen velkojan kanssa, säästöjen käyttö, työnantajan tai muiden tahojen tuet: vertaile ennen kuin lainaat." },
      { q: "Entä peruutusoikeus?", a: "Kulutusluoton osalta sinulla on 14 kalenteripäivää aikaa peruuttaa sopimus allekirjoituksen jälkeen." },
    ],
    tip: "Jos yllättävät menot ovat toistuvia, kyse ei ole enää luotosta vaan budjetista: maksuttomat talousneuvonnan palvelut voivat auttaa.",
  },
  {
    slug: 'credit-evenement-de-la-vie', label: "Elämän tapahtumiin liittyvä luotto", group: 'renouvelable', Icon: UsersRound,
    image: 'projet-personnel.jpg', imageAlt: "Jaettu elämänhetki kotona",
    kicker: "Elämänvaiheet", title: "Häät, lapsen syntymä, muutto: suurilla hetkillä on myös budjetti.",
    intro: "Elämänvaiheisiin liittyy usein keskittyneitä menoja. Niiden ennakointi ja porrastaminen voi auttaa, kunhan et sido budjettiasi tapahtuman yli.",
    uses: ["Häät tai rekisteröity parisuhde", "Lapsen syntymä ja varusteet", "Muutto, asettuminen, opinnot"],
    questions: [
      { q: "Miten summa määritetään?", a: "Listaa menokohteet, vähennä säästöjesi kattama osuus ja lainaa vain erotus." },
      { q: "Mikä laina-aika on suositeltava?", a: "Ihanteellisesti lyhyt laina-aika: menneen tapahtuman maksaminen vuosien ajan kuormittaa seuraavia projekteja." },
    ],
    tip: "Yhdessä laadittu, kohdekohtainen budjetti tapahtumaa varten on paras työkalu ylivelkaantumista vastaan.",
  },
  {
    slug: 'credit-amenagement', label: "Sisustusluotto", group: 'renouvelable', Icon: Sofa,
    image: 'travaux-interieur.jpg', imageAlt: "Lämmin, vastikään sisustettu olohuone",
    kicker: "Sisustus", title: "Näköisesi koti ilman, että budjetti horjuu.",
    intro: "Huonekalut, vuodevaatteet, keittiö, sisustus: kodin sisustaminen tapahtuu usein vaiheittain. Rahoitus voi seurata samaa tahtia, sen sijaan että lainaisit kaiken kerralla.",
    uses: ["Huonekalut ja sängyt", "Keittiö tai mittatilausvaatekaappi", "Sisustaminen muuton jälkeen"],
    questions: [
      { q: "Osamaksu vai luotto?", a: "Myymälöiden osamaksut ovat myös luottoja, joskus kuluilla varustettuja. Lue ehdot kuten minkä tahansa muunkin lainan kohdalla." },
      { q: "Onko myymäläluotto sidottu hankintaan?", a: "Usein kyllä: se on liitetty myyntiin. Mikäli toimitusta ei tapahdu, luottosopimus voidaan purkaa." },
    ],
    tip: "Priorisoi: ensin välttämättömät hankinnat, sitten koristeelliset.",
  },
  {
    slug: 'credit-electromenager-hi-tech', label: "Luotto kodinkoneille ja elektroniikalle", group: 'renouvelable', Icon: WashingMachine,
    image: 'equipement-tech.jpg', imageAlt: "Modernit elektroniikka- ja kodinkonelaitteet",
    kicker: "Varusteet", title: "Laitteen korvaaminen ilman, että maksat sen arvoa kahdesti.",
    intro: "Rikkoutunut pesukone, tietokone työhön, televisio: kodin laitteita uusitaan säännöllisesti. Pienten summien kohdalla luoton kustannukset voivat nopeasti muodostaa suuren osan hinnasta.",
    uses: ["Korvattavat kodinkoneet", "Tietokone tai etätyövälineet", "Audio-video-laitteet"],
    questions: [
      { q: "Kannattaako pieni summa rahoittaa?", a: "Vertaile luoton kokonaiskustannuksia laitteen hintaan. Pienissä summissa säästöt tai kunnostettu laite ovat usein edullisempia." },
      { q: "Entä takuun laajennukset?", a: "Ne ovat valinnaisia ja lisätään rahoitettavaan summaan. Tarkista ensin kahden vuoden lakisääteinen takuu." },
    ],
    tip: "Katso korjattavuusindeksiä: kestävä laite vähentää rahoitusta tarvitsevien ostosten tiheyttä.",
  },
];

export const getCredit = (slug: string) => credits.find((c) => c.slug === slug);
export const creditHref = (slug: string) => `/solutions-credits/${slug}/`;
export const groups = [
  { id: 'pret' as const, title: "Henkilökohtaiset lainat" },
  { id: 'renouvelable' as const, title: "Jatkuvat luotot" },
];
