import type { Attribute, InventoryItem, JourneyStop, Project, QuickFact } from '../types'

const GH = 'https://github.com/tefisoamihaja'

export const profile = {
  name: 'Tefy',
  fullName: 'Tefisoa Andrianaivorajoelina',
  role: 'Développeur front-end · React',
  location: 'Antananarivo, Madagascar',
  github: GH,
  email: 'mihajatefisoa@gmail.com',
  // Numéro WhatsApp au format international, chiffres seulement (ex. '261341234567'). Vide = bouton masqué.
  whatsapp: '261344815932',
  // PDF placé dans public/. Vide = bouton masqué.
  cv: './cv-tefy.pdf',
}

/** Avis de recrutement : une info par papier épinglé sur le panneau */
export const quickFacts: QuickFact[] = [
  { title: 'Statut', value: 'Disponible immédiatement', live: true, flavor: 'Prêt à partir en quête dès aujourd’hui.' },
  {
    title: 'Type de contrat',
    value: 'CDI · CDD · Freelance',
    flavor: 'Poste en équipe ou mission ponctuelle : à toi de choisir la quête.',
  },
  { title: 'Zone', value: 'Antananarivo, Madagascar', flavor: 'En télétravail ou sur place, dans ta guilde.' },
  {
    title: 'Outils',
    value: 'React · TypeScript · Next.js · Tailwind CSS',
    tags: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Framer Motion', 'Git'],
    flavor: 'L’équipement de base de l’aventurier.',
  },
]

/** Projets mis en avant, avec capture d'écran */
export const projects: Project[] = [
  {
    title: 'XAY Teahouse',
    kind: 'E-commerce',
    category: 'site',
    description:
      'Boutique en ligne de thés : catalogue, panier, comptes clients, commandes et newsletter, avec paiement sécurisé par Stripe. Design éditorial rouge et minimaliste.',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS v4', 'Supabase', 'Stripe'],
    url: 'https://red-tea-shop.vercel.app/',
    repo: `${GH}/red-tea-shop`,
    image: './projects/red-tea-shop.jpg',
  },
  {
    title: 'Agency.AI',
    kind: 'Site vitrine',
    category: 'site',
    description:
      'Site d’agence numérique animé : thème clair / sombre, animations au défilement, curseur personnalisé et formulaire de contact avec notifications.',
    tags: ['React', 'Tailwind CSS v4', 'Framer Motion'],
    url: 'https://agency-ai-ecru.vercel.app/',
    repo: `${GH}/Agency-Ai`,
    image: './projects/agency-ai.jpg',
  },
  {
    title: 'Music Player',
    kind: 'Application web',
    category: 'app',
    description:
      'Lecteur audio avec liste de lecture. L’état de lecture est partagé dans toute l’application grâce au Context API et à des hooks personnalisés.',
    tags: ['React', 'Context API', 'Custom hooks', 'Audio API'],
    url: 'https://audio-player-two-lyart.vercel.app/',
    repo: `${GH}/audio-player`,
    image: './projects/audio-player.jpg',
  },
  {
    title: 'TaskFlow',
    kind: 'Application web',
    category: 'app',
    description:
      'Gestionnaire de tâches complet (ajout, statut, suppression) avec compteurs en temps réel, accords automatiques et sauvegarde dans le navigateur.',
    tags: ['React', 'CSS Modules', 'localStorage'],
    url: 'https://taskflow-5jvm.vercel.app/',
    repo: `${GH}/Taskflow`,
    image: './projects/taskflow.jpg',
  },
  {
    title: 'To-Do List',
    kind: 'Application web',
    category: 'app',
    description:
      'Liste de tâches légère et responsive : ajout, validation et suppression, avec persistance des données après rechargement.',
    tags: ['React', 'Tailwind CSS', 'Vite'],
    url: 'https://todo-app-two-zeta-10.vercel.app/',
    repo: `${GH}/Todo-app`,
    image: './projects/todo-app.jpg',
  },
]

