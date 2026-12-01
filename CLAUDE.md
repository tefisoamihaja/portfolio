# CLAUDE.md : guide du projet « The React Crafter »

Portfolio de **Tefy** (Tefisoa Andrianaivorajoelina), développeur front-end React, présenté comme un jeu d'aventure/RPG en forêt.
C'est un site d'une seule page, **en français**, sans backend, sans routeur et sans variable d'environnement.

Stack : React 18, TypeScript (strict), Vite 6, Tailwind CSS v4, Framer Motion 11.

## Démarrage

`node_modules/` et `dist/` ne sont pas dans l'archive. Il faut Node.js et npm (archive préparée avec Node 26 et npm 11).

```
npm ci
npm run dev        # http://localhost:5173
npm run build      # vérifie les types (tsc --noEmit), puis génère dist/
npm run preview    # sert dist/ en local
npm run lint       # ESLint : TypeScript, hooks React, accessibilité
npm run format     # Prettier : met en forme tous les fichiers (format:check vérifie sans modifier)
```

- Il n'y a pas de tests automatisés. Après une modification : lancer `npm run lint` et `npm run build`, puis vérifier dans le navigateur, sur mobile et sur ordinateur.
- Ouvrir `index.html` par double-clic ne fonctionne pas : il faut passer par un serveur.
- Git : branche `main`, dépôt distant `origin` sur GitHub. Ne rien pousser sans accord.
- ESLint : `eslint.config.js`. Prettier : `.prettierrc.json`. Tout le code est mis en forme : `npm run format:check` doit réussir.
- `.claude/launch.json` : utiliser la configuration `dev`. Les configurations `dev-couleur`, `dev-ambre`, `dev-vert` et `dev-hybride` visent des dossiers voisins **qui ne sont pas dans l'archive**. Les commandes `npm.cmd` / `npx.cmd` sont pour Windows ; sur macOS ou Linux, les remplacer par `npm` / `npx`.

## Organisation

```
index.html              métadonnées, préchargements, polices Google Fonts
src/
  App.tsx               ordre des sections
  index.css             palette, textures, thème Tailwind et styles du jeu
  data/
    content.ts          contenu principal (profil, projets, compétences, parcours, taverne)
    achievements.ts     liste des succès (ACHIEVEMENTS)
  types/index.ts        types de données partagés (Project, SkillType, JourneyKind, AchievementId, etc.)
  game/
    GameContext.tsx     succès, notifications, état du son, code Konami
    sound.ts            effets sonores générés avec Web Audio
    music.ts            musique générée avec Web Audio
  hooks/
    useDialogFocus.ts   focus des fenêtres modales
  utils/
    rand.ts             pseudo-aléatoire déterministe pour les décors
    scrollToCenter.ts   centrage horizontal (navigation, carte)
  sections/             les écrans et chapitres
  components/           éléments partagés
public/
  favicon.png           icône de l’onglet (logo réduit)
  ui/                   décors, textures, avatars (grands visuels en WebP), vidéo
  icons/                icônes de l'inventaire, du parcours et de l'interface
  projects/             captures des projets
  cv-tefy.pdf           CV téléchargeable
cv/                     source HTML du CV (voir cv/README.md)
_archive/               anciens visuels inutilisés, hors du build (voir plus bas)
```

### Sections, dans l'ordre d'affichage

| Fichier (`src/sections/`) | Ancre | Rôle |
|---|---|---|
| `PressStart.tsx` | – | Précharge des images. Démarre seul 0,6 s après la fin du chargement, ou au bout de 3 s si celui-ci est lent. Un clic ou Entrée démarre tout de suite. |
| `TitleScreen.tsx` | `#top` | Écran titre : vidéo de fond, parallaxe, lucioles, menu au clavier |
| `Character.tsx` | `#personnage` | I. Fiche du personnage |
| `Quests.tsx` | `#quetes` | II. Projets |
| `Inventory.tsx` | `#inventaire` | III. Compétences, dans un grimoire |
| `WorldMap.tsx` | `#carte` | IV. Parcours |
| `Recruit.tsx` | `#recrutement` | V. Avis de recrutement |
| `Tavern.tsx` | `#taverne` | VI. Dialogue et contact |

Si une ancre change, mettre aussi à jour les liens, notamment `LINKS` dans `Hud.tsx` et `MENU` dans `TitleScreen.tsx`.

### Composants (`src/components/`)

