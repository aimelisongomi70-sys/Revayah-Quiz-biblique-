import React, {useState} from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Play,
  ScrollText,
  X,
} from 'lucide-react';
import {DIFFICULTY_LABELS, DIFFICULTY_POINTS, PASS_SCORE_REQUIRED, REGIONS} from '../data/regions';
import type {
  DifficultyId,
  DifficultySelection,
  LevelMeta,
  RegionId,
  TrackId,
  UserAccount,
} from '../types/revayah';

interface LevelsScreenProps {
  user: UserAccount | null;
  activeTrack: TrackId;
  selectedRegionId: RegionId;
  onSelectRegion: (regionId: RegionId) => void;
  onTrackChange: (track: TrackId) => void;
  onStartLevel: (regionId: RegionId, level: number, difficultySelection: DifficultySelection) => void;
  onRequestAuth: () => void;
}

const REGION_ICONS = {
  scroll: ScrollText,
  crown: Crown,
  book: BookOpen,
  flame: Flame,
};

const DIFF_IDS: DifficultyId[] = [1, 2, 3, 4, 5];

export const LevelsScreen: React.FC<LevelsScreenProps> = ({
  user,
  activeTrack,
  selectedRegionId,
  onSelectRegion,
  onTrackChange,
  onStartLevel,
  onRequestAuth,
}) => {
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [launchLevel, setLaunchLevel] = useState<LevelMeta | null>(null);

  const region = REGIONS.find((r) => r.id === selectedRegionId) ?? REGIONS[0];
  const progress = user ? user.tracks[activeTrack].regions[region.id] : null;
  const unlockedLevel = progress ? progress.unlockedLevel : 1;
  const completedSet = new Set<number>(progress ? progress.completedLevels : []);
  const bestScores = progress ? progress.bestScores : {};
  const diffMap = progress?.difficultyCompleted ?? {};

  const getPassedCountForLevel = (levelNum: number) =>
    DIFF_IDS.filter((d) => Boolean(diffMap[`${levelNum}-${d}`])).length;

  return (
    <div className="space-y-7 animate-fade-in-up">
      {/* Header & Track Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Sélection des niveaux
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            4 régions · 10 niveaux par région · 5 degrés de difficulté par niveau. Score requis : {PASS_SCORE_REQUIRED}/5.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#131318] p-1 ring-1 ring-white/10 self-start">
          <button
            type="button"
            onClick={() => {
              onTrackChange('jeune');
              setLockedNotice(null);
            }}
            className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTrack === 'jeune'
                ? 'bg-orange-600 text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Parcours Jeune
          </button>
          <button
            type="button"
            onClick={() => {
              onTrackChange('adulte');
              setLockedNotice(null);
            }}
            className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTrack === 'adulte'
                ? 'bg-red-600 text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Parcours Adulte
          </button>
        </div>
      </div>

      {/* 4 Regions Selector */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {REGIONS.map((reg) => {
          const Icon = REGION_ICONS[reg.icon];
          const active = reg.id === region.id;
          const rp = user ? user.tracks[activeTrack].regions[reg.id] : null;
          const doneCount = rp ? rp.completedLevels.length : 0;

          return (
            <button
              key={reg.id}
              type="button"
              onClick={() => {
                onSelectRegion(reg.id);
                setLockedNotice(null);
              }}
              className={`flex min-h-[76px] flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? 'border-orange-500/70 bg-orange-500/12'
                  : 'border-white/8 bg-[#131318] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon
                  size={18}
                  style={{color: active ? '#FB923C' : reg.accentHex}}
                />
                <span className="text-[11px] font-medium text-zinc-400 tabular-nums">
                  {doneCount}/10
                </span>
              </div>
              <span className="mt-3 text-sm font-semibold text-white">
                {reg.shortName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Inline Locked Notice */}
      {lockedNotice && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-200"
        >
          <span className="flex items-center gap-2">
            <Lock size={14} className="shrink-0 text-amber-400" />
            {lockedNotice}
          </span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            className="text-amber-300 underline-offset-2 hover:underline whitespace-nowrap"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Region Detail Heading */}
      <div className="flex flex-col gap-1 border-b border-white/8 pb-4 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-white">{region.name}</h2>
          <p className="mt-0.5 text-xs text-zinc-400">{region.description}</p>
        </div>
        <p className="text-xs text-zinc-400 tabular-nums">
          {completedSet.size} terminé{completedSet.size > 1 ? 's' : ''} · Niveau {unlockedLevel} débloqué
        </p>
      </div>

      {/* 10 Level Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {region.levels.map((lvl) => {
          const isCompleted = completedSet.has(lvl.level);
          const isUnlocked = user ? lvl.level <= unlockedLevel : lvl.level === 1;
          const isLocked = !isUnlocked;
          const best = bestScores[lvl.level];
          const passedDiffs = getPassedCountForLevel(lvl.level);

          return (
            <button
              key={lvl.level}
              type="button"
              aria-disabled={isLocked}
              onClick={() => {
                if (isLocked) {
                  if (!user) {
                    setLockedNotice(
                      'Créez un compte gratuit pour débloquer et sauvegarder tous les niveaux.'
                    );
                    onRequestAuth();
                  } else {
                    setLockedNotice(
                      `Le niveau ${lvl.level} est verrouillé. Terminez d’abord le niveau ${lvl.level - 1} avec au moins ${PASS_SCORE_REQUIRED}/5.`
                    );
                  }
                  return;
                }
                setLockedNotice(null);
                if (!user) {
                  onStartLevel(region.id, lvl.level, 'progressif');
                  return;
                }
                setLaunchLevel(lvl);
              }}
              className={`group flex min-h-[178px] flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                isCompleted
                  ? 'border-amber-500/40 bg-[#181611] hover:border-amber-400/70'
                  : isUnlocked
                    ? 'border-orange-500/45 bg-[#16141A] hover:border-orange-400 hover:-translate-y-0.5'
                    : 'cursor-not-allowed border-white/6 bg-[#101014] opacity-65 hover:border-white/15'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                    Niveau {lvl.level}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                      <CheckCircle2 size={15} />
                      Terminé
                    </span>
                  ) : isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400">
                      <Play size={13} fill="currentColor" />
                      Disponible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                      <Lock size={14} />
                      Verrouillé
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-sm font-semibold leading-snug text-white">
                  {lvl.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">{lvl.subtitle}</p>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-white/6 pt-3">
                {/* 5 Difficulty Degrees indicator */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-label={`${passedDiffs} degrés sur 5 validés`}>
                    {DIFF_IDS.map((d) => {
                      const done = Boolean(diffMap[`${lvl.level}-${d}`]);
                      return (
                        <span
                          key={d}
                          className={`h-1.5 w-3.5 rounded-full ${
                            done
                              ? 'bg-amber-400'
                              : isUnlocked
                                ? 'bg-white/15'
                                : 'bg-white/6'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <span className="text-[10px] text-zinc-500 tabular-nums">
                    {passedDiffs}/5 degrés
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{DIFFICULTY_LABELS[lvl.difficulty]}</span>
                  {typeof best === 'number' ? (
                    <span className="font-semibold text-amber-300 tabular-nums">
                      Meilleur : {best}/5
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-zinc-500">5 questions</span>
                  ) : (
                    <span className="text-zinc-600">Bientôt</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Difficulty Degree Picker Sheet for Unlocked Level */}
      {launchLevel && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setLaunchLevel(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="level-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl border border-white/12 bg-[#131318] p-6 shadow-2xl sm:rounded-3xl animate-scale-in"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-orange-400">
                  {region.shortName} · Niveau {launchLevel.level}
                </p>
                <h2 id="level-dialog-title" className="font-display mt-1 text-xl font-bold text-white">
                  {launchLevel.title}
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">{launchLevel.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLaunchLevel(null)}
                aria-label="Fermer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Recommended Progressive Mode (1 question of each difficulty 1 → 5) */}
            <button
              type="button"
              onClick={() => {
                const lvlNum = launchLevel.level;
                setLaunchLevel(null);
                onStartLevel(region.id, lvlNum, 'progressif');
              }}
              className="mt-5 flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-5 py-3.5 text-left text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.99]"
            >
              <div>
                <p className="text-sm font-bold">Mode progressif (recommandé)</p>
                <p className="text-[11px] text-white/90">
                  5 questions : de Très facile jusqu’à Expert
                </p>
              </div>
              <Play size={18} fill="currentColor" className="shrink-0" />
            </button>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-medium text-zinc-400">
                Ou choisir un degré de difficulté précis (5 questions)
              </p>
              <div className="space-y-2">
                {DIFF_IDS.map((d) => {
                  const passed = Boolean(diffMap[`${launchLevel.level}-${d}`]);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        const lvlNum = launchLevel.level;
                        setLaunchLevel(null);
                        onStartLevel(region.id, lvlNum, d);
                      }}
                      className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0C] px-4 py-2.5 text-left transition-colors hover:border-orange-500/50 hover:bg-[#191920]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/8 text-[11px] font-bold text-zinc-200 tabular-nums">
                          {d}
                        </span>
                        <span className="text-sm font-medium text-white">
                          {DIFFICULTY_LABELS[d]}
                        </span>
                      </span>
                      <span className="flex items-center gap-2.5 text-xs">
                        <span className="text-zinc-500 tabular-nums">
                          +{DIFFICULTY_POINTS[d]} pts/q
                        </span>
                        {passed && (
                          <Check size={16} className="text-amber-400" aria-label="Validé" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