/** Autres projets, en HTML / CSS / JavaScript */
export const otherProjects: Project[] = [
  {
    title: 'Sunnyside Agency',
    kind: 'Landing page',
    category: 'site',
    description: 'Landing page d’agence intégrée fidèlement à partir d’une maquette (challenge Frontend Mentor).',
    tags: ['HTML', 'CSS'],
    url: 'https://tefisoamihaja.github.io/sunnyside-agency-landing-page-main/',
    repo: `${GH}/sunnyside-agency-landing-page-main`,
    image: './projects/sunnyside.jpg',
  },
  {
    title: 'Radison',
    kind: 'Landing page',
    category: 'site',
    description:
      'Landing page d’une agence d’automatisation par l’IA, en thème sombre et mobile-first : media queries, Grid / Flexbox et menu hamburger animé.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    url: 'https://tefisoamihaja.github.io/Radison-modern-responsive-portfolio/',
    repo: `${GH}/Radison-modern-responsive-portfolio`,
    image: './projects/portfolio-responsive.jpg',
  },
  {
    title: 'Juste Prix',
    kind: 'Mini-jeu',
    category: 'mini',
    description: 'Réplique du jeu télévisé : trouver le prix exact en proposant des valeurs.',
    tags: ['JavaScript', 'DOM'],
    url: 'https://tefisoamihaja.github.io/juste-prix/',
    repo: `${GH}/juste-prix`,
  },
  {
    title: 'Générateur de citations',
    kind: 'Mini-application',
    category: 'mini',
    description: 'Génère des citations aléatoires en JavaScript.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    url: 'https://tefisoamihaja.github.io/G-n-rateur-de-citations/',
    repo: `${GH}/G-n-rateur-de-citations`,
  },
  {
    title: 'Thème clair / sombre',
    kind: 'Composant',
    category: 'mini',
    description: 'Bascule entre thème clair et thème sombre en JavaScript.',
    tags: ['JavaScript', 'CSS'],
    url: 'https://tefisoamihaja.github.io/changement-de-th-me/',
    repo: `${GH}/changement-de-th-me`,
  },
  {
    title: 'Social links profile',
    kind: 'Intégration',
    category: 'mini',
    description: 'Carte de profil avec liens, intégrée en responsive.',
    tags: ['HTML', 'CSS'],
    url: 'https://tefisoamihaja.github.io/social-links-profile/',
    repo: `${GH}/social-links-profile`,
  },
  {
    title: 'Page recette',
    kind: 'Intégration',
    category: 'mini',
    description: 'Page de recette mise en forme en HTML sémantique et CSS.',
    tags: ['HTML', 'CSS'],
    url: 'https://tefisoamihaja.github.io/Recipe-page-Portfolio-showcase/',
    repo: `${GH}/Recipe-page-Portfolio-showcase`,
  },
]

const languages = ['Français : courant', 'Anglais : intermédiaire']

export const attributes: Attribute[] = [
  ['Classe', 'Développeur front-end'],
  ['Spécialité', 'React · interfaces responsives'],
  ['Origine', profile.location],
  ['Langues', languages.join(' · ')],
]