- `Hud` : barre du haut (navigation, son, succès). `ContactDock` : boutons flottants WhatsApp, email et CV (repliés derrière un seul bouton sous 640 px).
- `FrameButton` : lien au style des boutons du jeu, sons compris. À réutiliser pour les nouveaux liens. Styles `.btn*` dans `index.css`.
- `ChapterTitle` : titre de chapitre.
- `Reveal` (entrée des sections), `Card3D` (entrée des cartes ; la visibilité est mesurée sur son conteneur non transformé, à garder pour les cartes hautes sur mobile), `TiltCard` (inclinaison à la souris).
- `Foliage` : lianes, branches et lumières en SVG. Le placement par section est dans `PRESETS`. `SectionFoliage` est le premier enfant d'une section `relative isolate`.
- `LivingAvatar` : avatar qui respire et suit le curseur des yeux. `TalkingAvatar` : personnage de la taverne.
- `Toasts` : notifications. `AchievementPopup` : célébration d'un succès. `AchievementsPanel` : panneau des succès, ouvert depuis `Hud`.
- `ContactIcon` : icônes de `ContactDock`. `WoodBoard` : planches en SVG de `Recruit.tsx`. `starPath.ts` : tracé de l'étoile, partagé.

## Modifier le contenu

Commencer par `src/data/content.ts` :

| Export | Utilisation |
|---|---|
| `profile` | Identité et contacts. `whatsapp` : format international, chiffres seulement. Une valeur vide pour `whatsapp` ou `cv` masque le bouton correspondant. |
| `projects`, `otherProjects` | Projets React, puis projets HTML/CSS/JS |
| `quickFacts` | Papiers de l'avis de recrutement |
| `inventory` | Compétences |
| `attributes` | Attributs de la fiche du personnage (les langues viennent de la constante `languages`, au-dessus) |
| `journey` | Étapes de la carte, avec leur position `map: [x, y]` |
| `tavernLines` | Répliques de la taverne |

Les succès sont dans `src/data/achievements.ts`. Les types des données sont regroupés dans `src/types/index.ts` ; les types internes à un composant restent dans son fichier.

Certains textes restent directement dans les composants, par exemple le paragraphe « Histoire » dans `Character.tsx`. Le CV a son propre texte dans `cv/cv.html` : y reporter les changements concernés, puis régénérer le PDF.

### Pièges à connaître

- **Projets absents de la page** : `Quests.tsx` trie par catégorie (`site`, `app`, `mini`), garde seulement les projets **avec une `image`**, puis affiche **les 6 premiers**. Un projet ajouté peut donc ne pas apparaître.
- **Carte** : chaque étape de `journey` a sa position `map: [x, y]`, dans un repère de 100 × 60. Elle est obligatoire pour toute nouvelle étape. Son `kind` suit l’union `JourneyKind` (`src/types/index.ts`), qui doit correspondre à `KIND_COLOR` et `KIND_STARS` dans `WorldMap.tsx`.
- **Inventaire** : les valeurs de `type` (`Langage`, `Bibliothèque`, `Outil`, `Pratique`) sont définies par l’union `SkillType` (`src/types/index.ts`) et doivent correspondre à `TYPE_COLORS` et `TABS` dans `Inventory.tsx`.
- **Taverne** : chaque réplique de `tavernLines` (`content.ts`) est associée à une expression de `EXPRESSIONS` dans `TalkingAvatar.tsx`.
- **Avatars** : les yeux et paupières sont des coordonnées SVG relevées sur les images. Si on remplace `avatar-tefy-cutout.webp` ou une image `tavern-tefy-*.webp`, il faut les relever à nouveau dans `LivingAvatar.tsx` ou `TalkingAvatar.tsx`.
- **Vidéo du titre** : le cadrage de `hero-bg.mp4` est réglé pour garder le cavalier visible et le filigrane hors champ. Lire le commentaire dans `TitleScreen.tsx` avant d'y toucher, et vérifier les formats portrait, paysage et ultra-large.

## Mécaniques de jeu

Utiliser `useGame()` (dans `GameContext.tsx`) pour :

- `play('select')` : jouer un son, seulement si le son est activé ;
- `unlock('map')` : débloquer un succès, une seule fois ;
- `notify(icon, title, text)` : afficher une notification.

Les 4 succès sont `quest-launch`, `inventory`, `map` et `tavern`. Pour en ajouter un, compléter `ACHIEVEMENTS` (`src/data/achievements.ts`) et `AchievementId` (`src/types/index.ts`), ajouter son image dans `public/ui/`, appeler `unlock()` au bon endroit, puis vérifier l'affichage dans `AchievementsPanel.tsx` et `AchievementPopup.tsx`. Dans `PressStart.tsx`, ajouter l’image du succès à `LATER` (chargée après le départ). `ASSETS` ne contient que les images visibles dès l’écran titre, car le départ attend leur chargement.

