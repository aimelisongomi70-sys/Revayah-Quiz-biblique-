import {ANCIEN_TESTAMENT_QUESTIONS} from './ancienTestament';
import {ANCIEN_TESTAMENT_EXTRA_QUESTIONS} from './ancienTestamentExtra';
import {ANCIEN_TESTAMENT_PACK3_QUESTIONS} from './ancienTestamentPack3';
import {ANCIEN_TESTAMENT_PACK4_QUESTIONS} from './ancienTestamentPack4';
import {APOTRES_QUESTIONS} from './apotres';
import {APOTRES_EXTRA_QUESTIONS} from './apotresExtra';
import {APOTRES_PACK3_QUESTIONS} from './apotresPack3';
import {APOTRES_PACK4_QUESTIONS} from './apotresPack4';
import {EVANGILES_QUESTIONS} from './evangiles';
import {EVANGILES_EXTRA_QUESTIONS} from './evangilesExtra';
import {EVANGILES_PACK3_QUESTIONS} from './evangilesPack3';
import {EVANGILES_PACK4_QUESTIONS} from './evangilesPack4';
import {PROPHETES_ROIS_QUESTIONS} from './prophetesRois';
import {PROPHETES_ROIS_EXTRA_QUESTIONS} from './prophetesRoisExtra';
import {PROPHETES_ROIS_PACK3_QUESTIONS} from './prophetesRoisPack3';
import {PROPHETES_ROIS_PACK4_QUESTIONS} from './prophetesRoisPack4';
import type {
  DifficultyId,
  DifficultySelection,
  Question,
  RegionId,
  TrackId,
} from '../../types/revayah';

const CUSTOM_QUESTIONS_KEY = 'revayah_custom_questions_v1';

export const BUILTIN_QUESTIONS: Question[] = [
  ...ANCIEN_TESTAMENT_QUESTIONS,
  ...ANCIEN_TESTAMENT_EXTRA_QUESTIONS,
  ...ANCIEN_TESTAMENT_PACK3_QUESTIONS,
  ...ANCIEN_TESTAMENT_PACK4_QUESTIONS,
  ...PROPHETES_ROIS_QUESTIONS,
  ...PROPHETES_ROIS_EXTRA_QUESTIONS,
  ...PROPHETES_ROIS_PACK3_QUESTIONS,
  ...PROPHETES_ROIS_PACK4_QUESTIONS,
  ...EVANGILES_QUESTIONS,
  ...EVANGILES_EXTRA_QUESTIONS,
  ...EVANGILES_PACK3_QUESTIONS,
  ...EVANGILES_PACK4_QUESTIONS,
  ...APOTRES_QUESTIONS,
  ...APOTRES_EXTRA_QUESTIONS,
  ...APOTRES_PACK3_QUESTIONS,
  ...APOTRES_PACK4_QUESTIONS,
];

const VALID_TRACKS = new Set<TrackId>(['jeune', 'adulte']);
const VALID_REGIONS = new Set<RegionId>(['ancien', 'prophetes', 'evangiles', 'apotres']);
const VALID_DIFFS = new Set<number>([1, 2, 3, 4, 5]);

export function loadCustomQuestions(): Question[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidQuestion);
  } catch {
    return [];
  }
}

export function isValidQuestion(item: unknown): item is Question {
  if (!item || typeof item !== 'object') return false;
  const q = item as Record<string, unknown>;
  if (typeof q.id !== 'string' || !q.id.trim()) return false;
  if (!VALID_TRACKS.has(q.track as TrackId)) return false;
  if (!VALID_REGIONS.has(q.regionId as RegionId)) return false;
  if (!VALID_DIFFS.has(q.difficulty as number)) return false;
  if (typeof q.question !== 'string' || q.question.trim().length < 5) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  if (!q.options.every((o) => typeof o === 'string' && o.trim().length > 0)) return false;
  if (![0, 1, 2, 3].includes(q.correctIndex as number)) return false;
  if (typeof q.explanation !== 'string' || !q.explanation.trim()) return false;
  if (typeof q.reference !== 'string' || !q.reference.trim()) return false;
  return true;
}

export function importCustomQuestions(jsonText: string): {
  ok: boolean;
  added: number;
  skipped: number;
  error?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {ok: false, added: 0, skipped: 0, error: 'Le fichier JSON est invalide.'};
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as {questions?: unknown[]}).questions)
      ? (parsed as {questions: unknown[]}).questions
      : null;

  if (!list) {
    return {
      ok: false,
      added: 0,
      skipped: 0,
      error: 'Format attendu : tableau JSON de questions ou objet { "questions": [...] }.',
    };
  }

  const existingCustom = loadCustomQuestions();
  const existingIds = new Set<string>([
    ...BUILTIN_QUESTIONS.map((q) => q.id),
    ...existingCustom.map((q) => q.id),
  ]);

  const accepted: Question[] = [];
  let skipped = 0;

  for (const item of list) {
    if (!isValidQuestion(item) || existingIds.has(item.id)) {
      skipped += 1;
      continue;
    }
    existingIds.add(item.id);
    accepted.push(item);
  }

  if (accepted.length > 0) {
    try {
      window.localStorage.setItem(
        CUSTOM_QUESTIONS_KEY,
        JSON.stringify([...existingCustom, ...accepted])
      );
    } catch {
      return {
        ok: false,
        added: 0,
        skipped,
        error: 'Espace de stockage local insuffisant pour importer ce pack.',
      };
    }
  }

  return {ok: true, added: accepted.length, skipped};
}

