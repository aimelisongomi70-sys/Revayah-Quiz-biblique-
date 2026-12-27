import type {BadgeMeta, DifficultyId, RegionMeta, TrackId} from '../types/revayah';

export const APP_MOTTO = 'Découvrir, comprendre et grandir dans la Parole de Dieu.';
export const GUEST_QUESTION_LIMIT = 10;
export const QUESTIONS_PER_ROUND = 5;
export const PASS_SCORE_REQUIRED = 3; // >= 3/5 (60%) unlocks the next level
export const PERFECT_ROUND_BONUS = 25;

export const TIMER_SECONDS_BY_TRACK: Record<TrackId, number> = {
  jeune: 30,
  adulte: 15,
};

export const CREATOR_NAME = 'Aimé Lisongomi';
export const CREATOR_EMAIL = 'aimelisongomi70@gmail.com';

export const DIFFICULTY_LABELS: Record<DifficultyId, string> = {
  1: 'Très facile',
  2: 'Facile',
  3: 'Moyen',
  4: 'Difficile',
  5: 'Expert',
};

export const DIFFICULTY_POINTS: Record<DifficultyId, number> = {
  1: 10,
  2: 15,
  3: 20,
  4: 30,
  5: 40,
};

export const REGIONS: RegionMeta[] = [
  {
    id: 'ancien',
    name: 'Ancien Testament',
    shortName: 'Ancien Testament',
    description: 'Création, patriarches, exode et alliance au désert.',
    accentHex: '#F97316',
    icon: 'scroll',
    levels: [
      {level: 1, title: 'La Création', subtitle: 'Les origines du monde', difficulty: 1},
      {level: 2, title: 'Noé et l’Alliance', subtitle: 'L’arche et l’arc-en-ciel', difficulty: 1},
      {level: 3, title: 'Les Patriarches', subtitle: 'Abraham, Isaac et Jacob', difficulty: 2},
      {level: 4, title: 'Joseph en Égypte', subtitle: 'Songes et pardon', difficulty: 2},
      {level: 5, title: 'L’Appel de Moïse', subtitle: 'Le buisson ardent', difficulty: 3},
      {level: 6, title: 'La Sortie d’Égypte', subtitle: 'Pâque et mer Rouge', difficulty: 3},
      {level: 7, title: 'Le Sinaï et la Loi', subtitle: 'Les dix paroles', difficulty: 4},
      {level: 8, title: 'La Marche au Désert', subtitle: 'Manne et tabernacle', difficulty: 4},
      {level: 9, title: 'Josué et Canaan', subtitle: 'Jéricho et l’héritage', difficulty: 5},
      {level: 10, title: 'Les Juges', subtitle: 'Débora, Gédéon et Ruth', difficulty: 5},
    ],
  },
  {
    id: 'prophetes',
    name: 'Prophètes & Rois',
    shortName: 'Prophètes & Rois',
    description: 'Royauté d’Israël, livres de sagesse et grands prophètes.',
    accentHex: '#DC2626',
    icon: 'crown',
    levels: [
      {level: 1, title: 'Samuel et Saül', subtitle: 'L’onction des premiers rois', difficulty: 1},
      {level: 2, title: 'David le Berger', subtitle: 'Courage et Psaumes', difficulty: 1},
      {level: 3, title: 'Le Règne de Salomon', subtitle: 'Sagesse et Temple', difficulty: 2},
      {level: 4, title: 'Les Psaumes', subtitle: 'Prières et louanges', difficulty: 2},
      {level: 5, title: 'Proverbes et Sagesse', subtitle: 'Conseils pour la vie', difficulty: 3},
      {level: 6, title: 'Élie et Élisée', subtitle: 'Le feu du Carmel', difficulty: 3},
      {level: 7, title: 'Ésaïe et Jérémie', subtitle: 'Annonces du Messie', difficulty: 4},
      {level: 8, title: 'Daniel à Babylone', subtitle: 'Fidélité dans l’épreuve', difficulty: 4},
      {level: 9, title: 'Esther et Néhémie', subtitle: 'Courage et reconstruction', difficulty: 5},
      {level: 10, title: 'Les Petits Prophètes', subtitle: 'Jonas, Michée et Malachie', difficulty: 5},
    ],
  },
  {
    id: 'evangiles',
    name: 'Évangiles & Vie de Jésus',
    shortName: 'Évangiles',
    description: 'Naissance, enseignements, paraboles, miracles et résurrection.',
    accentHex: '#EAB308',
    icon: 'book',
    levels: [
      {level: 1, title: 'La Nativité', subtitle: 'Bethléem et les bergers', difficulty: 1},
      {level: 2, title: 'Enfance et Baptême', subtitle: 'Le Jourdain et Jean', difficulty: 1},
      {level: 3, title: 'Les Premiers Disciples', subtitle: 'L’appel au bord du lac', difficulty: 2},
      {level: 4, title: 'Les Miracles de Jésus', subtitle: 'Signes de compassion', difficulty: 2},
      {level: 5, title: 'Les Paraboles du Royaume', subtitle: 'Histoires qui éclairent', difficulty: 3},
      {level: 6, title: 'Le Sermon sur la Montagne', subtitle: 'Les Béatitudes', difficulty: 3},
      {level: 7, title: 'Rencontres Décisives', subtitle: 'Nicodème, Marthe et Zachée', difficulty: 4},
      {level: 8, title: 'La Semaine Sainte', subtitle: 'Rameaux et dernière Cène', difficulty: 4},
      {level: 9, title: 'La Croix et le Tombeau', subtitle: 'Le sacrifice suprême', difficulty: 5},
      {level: 10, title: 'La Résurrection', subtitle: 'Emmaüs et l’Ascension', difficulty: 5},
    ],
  },
  {
    id: 'apotres',
    name: 'Apôtres & Église Primitive',
    shortName: 'Apôtres & Église',
    description: 'Pentecôte, voyages missionnaires, épîtres et Apocalypse.',
    accentHex: '#EA580C',
    icon: 'flame',
    levels: [
      {level: 1, title: 'La Pentecôte', subtitle: 'Le don du Saint-Esprit', difficulty: 1},
      {level: 2, title: 'Pierre et Jean', subtitle: 'Premiers témoins à Jérusalem', difficulty: 1},
      {level: 3, title: 'Étienne et Philippe', subtitle: 'Le service et la foi', difficulty: 2},
      {level: 4, title: 'La Conversion de Saul', subtitle: 'Sur le chemin de Damas', difficulty: 2},
      {level: 5, title: 'Les Voyages de Paul', subtitle: 'Annonce aux nations', difficulty: 3},
      {level: 6, title: 'Les Épîtres de Foi', subtitle: 'Romains et Galates', difficulty: 3},
      {level: 7, title: 'L’Amour et l’Unité', subtitle: 'Corinthiens et Éphésiens', difficulty: 4},
      {level: 8, title: 'La Joie dans l’Épreuve', subtitle: 'Philippiens et Jacques', difficulty: 4},
      {level: 9, title: 'La Foi Persévérante', subtitle: 'Hébreux et Pierre', difficulty: 5},
      {level: 10, title: 'L’Espérance Finale', subtitle: 'Apocalypse et promesses', difficulty: 5},
    ],
  },
];

