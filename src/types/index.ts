/* ───────── Projets ───────── */

/** Ordre d'affichage des quêtes : sites finis d'abord, puis applications, puis mini-projets */
export type ProjectCategory = 'site' | 'app' | 'mini'

export interface Project {
  title: string
  kind: string
  category: ProjectCategory
  description: string
  /** Technologies affichées en étiquettes */
  tags: string[]
  /** Lien vers le site en ligne */
  url: string
  /** Lien vers le dépôt GitHub */
  repo: string
  /** Chemin d'une capture dans /public, ex. './projects/agency-ai.jpg' */
  image?: string
}

/* ───────── Avis de recrutement ───────── */

/** Un papier épinglé sur le panneau */
export interface QuickFact {
  title: string
  value: string
  flavor: string
  live?: boolean
  /** Affichés en étiquettes au lieu de `value` */
  tags?: string[]
}

/* ───────── Fiche du personnage ───────── */

/** Libellé, puis valeur */
export type Attribute = [label: string, value: string]

/* ───────── Inventaire ───────── */

export type SkillType = 'Langage' | 'Bibliothèque' | 'Outil' | 'Pratique'

export interface InventoryItem {
  name: string
  icon: string
  type: SkillType
  desc: string
  seenIn?: string
}

/* ───────── Carte du monde ───────── */

export type JourneyKind = 'Formation' | 'Expérience' | 'Aujourd’hui'

/** Position [x, y] sur la carte, dans un repère de 100 × 60 */
export type MapPosition = [x: number, y: number]

export interface JourneyStop {
  year: string
  title: string
  place: string
  kind: JourneyKind
  details: string
  icon: string
  map: MapPosition
}

/* ───────── Succès ───────── */

export type AchievementId = 'quest-launch' | 'inventory' | 'map' | 'tavern'

export interface Achievement {
  id: AchievementId
  /** Illustration du panneau des succès */
  image: string
  title: string
  hint: string
}