export const inventory: InventoryItem[] = [
  {
    name: 'HTML5',
    icon: './icons/html.png',
    type: 'Langage',
    desc: 'Structure sémantique des pages : titres, repères de navigation, formulaires.',
    seenIn: 'Tous les projets',
  },
  {
    name: 'CSS3',
    icon: './icons/css.png',
    type: 'Langage',
    desc: 'Grid, Flexbox, media queries et transitions pour des mises en page responsives.',
    seenIn: 'Radison, Sunnyside',
  },
  {
    name: 'JavaScript',
    icon: './icons/javascript.png',
    type: 'Langage',
    desc: 'ES6+, manipulation du DOM, événements et logique d’interface.',
    seenIn: 'Juste Prix, Générateur de citations',
  },
  {
    name: 'TypeScript',
    icon: './icons/typescript.png',
    type: 'Langage',
    desc: 'Bases du typage pour un code plus sûr. Ce portfolio est écrit en TypeScript.',
    seenIn: 'XAY Teahouse, ce portfolio',
  },
  {
    name: 'React',
    icon: './icons/react.png',
    type: 'Bibliothèque',
    desc: 'Composants, hooks, hooks personnalisés et Context API.',
    seenIn: 'Agency.AI, Music Player, TaskFlow',
  },
  {
    name: 'Tailwind CSS',
    icon: './icons/tailwind.png',
    type: 'Bibliothèque',
    desc: 'Styles utilitaires pour construire vite une interface cohérente.',
    seenIn: 'Agency.AI, To-Do List',
  },
  {
    name: 'Framer Motion',
    icon: './icons/framer-motion.png',
    type: 'Bibliothèque',
    desc: 'Animations au défilement et micro-interactions.',
    seenIn: 'Agency.AI, ce portfolio',
  },
  {
    name: 'CSS Modules',
    icon: './icons/css-modules.png',
    type: 'Bibliothèque',
    desc: 'Styles encapsulés par composant, sans conflit global.',
    seenIn: 'TaskFlow',
  },
  {
    name: 'Git & GitHub',
    icon: './icons/git.png',
    type: 'Outil',
    desc: 'Versionnage du code ; chaque projet a son dépôt public.',
    seenIn: 'Tous les projets',
  },
  {
    name: 'Vite',
    icon: './icons/vite.png',
    type: 'Outil',
    desc: 'Environnement de développement rapide pour les projets React.',
    seenIn: 'Projets React',
  },
  { name: 'Vercel', icon: './icons/vercel.png', type: 'Outil', desc: 'Mise en ligne des applications React.', seenIn: 'Projets React' },
  {
    name: 'GitHub Pages',
    icon: './icons/github-pages.png',
    type: 'Outil',
    desc: 'Hébergement des projets HTML / CSS / JavaScript.',
    seenIn: 'Quêtes secondaires',
  },
  { name: 'Responsive', icon: './icons/responsive.png', type: 'Pratique', desc: 'Approche mobile-first : du smartphone au grand écran.' },
  {
    name: 'Accessibilité',
    icon: './icons/accessibilite.png',
    type: 'Pratique',
    desc: 'Navigation au clavier, contrastes, textes alternatifs.',
  },
  { name: 'UX / UI', icon: './icons/ux-ui.png', type: 'Pratique', desc: 'Notions d’ergonomie pour des interfaces claires et agréables.' },
]

/** Étapes de la carte. `map` : position [x, y] dans un repère de 100 × 60, en zigzag comme un chemin de jeu */
export const journey: JourneyStop[] = [
  {
    year: '2015',
    title: 'Baccalauréat A2',
    place: 'Madagascar',
    kind: 'Formation',
    icon: './icons/bac.png',
    map: [10, 40],
    details: 'Point de départ de l’aventure.',
  },
  {
    year: '2017',
    title: 'Stage développement web',
    place: 'INSTAT Anosy',
    kind: 'Expérience',
    icon: './icons/stage.png',
    map: [24, 18],
    details: 'Création de sites sur mesure en HTML, CSS et JavaScript / jQuery, en lien direct avec les clients.',
  },
  {
    year: '2018',
    title: 'Licence en informatique',
    place: 'ISIME',
    kind: 'Formation',
    icon: './icons/licence.png',
    map: [37, 42],
    details: 'Bases solides en algorithmique, programmation et systèmes.',
  },
  {
    year: '2018',
    title: 'Gestion de parc informatique',
    place: 'LYNX OVATION',
    kind: 'Expérience',
    icon: './icons/parc-info.png',
    map: [51, 20],
    details: 'Installation et mise à jour des systèmes, suivi des licences, inventaire du matériel.',
  },
  {
    year: '2023',
    title: 'Master II en informatique',
    place: 'ISIME',
    kind: 'Formation',
    icon: './icons/master.png',
    map: [64, 43],
    details: 'Diplôme de niveau Bac+5.',
  },
  {
    year: '2024',
    title: 'Transcripteur audio',
    place: 'VOXENS',
    kind: 'Expérience',
    icon: './icons/transcription.png',
    map: [77, 20],
    details: 'Transcription fidèle d’enregistrements multi-intervenants : rigueur et souci du détail (2024 – 2025).',
  },
  {
    year: 'Auj.',
    title: 'Développeur front-end React',
    place: 'Antananarivo · télétravail',
    kind: 'Aujourd’hui',
    icon: './icons/react.png',
    map: [90, 40],
    details: 'Projets React en ligne et à la recherche de la prochaine quête : un poste, une mission ou un projet.',
  },
]

/** Répliques de la taverne, chacune associée à une expression de `EXPRESSIONS` (TalkingAvatar.tsx) */
export const tavernLines = [
  'Bienvenue à la taverne, voyageur ! Tu as traversé tout mon monde, ça mérite une pause.',
  'Je cherche ma prochaine quête : un poste, une mission freelance ou un projet à construire en React.',
  'Si tu as une aventure à me proposer, envoie-moi un message. Je réponds avec plaisir !',
]