export function clearCustomQuestions(): void {
  try {
    window.localStorage.removeItem(CUSTOM_QUESTIONS_KEY);
  } catch {
    // ignore
  }
}

export function getAllQuestions(): Question[] {
  const custom = loadCustomQuestions();
  return custom.length > 0 ? [...BUILTIN_QUESTIONS, ...custom] : BUILTIN_QUESTIONS;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleOptions(q: Question): Question {
  const indexed = q.options.map((text, idx) => ({text, isCorrect: idx === q.correctIndex}));
  const mixed = shuffle(indexed);
  return {
    ...q,
    options: mixed.map((item) => item.text) as [string, string, string, string],
    correctIndex: mixed.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3,
  };
}

/**
 * Selects exactly `count` (default 5) non-repeating questions for a given round.
 * - `difficultySelection === 'progressif'` picks 1 question of each difficulty (1 → 2 → 3 → 4 → 5)!
 * - A numeric `DifficultyId` focuses the round on that exact degree of difficulty.
 */
export function selectRoundQuestions(params: {
  track: TrackId;
  regionId: RegionId | 'mix' | 'review';
  difficultySelection: DifficultySelection;
  seenIds: string[];
  reviewIds?: string[];
  count?: number;
}): Question[] {
  const {
    track,
    regionId,
    difficultySelection,
    seenIds,
    reviewIds = [],
    count = 5,
  } = params;

  const all = getAllQuestions();
  const seenSet = new Set(seenIds);

  // Special review session for previously missed questions
  if (regionId === 'review') {
    const reviewSet = new Set(reviewIds);
    const missed = shuffle(all.filter((q) => reviewSet.has(q.id)));
    if (missed.length >= count) {
      return missed.slice(0, count).map(shuffleOptions);
    }
    const used = new Set(missed.map((q) => q.id));
    const fillers = shuffle(all.filter((q) => q.track === track && !used.has(q.id)));
    return [...missed, ...fillers.slice(0, count - missed.length)].map(shuffleOptions);
  }

  const trackPool = all.filter((q) => q.track === track);
  const regionPool =
    regionId === 'mix' ? trackPool : trackPool.filter((q) => q.regionId === regionId);

  const selected: Question[] = [];
  const usedIds = new Set<string>();

  const pushFrom = (candidates: Question[], limit = count) => {
    for (const q of shuffle(candidates)) {
      if (selected.length >= limit) break;
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        selected.push(q);
      }
    }
  };

  if (difficultySelection === 'progressif') {
    // One question from each difficulty tier 1 → 2 → 3 → 4 → 5
    for (const tier of [1, 2, 3, 4, 5] as DifficultyId[]) {
      if (selected.length >= count) break;
      const targetLen = selected.length + 1;
      pushFrom(
        regionPool.filter((q) => q.difficulty === tier && !seenSet.has(q.id)),
        targetLen
      );
      if (selected.length < targetLen) {
        pushFrom(
          regionPool.filter((q) => q.difficulty === tier),
          targetLen
        );
      }
    }
    if (selected.length < count) {
      pushFrom(regionPool.filter((q) => !seenSet.has(q.id)));
    }
    if (selected.length < count) {
      pushFrom(regionPool);
    }
    return selected.sort((a, b) => a.difficulty - b.difficulty).map(shuffleOptions);
  }

  const targetDiff = difficultySelection;

  // 1. Unseen matching exact difficulty in this region
  pushFrom(regionPool.filter((q) => q.difficulty === targetDiff && !seenSet.has(q.id)));

  // 2. Unseen within +-1 difficulty
  if (selected.length < count) {
    pushFrom(
      regionPool.filter(
        (q) => Math.abs(q.difficulty - targetDiff) === 1 && !seenSet.has(q.id)
      )
    );
  }

  // 3. Any unseen in region
  if (selected.length < count) {
    pushFrom(regionPool.filter((q) => !seenSet.has(q.id)));
  }

  // 4. All matching difficulty in region
  if (selected.length < count) {
    pushFrom(regionPool.filter((q) => q.difficulty === targetDiff));
  }

  // 5. Fallback to region then track pool
  if (selected.length < count) {
    pushFrom(regionPool);
  }
  if (selected.length < count) {
    pushFrom(trackPool);
  }

  return selected.sort((a, b) => a.difficulty - b.difficulty).map(shuffleOptions);
}

export function getQuestionBankStats() {
  const all = getAllQuestions();
  const custom = loadCustomQuestions();
  const byRegion: Record<RegionId, {jeune: number; adulte: number; total: number}> = {
    ancien: {jeune: 0, adulte: 0, total: 0},
    prophetes: {jeune: 0, adulte: 0, total: 0},
    evangiles: {jeune: 0, adulte: 0, total: 0},
    apotres: {jeune: 0, adulte: 0, total: 0},
  };

  let jeune = 0;
  let adulte = 0;
  for (const q of all) {
    if (q.track === 'jeune') jeune += 1;
    else adulte += 1;
    byRegion[q.regionId][q.track] += 1;
    byRegion[q.regionId].total += 1;
  }

  return {
    total: all.length,
    builtin: BUILTIN_QUESTIONS.length,
    custom: custom.length,
    targetGoal: 2000,
    jeune,
    adulte,
    byRegion,
  };
}
