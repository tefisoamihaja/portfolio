import type { Achievement } from '../types'

/** Succès à débloquer. Pour en ajouter un, compléter aussi `AchievementId` dans src/types/index.ts */
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'quest-launch', image: './ui/ach-quest.png', title: 'Aventurier', hint: 'Lancer une quête (ouvrir un projet)' },
  { id: 'inventory', image: './ui/ach-inventory.png', title: 'Fouineur', hint: 'Inspecter un objet de l’inventaire' },
  { id: 'map', image: './ui/ach-map.png', title: 'Cartographe', hint: 'Visiter un lieu sur la carte' },
  { id: 'tavern', image: './ui/ach-tavern.png', title: 'Habitué de la taverne', hint: 'Finir la discussion à la taverne' },
]