Le navigateur garde deux clés `localStorage` : `rc-achievements` (succès) et `rc-sound` (son, désactivé par défaut). Pour retester les succès, supprimer `rc-achievements` et recharger la page.

Code Konami : ↑ ↑ ↓ ↓ ← → ← → B A active ou désactive le mode automne (classe `konami` sur `<html>`).

Il n'y a aucun fichier audio : les sons et la musique sont générés par le code.

## Direction artistique

- Style BD/RPG forestier : contours à l'encre, aplats, parchemin, vert forêt et détails dorés.
- Réutiliser les variables de `:root` dans `index.css` et les couleurs Tailwind associées (`bg-forest`, `text-parchment`, `border-ink`, `bg-gold`, etc.).
- Deux polices : `font-display` (IM Fell English SC) pour les titres, `font-sans` (Nunito) pour le texte. Elles viennent de Google Fonts.
- Pour les grandes surfaces, préférer les textures aux dégradés : `.tex-paper` et `.tex-green` dans le TSX, `var(--fill-paper)`, `var(--fill-paper-light)` et `var(--fill-green)` dans `index.css`.
- Tailwind v4 est configuré dans `index.css` avec `@theme inline`. Il n'y a pas de `tailwind.config`.

## Conventions à respecter

- Textes visibles et commentaires en français.
- Garder le site responsive et utilisable au clavier (focus visible, libellés accessibles, textes alternatifs).
- Fenêtres modales : utiliser `useDialogFocus` (focus gardé dans la fenêtre, puis rendu à la fermeture).
- Contour de focus : doré sur fond sombre, encre sur parchemin (voir `index.css`).
- Respecter la préférence « réduire les animations » : `useReducedMotion()` et la règle correspondante dans `index.css`.
- Utiliser des valeurs fixes ou pseudo-aléatoires déterministes pour les décors, afin qu'ils ne bougent pas à chaque rendu.
- TypeScript signale les variables et paramètres inutilisés, ce qui fait échouer le build.
- **Chemins des images** : `vite.config.ts` utilise `base: './'` pour que le site marche dans un sous-dossier. Dans le TSX et les données, écrire `./ui/image.png`, jamais `/ui/image.png`. Dans `index.css`, garder `url("/ui/image.png")` : Vite adapte ce chemin au build.
- Ne pas inventer d'expérience, de diplôme, de projet ou de compétence : ce sont les informations réelles de Tefy.

## Fichiers annexes

- **XAY Teahouse** n’a pas son code dans ce dépôt, il est présenté par ses liens `url` et `repo` dans `content.ts` comme les autres quêtes.
- **Visuels WebP** : 9 grands visuels de `public/ui/` sont en WebP (qualité 90, transparence sans perte). Leurs PNG d’origine sont dans `_archive/ui/` : repartir de ces PNG pour une retouche ou une nouvelle conversion. `public/favicon.png` (192 × 192) reste en PNG, car le WebP n’est pas fiable partout pour une icône d’onglet.
- **`_archive/`** : visuels et vidéos sans référence dans le code et PNG d’origine des visuels WebP, rangés dans `ui/` et `icons/` comme dans `public/`. Vite ne les copie pas dans `dist/`. Ce dossier n’est pas versionné (voir `.gitignore`) et n’existe que sur ce PC. Pour en réutiliser un, le remettre dans le sous-dossier correspondant de `public/`. Demander avant de les supprimer.
- **CV** : la source est `cv/cv.html`, le PDF publié est `public/cv-tefy.pdf`. La commande de génération (Windows et Edge) est dans `cv/README.md`.

## Mise en ligne

Le site est en ligne sur Vercel : https://portfolio-tefy.vercel.app

Les balises de partage de `index.html` sont actives avec cette adresse : `og:url`, `og:image` (`ui/hero-bg.jpg`, 1689 × 931), `twitter:image`, `canonical` et `url` du JSON-LD. Si l’adresse change, la remplacer partout dans `index.html`. Les adresses doivent rester absolues, sinon l’aperçu de partage n’a pas d’image. Si `hero-bg.jpg` change, mettre à jour ses dimensions et sa description. Si `profile` ou `languages` change, mettre aussi à jour le JSON-LD et le bloc `noscript`.

Pour un autre hébergement statique : lancer `npm run build`, puis publier le contenu de `dist/`.

Le site et le CV contiennent des coordonnées personnelles (email, WhatsApp, photo). Ne pas publier ou déployer le projet sans l'accord de la personne qui demande la modification.
