import React, {useEffect} from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  LockOpen,
  RotateCcw,
  UserPlus,
  XCircle,
} from 'lucide-react';
import {BADGES, getRegionById, GUEST_QUESTION_LIMIT, PASS_SCORE_REQUIRED} from '../data/regions';
import {audioEngine} from '../services/audio';
import type {RegionId, RoundResult} from '../types/revayah';

interface ResultsScreenProps {
  result: RoundResult;
  onNextLevel: (regionId: RegionId, level: number) => void;
  onReplay: () => void;
  onBackToLevels: () => void;
  onRequestAuth: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  result,
  onNextLevel,
  onReplay,
  onBackToLevels,
  onRequestAuth,
}) => {
  useEffect(() => {
    if (result.newBadges.length > 0) {
      audioEngine.playBadge();
    } else if (result.levelPassed) {
      audioEngine.playVictory();
    }
  }, [result.levelPassed, result.newBadges.length]);

  const regionLabel =
    result.regionId === 'mix'
      ? 'Session découverte'
      : result.regionId === 'review'
        ? 'Révision des erreurs'
        : getRegionById(result.regionId).name;
  const canContinueGuest = result.isGuest && !result.guestLimitReached;
  const canGoNextLevel =
    !result.isGuest &&
    result.regionId !== 'mix' &&
    result.regionId !== 'review' &&
    result.levelPassed &&
    result.level < 10;

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
      {/* Main Score Summary */}
      <section className="rounded-3xl border border-white/10 bg-[#131318] p-6 text-center sm:p-9">
        <p className="text-xs font-medium text-orange-400">
          {regionLabel}
          {!result.isGuest && result.regionId !== 'review' && ` · Niveau ${result.level}`}
          {' · '}
          {result.track === 'jeune' ? 'Parcours Jeune' : 'Parcours Adulte'}
        </p>

        <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
          {result.percentage === 100
            ? 'Score parfait !'
            : result.levelPassed
              ? 'Niveau réussi !'
              : 'Belle tentative !'}
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          {result.isGuest
            ? result.guestLimitReached
              ? `Vous avez terminé vos ${GUEST_QUESTION_LIMIT} questions gratuites.`
              : `Encore 5 questions gratuites disponibles dans votre essai.`
            : result.levelPassed
              ? 'Votre progression a été sauvegardée automatiquement.'
              : `Obtenez au moins ${PASS_SCORE_REQUIRED}/5 pour débloquer le niveau suivant.`}
        </p>

        {/* Big Score Ring / Figure */}
        <div className="mx-auto mt-7 flex h-32 w-32 flex-col items-center justify-center rounded-full border-4 border-amber-400/70 bg-[#0A0A0C] shadow-lg shadow-amber-950/30">
          <span className="text-3xl font-bold text-white tabular-nums">
            {result.correctCount}/{result.totalQuestions}
          </span>
          <span className="mt-0.5 text-xs font-semibold text-amber-400 tabular-nums">
            {result.percentage} %
          </span>
        </div>

        {/* Breakdown Figures */}
        <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/8 pt-6">
          <div>
            <p className="text-xl font-bold text-emerald-400 tabular-nums">
              {result.correctCount}
            </p>
            <p className="mt-1 text-xs text-zinc-400">Bonnes réponses</p>
          </div>
          <div>
            <p className="text-xl font-bold text-red-400 tabular-nums">
              {result.wrongCount}
            </p>
            <p className="mt-1 text-xs text-zinc-400">Mauvaises réponses</p>
          </div>
          <div>
            <p className="text-xl font-bold text-amber-400 tabular-nums">
              +{result.pointsEarned}
            </p>
            <p className="mt-1 text-xs text-zinc-400">Points gagnés</p>
          </div>
        </div>

        {/* Unlocked next level highlight */}
        {result.unlockedNextLevel && (
          <div className="mt-6 flex items-center justify-center gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/12 px-4 py-3 text-sm font-semibold text-amber-200">
            <LockOpen size={18} className="text-amber-400 shrink-0" />
            <span>Niveau {result.unlockedNextLevel} débloqué dans cette région !</span>
          </div>
        )}

        {/* Newly earned badges */}
        {result.newBadges.length > 0 && (
          <div className="mt-4 space-y-2 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/15 to-orange-500/5 p-4 text-left">
            <p className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Award size={16} />
              Nouveau{result.newBadges.length > 1 ? 'x' : ''} badge
              {result.newBadges.length > 1 ? 's' : ''} débloqué
              {result.newBadges.length > 1 ? 's' : ''}
            </p>
            {result.newBadges.map((bid) => {
              const meta = BADGES.find((b) => b.id === bid);
              if (!meta) return null;
              return (
                <p key={bid} className="text-sm font-semibold text-white">
                  {meta.name} — <span className="font-normal text-zinc-300">{meta.description}</span>
                </p>
              );
            })}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="mt-8 space-y-3">
          {result.guestLimitReached ? (
            <button
              type="button"
              onClick={onRequestAuth}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-6 text-sm font-bold text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.99]"
            >
              <UserPlus size={18} />
              Créer un compte pour continuer
            </button>
          ) : canContinueGuest ? (
            <button
              type="button"
              onClick={onReplay}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 px-6 text-sm font-bold text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.99]"
            >
              <span>Jouer les 5 dernières questions gratuites</span>
              <ArrowRight size={17} />
            </button>
          ) : canGoNextLevel ? (
            <button
              type="button"
              onClick={() => onNextLevel(result.regionId as RegionId, result.level + 1)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-6 text-sm font-bold text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.99]"
            >
              <span>Passer au niveau {result.level + 1}</span>
              <ArrowRight size={17} />
            </button>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {!result.isGuest && (
              <button
                type="button"
                onClick={onReplay}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <RotateCcw size={16} />
                Rejouer ce niveau
              </button>
            )}
            <button
              type="button"
              onClick={onBackToLevels}
              className={`flex min-h-[48px] items-center justify-center rounded-xl border border-white/10 bg-[#0A0A0C] px-5 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white ${
                result.isGuest ? 'sm:col-span-2' : ''
              }`}
            >
              {result.isGuest ? 'Retour à l’accueil' : 'Continuer vers les niveaux'}
            </button>
          </div>
        </div>
      </section>

      {/* Review of Answered Questions */}
      <section className="rounded-3xl border border-white/10 bg-[#131318] p-6">
        <h2 className="text-base font-semibold text-white">Récapitulatif des réponses</h2>
        <div className="mt-4 divide-y divide-white/8">
          {result.answers.map((item, idx) => (
            <div key={item.question.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
              {item.isCorrect ? (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />
              ) : (
                <XCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-zinc-100">
                  {idx + 1}. {item.question.question}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {item.selectedIndex === -1 && (
                    <span className="text-red-300">Temps écoulé · </span>
                  )}
                  Bonne réponse :{' '}
                  <span className="text-emerald-300">
                    {item.question.options[item.question.correctIndex]}
                  </span>
                  {' · '}
                  <span className="text-amber-300">{item.question.reference}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
