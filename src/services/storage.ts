import {
  DIFFICULTY_POINTS,
  GUEST_QUESTION_LIMIT,
  PASS_SCORE_REQUIRED,
  PERFECT_ROUND_BONUS,
  REGIONS,
} from '../data/regions';
import type {
  BadgeId,
  DifficultySelection,
  GameHistoryEntry,
  GuestState,
  Question,
  RegionId,
  RegionProgress,
  RoundResult,
  TrackId,
  TrackStats,
  UserAccount,
  UserSettings,
} from '../types/revayah';

const ACCOUNTS_KEY = 'revayah_accounts_v1';
const SESSION_KEY = 'revayah_active_user_id_v1';
const GUEST_KEY = 'revayah_guest_state_v1';
const MAX_HISTORY_ENTRIES = 50;

function createEmptyRegionProgress(): RegionProgress {
  return {
    unlockedLevel: 1, // Strict sequential unlock: only level 1 is open at start
    completedLevels: [],
    bestScores: {},
    difficultyCompleted: {},
  };
}

export function createEmptyTrackStats(): TrackStats {
  return {
    gamesPlayed: 0,
    questionsAnswered: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    points: 0,
    perfectRounds: 0,
    expertLevelsCompleted: 0,
    regions: {
      ancien: createEmptyRegionProgress(),
      prophetes: createEmptyRegionProgress(),
      evangiles: createEmptyRegionProgress(),
      apotres: createEmptyRegionProgress(),
    },
  };
}

export function createDefaultSettings(): UserSettings {
  return {
    soundEnabled: true,
    musicEnabled: true,
    notificationsEnabled: false,
  };
}

export function createDefaultGuestState(): GuestState {
  return {
    questionsAnswered: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    points: 0,
    seenQuestionIds: [],
    activeTrack: 'jeune',
    avatarId: 'david',
  };
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const combined = `${salt}:${password}:revayah`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const data = new TextEncoder().encode(combined);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return fallbackHash(combined);
    }
  }
  return fallbackHash(combined);
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private mode fallback
  }
}

function normalizeUser(user: UserAccount): UserAccount {
  return {
    ...user,
    wrongQuestionIds: Array.isArray(user.wrongQuestionIds) ? user.wrongQuestionIds : [],
    history: Array.isArray(user.history) ? user.history : [],
  };
}

export function loadAccounts(): UserAccount[] {
  return safeReadJson<UserAccount[]>(ACCOUNTS_KEY, []).map(normalizeUser);
}

function saveAccounts(accounts: UserAccount[]): void {
  safeWriteJson(ACCOUNTS_KEY, accounts);
}

export function getActiveUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setActiveUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(SESSION_KEY, userId);
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function loadActiveUser(): UserAccount | null {
  const id = getActiveUserId();
  if (!id) return null;
  return loadAccounts().find((a) => a.id === id) ?? null;
}

export function saveUser(user: UserAccount): void {
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.id === user.id);
  const nextUser: UserAccount = {
    ...normalizeUser(user),
    syncVersion: (user.syncVersion ?? 0) + 1,
  };
  if (idx >= 0) {
    accounts[idx] = nextUser;
  } else {
    accounts.push(nextUser);
  }
  saveAccounts(accounts);
}

export function loadGuestState(): GuestState {
  return safeReadJson<GuestState>(GUEST_KEY, createDefaultGuestState());
}

export function saveGuestState(state: GuestState): void {
  safeWriteJson(GUEST_KEY, state);
}

