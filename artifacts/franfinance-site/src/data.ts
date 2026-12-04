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
    slug: 'credit-personnel', label: "Prestito personale", group: 'pret', Icon: UserRound,
    image: 'projet-personnel.jpg', imageAlt: "Una persona pianifica con calma il proprio budget a casa",
    kicker: "Prestito personale", title: "Un prestito personale per un progetto che non devi giustificare.",
    intro: "Il prestito personale è un credito al consumo con importo, durata e rate fissi. Puoi utilizzare la somma liberamente: di norma il finanziatore non richiede fatture. Ecco cosa sapere prima di confrontare le offerte.",
    uses: ["Finanziare un progetto non legato a un acquisto specifico", "Suddividere una spesa importante in rate mensili definite", "Conoscere con precisione la data di fine rimborso"],
    questions: [
      { q: "In cosa si distingue da un credito finalizzato?", a: "Il credito finalizzato è legato a un acquisto specifico: se la vendita viene annullata, anche il credito decade. Il prestito personale non offre questa tutela, ma consente di usare la somma liberamente." },
      { q: "Quale indicatore confrontare?", a: "Il TAEG, che include interessi, spese di istruttoria e costi obbligatori. È l'indicatore che permette di confrontare due offerte." },
    ],
    tip: "Prima di firmare, calcola quanto ti resta dopo aver pagato la rata mensile, non limitarti a considerare il tuo tasso di indebitamento.",
  },
  {
    slug: 'pret-travaux', label: "Prestito per ristrutturazione", group: 'pret', Icon: Hammer,
    image: 'travaux-interieur.jpg', imageAlt: "Una stanza luminosa in fase di ristrutturazione",
    kicker: "Ristrutturazione", title: "Ristruttura casa finanziando ogni lavoro con metodo.",
    intro: "Per finanziare una ristrutturazione si può ricorrere a un prestito personale o a un credito finalizzato a lavori definiti da un preventivo. Cucina, bagno, tetto o ampliamento: il budget va preparato con la stessa cura dei lavori.",
    uses: ["Ristrutturazioni interne o esterne", "Adeguamento degli impianti elettrici o idraulici", "Ampliamenti, verande e mansarde"],
    questions: [
      { q: "Serve un preventivo?", a: "Per un credito finalizzato, di solito sì: il finanziatore richiede un preventivo o una fattura. Il credito è quindi collegato alla corretta esecuzione del contratto con l'impresa." },
      { q: "E se i lavori superano il budget?", a: "Prevedi un margine di circa il 10–15% per gli imprevisti nel piano di finanziamento, anziché chiedere in fretta un secondo prestito." },
    ],
    tip: "Richiedi più preventivi dettagliati: ti aiuteranno a negoziare e a definire con precisione l'importo da finanziare.",
  },
  {
    slug: 'pret-eco', label: "Prestito per l'efficienza energetica", group: 'pret', Icon: Leaf,
    image: 'transition-energetique.jpg', imageAlt: "Casa con pannelli solari sotto un cielo limpido",
    kicker: "Riqualificazione energetica", title: "Riduci i consumi futuri finanziando con criterio gli interventi di oggi.",
    intro: "Isolamento, pompa di calore, infissi e pannelli solari: gli interventi per migliorare l'efficienza energetica possono essere finanziati con un prestito dedicato, talvolta combinato con incentivi pubblici. È importante pianificare le pratiche nel giusto ordine.",
    uses: ["Isolamento di tetto, pareti o pavimenti", "Sostituzione dell'impianto di riscaldamento", "Installazione di sistemi di produzione energetica"],
    questions: [
      { q: "È possibile cumularlo con gli incentivi?", a: "A seconda della tua situazione e dei lavori, potrebbero essere disponibili incentivi pubblici. Informati su france-renov.gouv.fr prima di firmare i preventivi." },
      { q: "Serve un'impresa qualificata?", a: "Per la maggior parte degli incentivi è richiesto un professionista RGE. Verifica la qualifica prima di impegnarti." },
    ],
    tip: "Confronta la rata mensile con il risparmio energetico previsto, ma non fare affidamento su quel risparmio per far quadrare il budget.",
  },
  {
    slug: 'credit-auto', label: "Prestito auto", group: 'pret', Icon: CarFront,
    image: 'credit-auto.jpg', imageAlt: "Un'auto moderna su una strada",
    kicker: "Mobilità", title: "Scegli prima l'auto, poi il finanziamento — e confrontali entrambi.",
    intro: "Credito auto finalizzato, prestito personale o leasing con opzione d'acquisto: diverse soluzioni consentono di finanziare un veicolo nuovo o usato. Hanno caratteristiche diverse e non vanno confrontate solo in base alla rata mensile.",
    uses: ["Acquisto di un veicolo nuovo o usato", "Sostituzione di un'auto diventata troppo costosa", "Secondo veicolo per la famiglia"],
    questions: [
      { q: "Credito o leasing?", a: "Con un prestito acquisti il veicolo. Con un contratto di leasing con opzione d'acquisto lo noleggi: il costo complessivo, compreso il prezzo di riscatto, è spesso più elevato." },
      { q: "Quale durata scegliere?", a: "Una durata lunga riduce la rata, ma aumenta il costo totale. Evita una durata superiore al periodo in cui prevedi di tenere il veicolo." },
    ],
    tip: "Includi nel budget mensile assicurazione, manutenzione e carburante: la rata è solo una parte del costo effettivo.",
  },
  {
    slug: 'pret-voiture-electrique', label: "Prestito per auto elettrica o ibrida", group: 'pret', Icon: PlugZap,
    image: 'credit-auto.jpg', imageAlt: "Un'auto elettrica in campagna",
    kicker: "Mobilità elettrica", title: "Passa all'elettrico con un piano di finanziamento sostenibile.",
    intro: "Il prezzo di acquisto di un'auto elettrica o ibrida plug-in è spesso più alto, ma i costi di utilizzo possono essere inferiori. Il finanziamento dovrebbe tenere conto di entrambi e anche della colonnina di ricarica.",
    uses: ["Auto completamente elettrica o ibrida plug-in", "Installazione di una colonnina di ricarica a casa", "Sostituzione di una vecchia auto a combustione"],
    questions: [
      { q: "Gli incentivi riducono l'importo da finanziare?", a: "A seconda delle disposizioni in vigore al momento dell'acquisto, alcuni incentivi possono essere sottratti dal prezzo. Verifica le condizioni ufficiali prima di stabilire l'importo." },
      { q: "E la colonnina di ricarica?", a: "Può essere inclusa nel progetto. Richiedi un preventivo separato per conoscerne il costo esatto." },
    ],
    tip: "Prima di stimare il risparmio, calcola i costi reali di ricarica in base alla tua tariffa elettrica.",
  },
  {
    slug: 'credit-moto', label: "Prestito per moto", group: 'pret', Icon: Bike,
    image: 'credit-moto.jpg', imageAlt: "Una moto e un casco su una strada di campagna",
    kicker: "Due ruote", title: "Finanzia una moto o uno scooter con la soluzione più adatta.",
    intro: "Moto, scooter e veicoli elettrici a due ruote: il finanziamento segue regole simili a quelle delle auto. Presta particolare attenzione agli accessori e all'assicurazione, spesso sottovalutati.",
    uses: ["Acquisto di una moto nuova o usata", "Scooter per gli spostamenti quotidiani", "Equipaggiamento di sicurezza e accessori"],
    questions: [
      { q: "È possibile finanziare anche l'equipaggiamento?", a: "Sì, con un prestito personale, che può essere utilizzato liberamente. Per un credito finalizzato dipende da quanto indicato nel modulo d'ordine." },
      { q: "Qual è una durata ragionevole?", a: "Per un veicolo a due ruote, una durata breve limita il costo totale e il rischio di continuare a pagare un veicolo già rivenduto." },
    ],
    tip: "Richiedi un preventivo assicurativo prima dell'acquisto: il prezzo varia notevolmente in base alla cilindrata e al tuo profilo.",
  },
  {
    slug: 'credit-renouvelable-sans-carte-direct', label: "Credito revolving", group: 'renouvelable', Icon: WalletCards,
    image: 'projet-personnel.jpg', imageAlt: "Una persona controlla i propri dati finanziari",
    kicker: "Linea di credito", title: "Credito revolving: una linea di credito da usare con attenzione.",
    intro: "Il credito revolving mette a disposizione una somma che si ricostituisce man mano che rimborsi. È flessibile, ma in genere più costoso di un prestito a rate. Informati bene prima di utilizzarlo.",
    uses: ["Copertura di spese occasionali e temporanee", "Disponibilità di una linea di credito senza un progetto specifico", "Evitare uno scoperto ricorrente nel breve periodo"],
    questions: [
      { q: "Perché spesso è più costoso?", a: "I tassi sono generalmente più elevati rispetto a quelli di un prestito personale. Per spese importanti e definite, spesso è più adatto un prestito rateale." },
      { q: "Si può disdire?", a: "Sì, in qualsiasi momento. La legge impone inoltre al finanziatore di informarti ogni anno sulle condizioni di rinnovo del credito." },
    ],
    tip: "Stabilisci una data entro cui rimborsare interamente il credito, anche se il contratto non lo prevede.",
  },
  {
    slug: 'besoin-dargent-immediat', label: "Necessità immediata di denaro", group: 'renouvelable', Icon: Handshake,
    image: 'projet-personnel.jpg', imageAlt: "Una persona valuta le proprie spese",
    kicker: "Spesa imprevista", title: "Una spesa imprevista? Rifletti prima di ricorrere al credito.",
    intro: "Una riparazione urgente o una fattura inattesa possono spingere a chiedere rapidamente un prestito. Alcuni semplici controlli possono evitare che un imprevisto si trasformi in una difficoltà duratura.",
    uses: ["Riparazione urgente della casa o del veicolo", "Spesa sanitaria non rinviabile", "Fattura straordinaria pagabile a rate"],
    questions: [
      { q: "Esistono alternative?", a: "Puoi chiedere al creditore una proroga, utilizzare i risparmi o verificare eventuali aiuti del datore di lavoro o di altri enti: confronta le opzioni prima di chiedere un prestito." },
      { q: "E il diritto di recesso?", a: "Per un credito al consumo, hai 14 giorni di calendario dalla firma per recedere dal contratto." },
    ],
    tip: "Se le spese impreviste si ripetono, il problema potrebbe riguardare il budget più che il credito: i servizi gratuiti di consulenza finanziaria possono essere d'aiuto.",
  },
  {
    slug: 'credit-evenement-de-la-vie', label: "Credito per eventi della vita", group: 'renouvelable', Icon: UsersRound,
    image: 'projet-personnel.jpg', imageAlt: "Un momento condiviso a casa",
    kicker: "Momenti della vita", title: "Matrimonio, nascita o trasloco: anche i grandi momenti richiedono un budget.",
    intro: "Alcuni momenti della vita comportano spese concentrate. Pianificarle e distribuirle nel tempo può essere utile, purché il budget non resti vincolato oltre l'evento.",
    uses: ["Matrimonio o unione civile", "Nascita di un figlio e acquisto dell'occorrente", "Trasloco, sistemazione della casa o studi"],
    questions: [
      { q: "Come si determina l'importo?", a: "Elenca le spese, sottrai la parte coperta dai tuoi risparmi e chiedi un prestito solo per la differenza." },
      { q: "Quale durata è consigliabile?", a: "Idealmente una durata breve: continuare a pagare per anni un evento passato può pesare sui progetti futuri." },
    ],
    tip: "Un budget dettagliato, preparato insieme per ogni voce di spesa, è uno strumento efficace per evitare il sovraindebitamento.",
  },
  {
    slug: 'credit-amenagement', label: "Credito per arredamento", group: 'renouvelable', Icon: Sofa,
    image: 'travaux-interieur.jpg', imageAlt: "Un soggiorno accogliente arredato di recente",
    kicker: "Arredamento", title: "La casa che desideri, senza mettere a rischio il budget.",
    intro: "Mobili, letti, cucina e arredamento: spesso la casa viene sistemata un po' alla volta. Il finanziamento può seguire lo stesso ritmo, invece di chiedere tutto l'importo in una volta.",
    uses: ["Mobili e letti", "Cucina o armadio su misura", "Arredamento dopo un trasloco"],
    questions: [
      { q: "Pagamento rateale o credito?", a: "Anche i pagamenti rateali offerti dai negozi sono forme di credito, talvolta con costi aggiuntivi. Leggi le condizioni come faresti per qualsiasi altro prestito." },
      { q: "Il credito del negozio è legato all'acquisto?", a: "Spesso sì: è collegato alla vendita. Se il prodotto non viene consegnato, il contratto di credito può essere annullato." },
    ],
    tip: "Dai la priorità agli acquisti: prima quelli essenziali, poi quelli decorativi.",
  },
  {
    slug: 'credit-electromenager-hi-tech', label: "Credito per elettrodomestici ed elettronica", group: 'renouvelable', Icon: WashingMachine,
    image: 'equipement-tech.jpg', imageAlt: "Moderni dispositivi elettronici ed elettrodomestici",
    kicker: "Elettrodomestici", title: "Sostituisci un dispositivo senza pagarne due volte il valore.",
    intro: "Una lavatrice rotta, un computer per il lavoro o un televisore: gli elettrodomestici vengono sostituiti periodicamente. Per importi ridotti, il costo del credito può rappresentare rapidamente una quota importante del prezzo.",
    uses: ["Sostituzione di elettrodomestici", "Computer o strumenti per il lavoro da remoto", "Dispositivi audio e video"],
    questions: [
      { q: "Conviene finanziare un importo ridotto?", a: "Confronta il costo totale del credito con il prezzo del dispositivo. Per importi ridotti, usare i risparmi o acquistare un prodotto ricondizionato è spesso più conveniente." },
      { q: "E le estensioni di garanzia?", a: "Sono facoltative e si aggiungono all'importo da finanziare. Verifica prima la garanzia legale di due anni." },
    ],
    tip: "Controlla l'indice di riparabilità: un dispositivo durevole riduce la frequenza degli acquisti da finanziare.",
  },
];

export const getCredit = (slug: string) => credits.find((c) => c.slug === slug);
export const creditHref = (slug: string) => `/solutions-credits/${slug}/`;
export const groups = [
  { id: 'pret' as const, title: "Prestiti personali" },
  { id: 'renouvelable' as const, title: "Crediti revolving" },
];
