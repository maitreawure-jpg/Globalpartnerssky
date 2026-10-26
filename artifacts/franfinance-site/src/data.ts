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
    slug: 'credit-personnel', label: 'Prêt Projet', group: 'pret', Icon: UserRound,
    image: 'projet-personnel.jpg', imageAlt: 'Une personne prépare sereinement son budget à la maison',
    kicker: 'Prêt personnel', title: 'Un prêt personnel, pour un projet que vous n’avez pas à justifier.',
    intro: 'Le prêt personnel est un crédit à la consommation à montant, durée et mensualités fixes. Son usage est libre : le prêteur ne demande en principe pas de facture. Voici les repères pour le comprendre avant de comparer les offres.',
    uses: ['Financer un projet sans lien avec un achat précis', 'Regrouper une dépense importante en mensualités connues', 'Garder une visibilité totale sur la date de fin de remboursement'],
    questions: [
      { q: 'Qu’est-ce qui le distingue d’un prêt affecté ?', a: 'Le prêt affecté est lié à un achat précis : si la vente est annulée, le crédit l’est aussi. Le prêt personnel n’offre pas cette protection, en contrepartie d’une liberté d’usage.' },
      { q: 'Quel indicateur comparer ?', a: 'Le TAEG, qui inclut intérêts, frais de dossier et frais obligatoires. C’est le seul taux qui permet de comparer deux offres entre elles.' },
    ],
    tip: 'Avant de signer, calculez votre reste à vivre une fois la mensualité payée, pas seulement votre taux d’endettement.',
  },
  {
    slug: 'pret-travaux', label: 'Prêt Travaux', group: 'pret', Icon: Hammer,
    image: 'travaux-interieur.jpg', imageAlt: 'Une pièce lumineuse en cours de rénovation',
    kicker: 'Rénovation', title: 'Rénover son logement, en finançant chaque chantier avec méthode.',
    intro: 'Un financement de travaux peut prendre la forme d’un prêt personnel ou d’un crédit affecté à des travaux identifiés sur devis. Cuisine, salle de bains, toiture, extension : le budget se prépare autant que le chantier lui-même.',
    uses: ['Rénovation intérieure ou extérieure', 'Remise aux normes électriques ou de plomberie', 'Agrandissement, véranda, aménagement de combles'],
    questions: [
      { q: 'Faut-il un devis ?', a: 'Pour un prêt affecté, oui : le prêteur demande en général un devis ou une facture. Le crédit est alors lié à la bonne exécution du contrat avec l’artisan.' },
      { q: 'Et si les travaux dépassent le budget ?', a: 'Prévoyez une marge d’imprévus de l’ordre de 10 à 15 % dans votre plan de financement plutôt que de souscrire un second crédit en urgence.' },
    ],
    tip: 'Demandez plusieurs devis détaillés : ils servent à la fois à négocier et à dimensionner précisément le montant emprunté.',
  },
  {
    slug: 'pret-eco', label: 'Prêt Éco', group: 'pret', Icon: Leaf,
    image: 'transition-energetique.jpg', imageAlt: 'Maison équipée de panneaux solaires sous un ciel clair',
    kicker: 'Rénovation énergétique', title: 'Moins consommer demain, en finançant intelligemment aujourd’hui.',
    intro: 'Isolation, pompe à chaleur, menuiseries, panneaux solaires : les travaux de rénovation énergétique peuvent être financés par un prêt dédié, parfois combiné à des aides publiques. L’ordre des démarches compte.',
    uses: ['Isolation des combles, murs ou planchers', 'Remplacement d’un système de chauffage', 'Installation d’équipements de production d’énergie'],
    questions: [
      { q: 'Peut-on cumuler avec des aides ?', a: 'Selon votre situation et les travaux, des dispositifs publics peuvent exister. Renseignez-vous sur france-renov.gouv.fr avant de signer les devis.' },
      { q: 'Faut-il un artisan qualifié ?', a: 'Pour la plupart des aides, l’intervention d’un professionnel RGE est requise. Vérifiez la qualification avant l’engagement.' },
    ],
    tip: 'Comparez la mensualité aux économies d’énergie attendues, mais ne comptez pas sur ces économies pour équilibrer votre budget.',
  },
  {
    slug: 'credit-auto', label: 'Crédit Auto', group: 'pret', Icon: CarFront,
    image: 'credit-auto.jpg', imageAlt: 'Une voiture moderne sur une route de campagne',
    kicker: 'Mobilité', title: 'Choisir sa voiture d’abord, son financement ensuite — et les comparer tous les deux.',
    intro: 'Crédit auto affecté, prêt personnel, location avec option d’achat : plusieurs formules financent un véhicule neuf ou d’occasion. Elles n’engagent pas de la même façon et ne se comparent pas sur la seule mensualité.',
    uses: ['Achat d’un véhicule neuf ou d’occasion', 'Remplacement d’une voiture devenue trop coûteuse', 'Second véhicule pour le foyer'],
    questions: [
      { q: 'Crédit ou location ?', a: 'Avec un crédit, vous êtes propriétaire. En LOA, vous louez avec une option d’achat finale : le coût total, option comprise, est souvent supérieur.' },
      { q: 'Quelle durée choisir ?', a: 'Une durée longue réduit la mensualité mais augmente le coût total. Évitez qu’elle dépasse la durée pendant laquelle vous comptez garder le véhicule.' },
    ],
    tip: 'Intégrez assurance, entretien et carburant à votre budget mensuel : la mensualité n’est qu’une partie du coût réel.',
  },
  {
    slug: 'pret-voiture-electrique', label: 'Crédit Voiture électrique / hybride', group: 'pret', Icon: PlugZap,
    image: 'credit-auto.jpg', imageAlt: 'Une voiture électrique au milieu de la campagne',
    kicker: 'Mobilité électrique', title: 'Passer à l’électrique, avec un plan de financement qui tient la route.',
    intro: 'Le prix d’achat d’un véhicule électrique ou hybride rechargeable est souvent plus élevé, mais son coût d’usage peut être plus bas. Le financement doit tenir compte des deux, ainsi que de la borne de recharge.',
    uses: ['Véhicule 100 % électrique ou hybride rechargeable', 'Installation d’une borne de recharge à domicile', 'Remplacement d’un véhicule thermique ancien'],
    questions: [
      { q: 'Les aides réduisent-elles le montant à emprunter ?', a: 'Selon les dispositifs en vigueur au moment de l’achat, certaines aides peuvent être déduites du prix. Vérifiez les conditions officielles avant de fixer votre montant.' },
      { q: 'Et la borne ?', a: 'Elle peut être incluse dans le projet. Demandez un devis séparé pour connaître précisément son coût.' },
    ],
    tip: 'Simulez votre coût de recharge réel selon votre contrat d’électricité avant d’estimer les économies.',
  },
  {
    slug: 'credit-moto', label: 'Crédit Moto', group: 'pret', Icon: Bike,
    image: 'credit-moto.jpg', imageAlt: 'Une moto avec un casque sur une route de campagne',
    kicker: 'Deux-roues', title: 'Une moto ou un scooter, financé à la bonne mesure.',
    intro: 'Moto, scooter, deux-roues électrique : le financement suit les mêmes règles que pour une voiture, avec une attention particulière à l’équipement et à l’assurance, souvent sous-estimés.',
    uses: ['Moto neuve ou d’occasion', 'Scooter pour les trajets quotidiens', 'Équipement de sécurité et accessoires'],
    questions: [
      { q: 'L’équipement peut-il être financé ?', a: 'Avec un prêt personnel, oui, puisque l’usage est libre. Avec un crédit affecté, cela dépend de ce qui figure sur le bon de commande.' },
      { q: 'Quelle durée raisonnable ?', a: 'Pour un deux-roues, une durée courte limite le coût total et le risque de rembourser un véhicule déjà revendu.' },
    ],
    tip: 'Demandez votre devis d’assurance avant l’achat : il varie fortement selon la cylindrée et votre profil.',
  },
  {
    slug: 'credit-renouvelable-sans-carte-direct', label: 'Crédit renouvelable', group: 'renouvelable', Icon: WalletCards,
    image: 'projet-personnel.jpg', imageAlt: 'Une personne consulte ses comptes',
    kicker: 'Réserve d’argent', title: 'Le crédit renouvelable : une réserve à utiliser avec méthode.',
    intro: 'Le crédit renouvelable met à disposition une somme qui se reconstitue au fil des remboursements. Souple, il est aussi généralement plus coûteux qu’un prêt amortissable. Il se comprend avant de s’utiliser.',
    uses: ['Faire face à des dépenses ponctuelles et ponctuellement remboursées', 'Disposer d’une réserve sans projet défini', 'Éviter un découvert bancaire récurrent, sur courte période'],
    questions: [
      { q: 'Pourquoi est-il souvent plus cher ?', a: 'Ses taux sont en général plus élevés que ceux d’un prêt personnel. Pour une dépense importante et identifiée, un prêt amortissable est souvent plus adapté.' },
      { q: 'Peut-on le résilier ?', a: 'Oui, à tout moment. La loi impose aussi au prêteur de vous informer chaque année des conditions de reconduction.' },
    ],
    tip: 'Fixez-vous une date de remboursement intégral, même si le contrat ne l’impose pas.',
  },
  {
    slug: 'besoin-dargent-immediat', label: 'Besoin d’argent immédiat', group: 'renouvelable', Icon: Handshake,
    image: 'projet-personnel.jpg', imageAlt: 'Une personne fait le point sur ses dépenses',
    kicker: 'Imprévu', title: 'Un imprévu ? Prendre dix minutes avant de prendre un crédit.',
    intro: 'Une réparation urgente, une facture inattendue : la pression du moment pousse à emprunter vite. Quelques vérifications simples permettent d’éviter qu’un imprévu ne devienne une difficulté durable.',
    uses: ['Réparation urgente du logement ou du véhicule', 'Dépense de santé non remboursée', 'Facture exceptionnelle à étaler'],
    questions: [
      { q: 'Existe-t-il des alternatives ?', a: 'Échelonnement auprès du créancier, épargne disponible, aides de votre caisse ou de votre employeur : comparez avant d’emprunter.' },
      { q: 'Et le délai de rétractation ?', a: 'Pour un crédit à la consommation, vous disposez de 14 jours calendaires pour vous rétracter après la signature.' },
    ],
    tip: 'Si les imprévus deviennent fréquents, le sujet n’est plus le crédit mais le budget : des structures gratuites comme les Points conseil budget peuvent aider.',
  },
  {
    slug: 'credit-evenement-de-la-vie', label: 'Crédit Événement de la vie', group: 'renouvelable', Icon: UsersRound,
    image: 'projet-personnel.jpg', imageAlt: 'Moment de vie partagé à la maison',
    kicker: 'Moments de vie', title: 'Mariage, naissance, déménagement : les grands moments ont aussi un budget.',
    intro: 'Les étapes de vie s’accompagnent souvent de dépenses concentrées dans le temps. Les anticiper et les étaler peut aider, à condition de ne pas engager votre budget au-delà de l’événement.',
    uses: ['Mariage ou PACS', 'Arrivée d’un enfant et équipement', 'Déménagement, installation, études'],
    questions: [
      { q: 'Comment fixer le montant ?', a: 'Listez les postes de dépense, retirez ce que votre épargne couvre, et n’empruntez que la différence.' },
      { q: 'Quelle durée privilégier ?', a: 'Idéalement, une durée courte : rembourser un événement passé pendant des années pèse sur les projets suivants.' },
    ],
    tip: 'Un budget événement établi à deux, poste par poste, est le meilleur outil contre le surendettement.',
  },
  {
    slug: 'credit-amenagement', label: 'Crédit Aménagement d’intérieur', group: 'renouvelable', Icon: Sofa,
    image: 'travaux-interieur.jpg', imageAlt: 'Salon chaleureux récemment aménagé',
    kicker: 'Intérieur', title: 'Un intérieur à votre image, sans déséquilibrer votre budget.',
    intro: 'Mobilier, literie, cuisine équipée, décoration : l’aménagement se fait souvent par étapes. Le financement peut suivre le même rythme, plutôt que de tout emprunter d’un coup.',
    uses: ['Mobilier et literie', 'Cuisine équipée ou dressing sur mesure', 'Aménagement après un emménagement'],
    questions: [
      { q: 'Paiement en plusieurs fois ou crédit ?', a: 'Les paiements fractionnés en magasin sont aussi des crédits, parfois avec des frais. Lisez les conditions comme pour n’importe quel prêt.' },
      { q: 'Le crédit en magasin est-il affecté ?', a: 'Souvent oui : il est lié à la vente. En cas de non-livraison, le contrat de crédit peut être résolu.' },
    ],
    tip: 'Priorisez : ce qui sert tous les jours d’abord, le décoratif ensuite.',
  },
  {
    slug: 'credit-electromenager-hi-tech', label: 'Crédit électroménager – Hi-Tech', group: 'renouvelable', Icon: WashingMachine,
    image: 'equipement-tech.jpg', imageAlt: 'Équipements électroniques et électroménagers modernes',
    kicker: 'Équipement', title: 'Remplacer un appareil, sans payer deux fois sa valeur.',
    intro: 'Lave-linge en panne, ordinateur pour le travail, téléviseur : l’équipement de la maison se renouvelle régulièrement. Pour des montants modestes, le coût d’un crédit peut vite représenter une part importante du prix.',
    uses: ['Gros électroménager à remplacer', 'Ordinateur ou matériel de télétravail', 'Équipement audio-vidéo'],
    questions: [
      { q: 'Faut-il financer un petit montant ?', a: 'Comparez le coût total du crédit au prix de l’appareil. Pour de faibles montants, l’épargne ou un modèle reconditionné sont souvent plus avantageux.' },
      { q: 'Et les extensions de garantie ?', a: 'Elles sont optionnelles et s’ajoutent au montant financé. Vérifiez d’abord la garantie légale de conformité de deux ans.' },
    ],
    tip: 'Regardez l’indice de réparabilité : un appareil durable réduit la fréquence des achats à financer.',
  },
];

export const getCredit = (slug: string) => credits.find((c) => c.slug === slug);
export const creditHref = (slug: string) => `/solutions-credits/${slug}/`;
export const groups = [
  { id: 'pret' as const, title: 'Prêts personnels' },
  { id: 'renouvelable' as const, title: 'Crédits renouvelables' },
];