export async function registerUser(params: {
  username: string;
  email: string;
  password: string;
  avatarId: string;
  initialTrack?: TrackId;
}): Promise<{ok: true; user: UserAccount} | {ok: false; error: string}> {
  const cleanUsername = params.username.trim();
  const cleanEmail = params.email.trim().toLowerCase();

  if (cleanUsername.length < 2) {
    return {ok: false, error: 'Veuillez saisir un nom d’utilisateur d’au moins 2 caractères.'};
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {ok: false, error: 'Veuillez saisir une adresse e-mail valide.'};
  }
  if (params.password.length < 4) {
    return {ok: false, error: 'Le mot de passe doit contenir au moins 4 caractères.'};
  }

  const accounts = loadAccounts();
  if (accounts.some((a) => a.email === cleanEmail)) {
    return {ok: false, error: 'Un compte existe déjà avec cette adresse e-mail sur cet appareil.'};
  }

  const salt = generateId();
  const passwordHash = await hashPassword(params.password, salt);
  const now = new Date().toISOString();

  const newUser: UserAccount = {
    id: generateId(),
    username: cleanUsername,
    email: cleanEmail,
    passwordSalt: salt,
    passwordHash,
    avatarId: params.avatarId || 'david',
    createdAt: now,
    lastPlayedAt: now,
    activeTrack: params.initialTrack ?? 'jeune',
    badges: [],
    seenQuestionIds: [],
    wrongQuestionIds: [],
    history: [],
    settings: createDefaultSettings(),
    tracks: {
      jeune: createEmptyTrackStats(),
      adulte: createEmptyTrackStats(),
    },
    syncVersion: 1,
    lastSyncedAt: null,
  };

  accounts.push(newUser);
  saveAccounts(accounts);
  setActiveUserId(newUser.id);
  return {ok: true, user: newUser};
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<{ok: true; user: UserAccount} | {ok: false; error: string}> {
  const cleanEmail = params.email.trim().toLowerCase();
  const accounts = loadAccounts();
  const user = accounts.find((a) => a.email === cleanEmail);

  if (!user) {
    return {ok: false, error: 'Aucun compte trouvé avec cette adresse e-mail.'};
  }

  const computed = await hashPassword(params.password, user.passwordSalt);
  if (computed !== user.passwordHash) {
    return {ok: false, error: 'Mot de passe incorrect. Veuillez réessayer.'};
  }

  setActiveUserId(user.id);
  return {ok: true, user};
}

export function logoutUser(): void {
  setActiveUserId(null);
}

export function getCombinedStats(user: UserAccount) {
  const j = user.tracks.jeune;
  const a = user.tracks.adulte;
  const gamesPlayed = j.gamesPlayed + a.gamesPlayed;
  const questionsAnswered = j.questionsAnswered + a.questionsAnswered;
  const correctAnswers = j.correctAnswers + a.correctAnswers;
  const wrongAnswers = j.wrongAnswers + a.wrongAnswers;
  const points = j.points + a.points;
  const perfectRounds = j.perfectRounds + a.perfectRounds;
  const expertLevelsCompleted = j.expertLevelsCompleted + a.expertLevelsCompleted;
  const accuracy =
    questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0;

  const jeuneCompletedLevels = Object.values(j.regions).reduce(
    (sum, r) => sum + r.completedLevels.length,
    0
  );
  const adulteCompletedLevels = Object.values(a.regions).reduce(
    (sum, r) => sum + r.completedLevels.length,
    0
  );
  const totalLevelsCompleted = jeuneCompletedLevels + adulteCompletedLevels;
  const totalLevelsAvailable = REGIONS.length * 10 * 2;
  const overallProgress = Math.round((totalLevelsCompleted / totalLevelsAvailable) * 100);

  const playerLevel = Math.max(1, Math.floor(points / 150) + 1);
  const nextLevelPoints = playerLevel * 150;
  const currentLevelProgress = Math.min(100, Math.round(((points % 150) / 150) * 100));

  return {
    gamesPlayed,
    questionsAnswered,
    correctAnswers,
    wrongAnswers,
    points,
    perfectRounds,
    expertLevelsCompleted,
    accuracy,
    jeuneCompletedLevels,
    adulteCompletedLevels,
    totalLevelsCompleted,
    totalLevelsAvailable,
    overallProgress,
    playerLevel,
    nextLevelPoints,
    currentLevelProgress,
  };
}

export function evaluateNewBadges(user: UserAccount): BadgeId[] {
  const stats = getCombinedStats(user);
  const existing = new Set<BadgeId>(user.badges);
  const newlyEarned: BadgeId[] = [];

  const check = (id: BadgeId, condition: boolean) => {
    if (condition && !existing.has(id)) {
      existing.add(id);
      newlyEarned.push(id);
    }
  };

  check('debutant', stats.gamesPlayed >= 1);
  check('connaissance', stats.correctAnswers >= 25);
  check('perseverance', stats.gamesPlayed >= 10 || stats.points >= 500);
  check('excellence', stats.perfectRounds >= 1);
  check(
    'expert',
    stats.expertLevelsCompleted >= 1 || (stats.points >= 1500 && stats.accuracy >= 80)
  );

  return newlyEarned;
}

export function computeRoundPoints(
  answers: Array<{question: Question; isCorrect: boolean}>
): number {
  const base = answers.reduce((sum, item) => {
    return sum + (item.isCorrect ? DIFFICULTY_POINTS[item.question.difficulty] : 0);
  }, 0);
  const allCorrect = answers.length > 0 && answers.every((item) => item.isCorrect);
  return base + (allCorrect ? PERFECT_ROUND_BONUS : 0);
}

export function recordAuthenticatedRound(params: {
  user: UserAccount;
  track: TrackId;
  regionId: RegionId | 'review';
  level: number;
  difficultySelection: DifficultySelection;
  answers: Array<{question: Question; selectedIndex: number; isCorrect: boolean}>;
}): {updatedUser: UserAccount; result: RoundResult} {
  const {user, track, regionId, level, difficultySelection, answers} = params;
  const totalQuestions = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const pointsEarned = computeRoundPoints(answers);
  const levelPassed = correctCount >= PASS_SCORE_REQUIRED;

  const currentTrack = user.tracks[track];
  let nextTrack: TrackStats;
  let unlockedNextLevel: number | null = null;

  if (regionId === 'review') {
    nextTrack = {
      ...currentTrack,
      gamesPlayed: currentTrack.gamesPlayed + 1,
      questionsAnswered: currentTrack.questionsAnswered + totalQuestions,
      correctAnswers: currentTrack.correctAnswers + correctCount,
      wrongAnswers: currentTrack.wrongAnswers + wrongCount,
      points: currentTrack.points + pointsEarned,
      perfectRounds: currentTrack.perfectRounds + (correctCount === totalQuestions ? 1 : 0),
    };
  } else {
    const currentRegion = currentTrack.regions[regionId];
    const prevBest = currentRegion.bestScores[level] ?? 0;
    const nextBestScores = {
      ...currentRegion.bestScores,
      [level]: Math.max(prevBest, correctCount),
    };

    const nextDifficultyCompleted = {...(currentRegion.difficultyCompleted ?? {})};
    if (levelPassed && difficultySelection !== 'progressif') {
      nextDifficultyCompleted[`${level}-${difficultySelection}`] = true;
    } else if (levelPassed && difficultySelection === 'progressif') {
      // Mark passed individual question difficulties within progressive mode if answered correctly
      for (const ans of answers) {
        if (ans.isCorrect) {
          nextDifficultyCompleted[`${level}-${ans.question.difficulty}`] = true;
        }
      }
    }

    const completedSet = new Set<number>(currentRegion.completedLevels);
    const wasAlreadyCompleted = completedSet.has(level);
    if (levelPassed) {
      completedSet.add(level);
    }

    let nextUnlocked = currentRegion.unlockedLevel;
    if (levelPassed && level >= currentRegion.unlockedLevel && level < 10) {
      nextUnlocked = level + 1;
      unlockedNextLevel = nextUnlocked;
    }

    const regionDef = REGIONS.find((r) => r.id === regionId);
    const levelDef = regionDef?.levels.find((l) => l.level === level);
    const isExpertRound = difficultySelection === 5 || levelDef?.difficulty === 5;
    const newlyCompletedExpert = levelPassed && !wasAlreadyCompleted && isExpertRound ? 1 : 0;

    nextTrack = {
      ...currentTrack,
      gamesPlayed: currentTrack.gamesPlayed + 1,
      questionsAnswered: currentTrack.questionsAnswered + totalQuestions,
      correctAnswers: currentTrack.correctAnswers + correctCount,
      wrongAnswers: currentTrack.wrongAnswers + wrongCount,
      points: currentTrack.points + pointsEarned,
      perfectRounds: currentTrack.perfectRounds + (correctCount === totalQuestions ? 1 : 0),
      expertLevelsCompleted: currentTrack.expertLevelsCompleted + newlyCompletedExpert,
      regions: {
        ...currentTrack.regions,
        [regionId]: {
          unlockedLevel: nextUnlocked,
          completedLevels: Array.from(completedSet).sort((a, b) => a - b),
          bestScores: nextBestScores,
          difficultyCompleted: nextDifficultyCompleted,
        },
      },
    };
  }

  const seenSet = new Set(user.seenQuestionIds);
  const wrongSet = new Set(user.wrongQuestionIds ?? []);
  for (const a of answers) {
    seenSet.add(a.question.id);
    if (a.isCorrect) {
      wrongSet.delete(a.question.id); // Learned! Remove from review queue
    } else {
      wrongSet.add(a.question.id);
    }
  }

  const historyEntry: GameHistoryEntry = {
    id: generateId(),
    playedAt: new Date().toISOString(),
    track,
    regionId,
    level,
    difficultySelection,
    correctCount,
    totalQuestions,
    percentage,
    pointsEarned,
  };

  const nextHistory = [historyEntry, ...(user.history ?? [])].slice(0, MAX_HISTORY_ENTRIES);

  const draftUser: UserAccount = {
    ...user,
    lastPlayedAt: new Date().toISOString(),
    seenQuestionIds: Array.from(seenSet).slice(-1000),
    wrongQuestionIds: Array.from(wrongSet).slice(-120),
    history: nextHistory,
    tracks: {
      ...user.tracks,
      [track]: nextTrack,
    },
  };

  const newBadges = evaluateNewBadges(draftUser);
  const updatedUser: UserAccount = {
    ...draftUser,
    badges: [...draftUser.badges, ...newBadges],
  };

  saveUser(updatedUser);

  const result: RoundResult = {
    track,
    regionId,
    level,
    difficultySelection,
    isGuest: false,
    totalQuestions,
    correctCount,
    wrongCount,
    percentage,
    pointsEarned,
    levelPassed,
    unlockedNextLevel,
    newBadges,
    guestLimitReached: false,
    answers,
  };

  return {updatedUser, result};
}

export function recordGuestRound(params: {
  guest: GuestState;
  track: TrackId;
  answers: Array<{question: Question; selectedIndex: number; isCorrect: boolean}>;
}): {updatedGuest: GuestState; result: RoundResult} {
  const {guest, track, answers} = params;
  const totalQuestions = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const pointsEarned = computeRoundPoints(answers);

  const seenSet = new Set(guest.seenQuestionIds);
  for (const a of answers) {
    seenSet.add(a.question.id);
  }

  const nextAnswered = Math.min(GUEST_QUESTION_LIMIT, guest.questionsAnswered + totalQuestions);
  const updatedGuest: GuestState = {
    ...guest,
    questionsAnswered: nextAnswered,
    correctAnswers: guest.correctAnswers + correctCount,
    wrongAnswers: guest.wrongAnswers + wrongCount,
    points: guest.points + pointsEarned,
    seenQuestionIds: Array.from(seenSet),
    activeTrack: track,
  };

  saveGuestState(updatedGuest);

  const result: RoundResult = {
    track,
    regionId: 'mix',
    level: 1,
    difficultySelection: 'progressif',
    isGuest: true,
    totalQuestions,
    correctCount,
    wrongCount,
    percentage,
    pointsEarned,
    levelPassed: correctCount >= PASS_SCORE_REQUIRED,
    unlockedNextLevel: null,
    newBadges: [],
    guestLimitReached: nextAnswered >= GUEST_QUESTION_LIMIT,
    answers,
  };

  return {updatedGuest, result};
}

export function exportUserBackupJson(user: UserAccount): string {
  const sanitized = {
    username: user.username,
    email: user.email,
    avatarId: user.avatarId,
    activeTrack: user.activeTrack,
    badges: user.badges,
    tracks: user.tracks,
    history: user.history ?? [],
    wrongQuestionIds: user.wrongQuestionIds ?? [],
    settings: user.settings,
    exportedAt: new Date().toISOString(),
    app: 'REVAYAH – Quiz Biblique',
  };
  return JSON.stringify(sanitized, null, 2);
}

export function resetUserProgress(user: UserAccount): UserAccount {
  const resetUser: UserAccount = {
    ...user,
    badges: [],
    seenQuestionIds: [],
    wrongQuestionIds: [],
    history: [],
    tracks: {
      jeune: createEmptyTrackStats(),
      adulte: createEmptyTrackStats(),
    },
    lastPlayedAt: new Date().toISOString(),
  };
  saveUser(resetUser);
  return resetUser;
}