export const BADGES: BadgeMeta[] = [
  {
    id: 'debutant',
    name: 'Badge de débutant',
    description: 'Vous avez commencé votre parcours dans les Écritures.',
    criterion: 'Terminer votre première partie',
    icon: 'seedling',
  },
  {
    id: 'connaissance',
    name: 'Badge de connaissance',
    description: 'Votre compréhension de la Bible grandit avec constance.',
    criterion: 'Obtenir 25 bonnes réponses au total',
    icon: 'book',
  },
  {
    id: 'perseverance',
    name: 'Badge de persévérance',
    description: 'Votre assiduité porte des fruits durables.',
    criterion: 'Jouer 10 parties ou atteindre 500 points',
    icon: 'flame',
  },
  {
    id: 'excellence',
    name: 'Badge d’excellence',
    description: 'Une maîtrise remarquable d’une série complète.',
    criterion: 'Réaliser un score parfait (5 / 5)',
    icon: 'award',
  },
  {
    id: 'expert',
    name: 'Badge d’expert biblique',
    description: 'La plus haute distinction des connaisseurs de la Parole.',
    criterion: 'Réussir un niveau Expert ou atteindre 1 500 points avec 80 % de réussite',
    icon: 'star',
  },
];

export function getRegionById(id: string): RegionMeta {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}
