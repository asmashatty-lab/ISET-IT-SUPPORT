/** Jeu de données de démonstration pour la vue d’ensemble institutionnelle.
 *  Les totaux sont cohérents entre les cartes, le graphique et le donut :
 *  226 + 14 + 8 = 248 équipements, soit 226/248 = 91,1 % de disponibilité. */

export type StatusKey = 'NOUVEAU' | 'EN_COURS' | 'RESOLU';

export const summaryCards = [
  { key: 'equipements', label: 'Équipements inventoriés', value: '248', hint: 'Parc complet · 5 catégories', icon: 'boxes', tone: 'blue' },
  { key: 'disponibilite', label: 'Disponibilité du parc', value: '91,1 %', hint: '226 équipements opérationnels', icon: 'gauge', tone: 'cyan' },
  { key: 'incidents', label: 'Incidents ce mois', value: '18', hint: '+3 par rapport au mois dernier', icon: 'alert', tone: 'amber' },
  { key: 'maintenances', label: 'Maintenances en retard', value: '2', hint: 'Action requise cette semaine', icon: 'calendar', tone: 'red' },
] as const;

export const monthlyIncidents = [
  { month: 'Juin', reported: 12, resolved: 10 },
  { month: 'Juil.', reported: 15, resolved: 13 },
  { month: 'Août', reported: 14, resolved: 13 },
  { month: 'Sept.', reported: 20, resolved: 17 },
  { month: 'Oct.', reported: 17, resolved: 16 },
  { month: 'Nov.', reported: 18, resolved: 15 },
] as const;

export const parcState = {
  total: 248,
  operational: 226,
  maintenance: 14,
  faulty: 8,
  preventiveProgress: 75,
} as const;

export const recentIncidents = [
  {
    id: 'INC-2418', equipment: 'Imprimante HP LaserJet',
    reference: 'IMP-014', location: 'Salle B204', time: 'Aujourd’hui · 09:42',
    description: 'Bourrage papier répétitif', status: 'NOUVEAU' as StatusKey, icon: 'printer',
  },
  {
    id: 'INC-2417', equipment: 'Vidéoprojecteur Epson',
    reference: 'VID-008', location: 'Labo A1', time: 'Aujourd’hui · 08:15',
    description: 'Aucun signal HDMI détecté', status: 'EN_COURS' as StatusKey, icon: 'projector',
  },
  {
    id: 'INC-2416', equipment: 'Ordinateur de laboratoire',
    reference: 'PC-LAB-217', location: 'Labo C3', time: 'Hier · 15:42',
    description: 'L’écran reste noir au démarrage', status: 'RESOLU' as StatusKey, icon: 'computer',
  },
  {
    id: 'INC-2415', equipment: 'Climatiseur split',
    reference: 'CLIM-031', location: 'Salle D12', time: 'Hier · 11:20',
    description: 'Fuite d’eau sous l’unité intérieure', status: 'EN_COURS' as StatusKey, icon: 'air',
  },
] as const;

export const attentionItems = [
  {
    title: 'Pannes fréquentes détectées',
    detail: 'IMP-014 : 3 incidents signalés sur les 30 derniers jours.',
    action: 'Voir l’équipement', to: '/equipements', icon: 'repeat', tone: 'amber',
  },
  {
    title: 'Maintenances en retard',
    detail: '2 interventions préventives dépassent leur échéance.',
    action: 'Ouvrir le calendrier', to: '/maintenances', icon: 'clock', tone: 'red',
  },
  {
    title: 'Maintenance à venir',
    detail: '5 opérations planifiées cette semaine sur le campus.',
    action: 'Voir le planning', to: '/maintenances', icon: 'calendar', tone: 'cyan',
  },
] as const;
