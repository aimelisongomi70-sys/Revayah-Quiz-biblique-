export type TrackId = 'jeune' | 'adulte';

export type RegionId = 'ancien' | 'prophetes' | 'evangiles' | 'apotres';

export type DifficultyId = 1 | 2 | 3 | 4 | 5;

export type DifficultySelection = 'progressif' | DifficultyId;

export type ScreenId =
  | 'home'
  | 'levels'
  | 'quiz'
  | 'results'
  | 'profile'
  | 'rewards'
  | 'stats'
  | 'settings';

export type BadgeId =
  | 'debutant'
  | 'connaissance'
  | 'perseverance'
  | 'excellence'
  | 'expert';

export interface AvatarItem {
  id: string;
  name: string;
  subtitle: string;
  type: 'image' | 'emblem';
  src?: string;
  accentFrom: string;
  accentTo: string;
  symbol?: 'crown' | 'lamp' | 'dove';
}

export interface Question {
  id: string;
  track: TrackId;
  regionId: RegionId;
  difficulty: DifficultyId;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  reference: string;
}

export interface LevelMeta {
  level: number;
  title: string;
  subtitle: string;
  difficulty: DifficultyId;
}

export interface RegionMeta {
  id: RegionId;
  name: string;
  shortName: string;
  description: string;
  accentHex: string;
  icon: 'scroll' | 'crown' | 'book' | 'flame';
  levels: LevelMeta[];
}

export interface BadgeMeta {
  id: BadgeId;
  name: string;
  description: string;
  criterion: string;
  icon: 'seedling' | 'book' | 'flame' | 'award' | 'star';
}

export interface RegionProgress {
  unlockedLevel: number; // 1..10 (strictly sequential)
  completedLevels: number[]; // levels completed with >= 3/5
  bestScores: Record<number, number>; // level -> best score out of 5
  /** Track which of the 5 difficulty degrees have been passed per level (key: `${level}-${difficulty}`) */
  difficultyCompleted?: Record<string, boolean>;
}

export interface TrackStats {
  gamesPlayed: number;
  questionsAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  points: number;
  perfectRounds: number;
  expertLevelsCompleted: number;
  regions: Record<RegionId, RegionProgress>;
}

export interface GameHistoryEntry {
  id: string;
  playedAt: string;
  track: TrackId;
  regionId: RegionId | 'mix' | 'review';
  level: number;
  difficultySelection: DifficultySelection;
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  pointsEarned: number;
}

export interface UserSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  avatarId: string;
  createdAt: string;
  lastPlayedAt: string;
  activeTrack: TrackId;
  badges: BadgeId[];
  seenQuestionIds: string[];
  wrongQuestionIds?: string[];
  history?: GameHistoryEntry[];
  settings: UserSettings;
  tracks: Record<TrackId, TrackStats>;
  /** Prepared for future online synchronization */
  syncVersion: number;
  lastSyncedAt: string | null;
}

export interface GuestState {
  questionsAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  points: number;
  seenQuestionIds: string[];
  activeTrack: TrackId;
  avatarId: string;
}

export interface ActiveQuizContext {
  track: TrackId;
  regionId: RegionId | 'mix' | 'review';
  level: number;
  difficultySelection: DifficultySelection;
  isGuest: boolean;
  questions: Question[];
}

export interface RoundResult {
  track: TrackId;
  regionId: RegionId | 'mix' | 'review';
  level: number;
  difficultySelection: DifficultySelection;
  isGuest: boolean;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  percentage: number;
  pointsEarned: number;
  levelPassed: boolean;
  unlockedNextLevel: number | null;
  newBadges: BadgeId[];
  guestLimitReached: boolean;
  answers: Array<{
    question: Question;
    selectedIndex: number;
    isCorrect: boolean;
  }>;
}
