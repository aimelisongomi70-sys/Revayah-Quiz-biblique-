import React from 'react';
import {Clock, UserPlus} from 'lucide-react';
import {DIFFICULTY_LABELS, getRegionById, REGIONS} from '../data/regions';
import {getCombinedStats} from '../services/storage';
import type {GuestState, TrackId, UserAccount} from '../types/revayah';

interface StatsScreenProps {
  user: UserAccount | null;
  guest: GuestState;
  onRequestAuth: () => void;
}

const ProgressRing: React.FC<{percent: number; color: string; label: string; sub: string}> = ({
  percent,
  color,
  label,
  sub,
}) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, percent)) / 100);

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-white tabular-nums">
          {percent} %
        </span>
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">{sub}</p>
      </div>
    </div>
  );
};

function formatPlayedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export const StatsScreen: React.FC<StatsScreenProps> = ({user, guest, onRequestAuth}) => {
  const stats = user ? getCombinedStats(user) : null;
  const totalLevelsPerTrack = REGIONS.length * 10;
  const history = user?.history ?? [];

  const renderTrackCard = (track: TrackId) => {
    if (!user) return null;
    const t = user.tracks[track];
    const completed = Object.values(t.regions).reduce(
      (sum, r) => sum + r.completedLevels.length,
      0
    );
    const pct = Math.round((completed / totalLevelsPerTrack) * 100);
    const acc = t.questionsAnswered > 0 ? Math.round((t.correctAnswers / t.questionsAnswered) * 100) : 0;
    const color = track === 'jeune' ? '#F97316' : '#DC2626';

    return (
      <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
        <ProgressRing
          percent={pct}
          color={color}
          label={track === 'jeune' ? 'Parcours Jeune' : 'Parcours Adulte'}
          sub={`${completed} / ${totalLevelsPerTrack} niveaux terminés`}
        />

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/8 pt-5 text-xs">
          <div>
            <p className="text-lg font-bold text-white tabular-nums">{t.points}</p>
            <p className="mt-0.5 text-zinc-400">Points</p>
          </div>
          <div>
            <p className="text-lg font-bold text-emerald-400 tabular-nums">{acc} %</p>
            <p className="mt-0.5 text-zinc-400">Réussite</p>
          </div>
          <div>
            <p className="text-lg font-bold text-zinc-200 tabular-nums">{t.gamesPlayed}</p>
            <p className="mt-0.5 text-zinc-400">Parties</p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-white/8 pt-4">
          {REGIONS.map((reg) => {
            const done = t.regions[reg.id].completedLevels.length;
            const regPct = Math.round((done / 10) * 100);
            return (
              <div key={reg.id}>
                <div className="mb-1 flex justify-between text-xs text-zinc-400 tabular-nums">
                  <span>{reg.shortName}</span>
                  <span>{done} / 10</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{width: `${regPct}%`, backgroundColor: color}}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (!user || !stats) {
    const guestAcc =
      guest.questionsAnswered > 0
        ? Math.round((guest.correctAnswers / guest.questionsAnswered) * 100)
        : 0;
    return (
      <div className="space-y-6 animate-fade-in-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Statistiques
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Suivez votre évolution et vos progrès dans les deux parcours.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <p className="text-2xl font-bold text-white tabular-nums">{guest.questionsAnswered}</p>
              <p className="mt-1 text-xs text-zinc-400">Questions répondues</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-400 tabular-nums">{guest.correctAnswers}</p>
              <p className="mt-1 text-xs text-zinc-400">Bonnes réponses</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-400 tabular-nums">{guest.wrongAnswers}</p>
              <p className="mt-1 text-xs text-zinc-400">Mauvaises réponses</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-400 tabular-nums">{guestAcc} %</p>
              <p className="mt-1 text-xs text-zinc-400">Réussite</p>
            </div>
          </div>

          <div className="mt-8 border-t border-white/8 pt-6 text-center sm:text-left">
            <p className="text-sm text-zinc-300">
              Connectez-vous ou créez un compte gratuit pour débloquer l’historique complet, les statistiques par parcours et la sauvegarde hors connexion permanente.
            </p>
            <button
              type="button"
              onClick={onRequestAuth}
              className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-500 transition-colors"
            >
              <UserPlus size={16} />
              Créer un compte
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Statistiques personnelles
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Vue d’ensemble de vos résultats, progression par parcours et historique des parties.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/8 bg-[#131318] p-5">
          <p className="text-xs text-zinc-400">Total des parties</p>
          <p className="mt-2 text-3xl font-bold text-white tabular-nums">{stats.gamesPlayed}</p>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#131318] p-5">
          <p className="text-xs text-zinc-400">Questions répondues</p>
          <p className="mt-2 text-3xl font-bold text-white tabular-nums">{stats.questionsAnswered}</p>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#131318] p-5">
          <p className="text-xs text-zinc-400">Pourcentage de réussite</p>
          <p className="mt-2 text-3xl font-bold text-amber-400 tabular-nums">{stats.accuracy} %</p>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#131318] p-5">
          <p className="text-xs text-zinc-400">Points accumulés</p>
          <p className="mt-2 text-3xl font-bold text-orange-400 tabular-nums">{stats.points}</p>
        </div>
      </section>

      {/* Secondary Row */}
      <section className="grid grid-cols-3 gap-4 rounded-2xl border border-white/8 bg-[#131318] p-5 sm:p-6">
        <div>
          <p className="text-xs text-zinc-400">Bonnes réponses</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400 tabular-nums">
            {stats.correctAnswers}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Mauvaises réponses</p>
          <p className="mt-1.5 text-2xl font-bold text-red-400 tabular-nums">
            {stats.wrongAnswers}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Niveaux terminés</p>
          <p className="mt-1.5 text-2xl font-bold text-white tabular-nums">
            {stats.totalLevelsCompleted} / {stats.totalLevelsAvailable}
          </p>
        </div>
      </section>

      {/* Comparison by Track */}
      <section>
        <h2 className="font-display mb-4 text-xl font-bold text-white">
          Progression par parcours
        </h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {renderTrackCard('jeune')}
          {renderTrackCard('adulte')}
        </div>
      </section>

      {/* Historique des parties */}
      <section className="rounded-3xl border border-white/10 bg-[#131318] p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-white">
            Historique des parties
          </h2>
          <span className="text-xs text-zinc-400 tabular-nums">
            {history.length} enregistrée{history.length > 1 ? 's' : ''}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Clock size={26} className="text-zinc-600" />
            <p className="mt-2.5 text-sm text-zinc-400">
              Aucune partie jouée pour le moment. Lancez un niveau pour voir votre historique ici.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/8">
            {history.slice(0, 15).map((entry) => {
              const title =
                entry.regionId === 'review'
                  ? 'Révision des erreurs'
                  : entry.regionId === 'mix'
                    ? 'Découverte'
                    : `${getRegionById(entry.regionId).shortName} · Niveau ${entry.level}`;
              const diffLabel =
                entry.difficultySelection === 'progressif'
                  ? 'Progressif'
                  : DIFFICULTY_LABELS[entry.difficultySelection];

              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{title}</p>
                    <p className="text-xs text-zinc-400">
                      {entry.track === 'jeune' ? 'Jeune' : 'Adulte'}
                      {' · '}
                      {diffLabel}
                      {' · '}
                      {formatPlayedDate(entry.playedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs tabular-nums">
                    <span className="font-semibold text-white">
                      {entry.correctCount}/{entry.totalQuestions} ({entry.percentage} %)
                    </span>
                    <span className="font-semibold text-amber-400">
                      +{entry.pointsEarned} pts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
