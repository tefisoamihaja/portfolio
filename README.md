# The React Crafter — portfolio-jeu de Tefy

React 18 · Vite · TypeScript · Tailwind CSS v4 · Framer Motion

## Démarrer

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # vérifie les types puis génère dist/
    npm run lint       # vérifie le code avec ESLint
    npm run format     # met le code en forme avec Prettier

## Le jeu

- **Écran « Appuie pour commencer »** : précharge les images.
- **Écran titre** : décor en parallaxe (souris + défilement), lucioles, menu au cadre dessiné (↑ ↓ + Entrée).
- **Chapitre I – Fiche du personnage** : profil et statistiques.
- **Chapitre II – Journal de quêtes** : projets filtrables, cartes inclinables, liens démo / code.
- **Chapitre III – Inventaire** : compétences à inspecter.
- **Chapitre IV – Carte du monde** : parcours interactif.
- **Chapitre V – Avis de recrutement** : disponibilité, contrat, zone, stack et boutons pour m'engager (données : `quickFacts` et `profile`).
- **Chapitre VI – La taverne** : dialogue façon RPG + contact.
- **HUD** : barre d’XP (progression), son 8-bit (désactivé par défaut), 4 succès à débloquer, code Konami (mode automne).

## Personnaliser

- Contenu : `src/data/content.ts` (profil, projets, attributs, inventaire, parcours et positions sur la carte, répliques de la taverne).
- Succès : `src/data/achievements.ts` (`ACHIEVEMENTS`).
- Types : `src/types/index.ts`.
- Images : `public/ui/` (fond du hero, logo, décors ; les grands visuels sont en WebP) et `public/projects/` (captures).
- `_archive/` : anciens visuels inutilisés et PNG d’origine des visuels convertis en WebP, gardés hors de `public/` pour ne pas être copiés dans `dist/`. Ce dossier n’est pas versionné (voir `.gitignore`) et n’existe que sur ce PC.
- CV : déposer le PDF dans `public/` et renseigner `profile.cv`.
- Site en ligne : https://portfolio-seven-tan-75.vercel.app (Vercel). `og:url`, `og:image`, `twitter:image`, `canonical` et le JSON-LD de `index.html` utilisent cette adresse : les mettre à jour si elle change.
