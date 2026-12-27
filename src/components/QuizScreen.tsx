import React, {useCallback, useEffect, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Music,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  getRegionById,
  GUEST_QUESTION_LIMIT,
  TIMER_SECONDS_BY_TRACK,
} from '../data/regions';
import {audioEngine} from '../services/audio';
import type {ActiveQuizContext, Question} from '../types/revayah';

interface QuizScreenProps {
  quiz: ActiveQuizContext;
  guestAlreadyAnswered: number;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onCompleteRound: (
    answers: Array<{question: Question; selectedIndex: number; isCorrect: boolean}>
  ) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizScreen: React.FC<QuizScreenProps> = ({
  quiz,
  guestAlreadyAnswered,
  musicEnabled,
  onToggleMusic,
  onCompleteRound,
  onExit,
}) => {
  const timerDuration = TIMER_SECONDS_BY_TRACK[quiz.track];

  const [index, setIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [validated, setValidated] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timerDuration);
  const [answers, setAnswers] = useState<
    Array<{question: Question; selectedIndex: number; isCorrect: boolean}>
  >([]);
  const [confirmExit, setConfirmExit] = useState(false);

  const total = quiz.questions.length;
  const current = quiz.questions[index];
  const isCorrect = validated && !timedOut && selectedIndex === current.correctIndex;
  const regionLabel =
    quiz.regionId === 'mix'
      ? 'Session découverte'
      : quiz.regionId === 'review'
        ? 'Révision des erreurs'
        : getRegionById(quiz.regionId).name;

  const handleTimeUp = useCallback(() => {
    setValidated(true);
    setTimedOut(true);
    audioEngine.playTimeUp();
    setAnswers((prev) => [...prev, {question: current, selectedIndex: -1, isCorrect: false}]);
  }, [current]);

  // Countdown tick per second (paused while exit dialog is open or after validation)
  useEffect(() => {
    if (validated || confirmExit) return;

    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }

    const timerId = window.setTimeout(() => {
      const next = timeLeft - 1;
      setTimeLeft(next);
      if (next > 0 && next <= 5) {
        audioEngine.playTick(next <= 3);
      }
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [timeLeft, validated, confirmExit, handleTimeUp]);

  const handleValidate = () => {
    if (selectedIndex === null || validated) return;
    const ok = selectedIndex === current.correctIndex;
    setValidated(true);
    setTimedOut(false);
    if (ok) {
      audioEngine.playCorrect();
    } else {
      audioEngine.playWrong();
    }
    setAnswers((prev) => [...prev, {question: current, selectedIndex, isCorrect: ok}]);
  };

  const handleNext = () => {
    if (!validated) return;
    audioEngine.playClick();

    if (index + 1 >= total) {
      onCompleteRound(answers);
      return;
    }

    setIndex((i) => i + 1);
    setSelectedIndex(null);
    setValidated(false);
    setTimedOut(false);
    setTimeLeft(timerDuration);
  };

  const progressPct = Math.round(((index + (validated ? 1 : 0)) / total) * 100);
  const timerPct = Math.max(0, Math.min(100, (timeLeft / timerDuration) * 100));
  const isLowTime = !validated && timeLeft <= 5;
  const isMidTime = !validated && timeLeft > 5 && timeLeft <= Math.ceil(timerDuration / 2);
  const guestCurrentNumber = guestAlreadyAnswered + index + 1;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-5 sm:px-6 lg:py-8">
      {/* Compact Game Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setConfirmExit(true)}
          aria-label="Quitter la partie"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#131318] text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
        >
          <X size={18} />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-xs font-medium text-zinc-400">
            {regionLabel}
            {!quiz.isGuest && quiz.regionId !== 'review' && ` · Niveau ${quiz.level}`}
            {' · '}
            {quiz.difficultySelection === 'progressif'
              ? 'Progressif (1→5)'
              : DIFFICULTY_LABELS[quiz.difficultySelection]}
            {' · '}
            {quiz.track === 'jeune' ? 'Jeune' : 'Adulte'}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-white tabular-nums">
            Question {index + 1} / {total}
            {quiz.isGuest && (
              <span className="ml-2 text-xs font-normal text-amber-400">
                (Essai {Math.min(guestCurrentNumber, GUEST_QUESTION_LIMIT)}/{GUEST_QUESTION_LIMIT})
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Couper la musique' : 'Activer la musique'}
          aria-pressed={musicEnabled}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            musicEnabled
              ? 'border-amber-400/45 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
              : 'border-white/10 bg-[#131318] text-zinc-500 hover:border-white/25 hover:text-zinc-300'
          }`}
        >
          {musicEnabled ? <Music size={17} /> : <VolumeX size={17} />}
        </button>
      </div>

      {/* Round Progress Bar */}
      <div className="mt-4 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-[width] duration-300"
            style={{width: `${progressPct}%`}}
          />
        </div>
        <span className="w-9 text-right text-[11px] font-medium text-orange-400 tabular-nums">
          {progressPct}%
        </span>
      </div>

      {/* Inline Exit Confirmation */}
      {confirmExit && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-500/35 bg-[#19150E] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-amber-100">
            Quitter cette partie maintenant ? Le chrono est en pause et la série ne sera pas enregistrée.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="min-h-[40px] rounded-xl bg-white/10 px-4 text-xs font-medium text-white hover:bg-white/15"
            >
              Continuer
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[40px] rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-500"
            >
              Quitter
            </button>
          </div>
        </div>
      )}

      {/* Question Card */}
      <section
        key={current.id}
        className="mt-5 flex-1 rounded-3xl border border-white/10 bg-[#131318] p-5 sm:p-8 animate-fade-in-up"
      >
        {/* Metadata + Countdown Timer Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-400">
            <span className="font-medium text-orange-400">
              {DIFFICULTY_LABELS[current.difficulty]}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden truncate sm:inline">Une seule bonne réponse</span>
          </div>

          <div
            aria-live="polite"
            className={`flex shrink-0 items-center gap-1.5 text-sm font-bold tabular-nums transition-colors ${
              validated
                ? timedOut
                  ? 'text-red-400'
                  : 'text-zinc-400'
                : isLowTime
                  ? 'text-red-400'
                  : isMidTime
                    ? 'text-orange-400'
                    : 'text-amber-300'
            }`}
          >
            <Clock size={15} className="shrink-0" />
            <span>{timedOut ? '0 s' : `${timeLeft} s`}</span>
          </div>
        </div>

        {/* Countdown Drain Bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
              validated
                ? timedOut
                  ? 'bg-red-500'
                  : 'bg-zinc-600'
                : isLowTime
                  ? 'bg-red-500'
                  : isMidTime
                    ? 'bg-orange-500'
                    : 'bg-amber-400'
            }`}
            style={{width: `${timerPct}%`}}
          />
        </div>

        <h2 className="mt-5 text-lg font-semibold leading-snug text-white sm:text-xl sm:leading-relaxed text-balance">
          {current.question}
        </h2>

        {/* Four Options */}
        <div className="mt-6 space-y-3">
          {current.options.map((opt, optIdx) => {
            const isSelected = selectedIndex === optIdx;
            const isRightAnswer = optIdx === current.correctIndex;

            let optionStyle =
              'border-white/10 bg-[#0C0C10] text-zinc-200 hover:border-orange-500/50 hover:bg-[#17171E]';

            if (!validated && isSelected) {
              optionStyle = 'border-orange-500 bg-orange-500/15 text-white';
            } else if (validated && isRightAnswer) {
              optionStyle = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
            } else if (validated && isSelected && !isRightAnswer) {
              optionStyle = 'border-red-500/70 bg-red-500/15 text-red-100';
            } else if (validated) {
              optionStyle = 'border-white/6 bg-[#0C0C10] text-zinc-500';
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={validated}
                onClick={() => {
                  audioEngine.playClick();
                  setSelectedIndex(optIdx);
                }}
                className={`flex min-h-[56px] w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all active:scale-[0.99] disabled:cursor-default ${optionStyle}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    validated && isRightAnswer
                      ? 'bg-emerald-500 text-[#0A0A0C]'
                      : validated && isSelected && !isRightAnswer
                        ? 'bg-red-500 text-white'
                        : isSelected
                          ? 'bg-orange-500 text-white'
                          : 'bg-white/8 text-zinc-300'
                  }`}
                >
                  {OPTION_LETTERS[optIdx]}
                </span>

                <span className="flex-1 text-sm font-medium leading-snug sm:text-[15px]">
                  {opt}
                </span>

                {validated && isRightAnswer && (
                  <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
                )}
                {validated && isSelected && !isRightAnswer && (
                  <XCircle size={20} className="shrink-0 text-red-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Post-Validation Feedback, Explanation & Bible Reference */}
        {validated && (
          <div
            role="status"
            className={`mt-6 rounded-2xl border p-5 animate-fade-in-up ${
              isCorrect
                ? 'border-emerald-500/35 bg-emerald-500/10'
                : 'border-red-500/35 bg-red-500/10'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isCorrect ? (
                <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
              ) : timedOut ? (
                <Clock size={20} className="shrink-0 text-red-400" />
              ) : (
                <XCircle size={20} className="shrink-0 text-red-400" />
              )}
              <p
                className={`text-sm font-bold ${
                  isCorrect ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {isCorrect
                  ? 'Bonne réponse !'
                  : timedOut
                    ? `Temps écoulé (${timerDuration} s)`
                    : 'Réponse incorrecte'}
              </p>
            </div>

            {!isCorrect && (
              <p className="mt-2.5 text-sm text-zinc-100">
                Bonne réponse :{' '}
                <strong className="text-emerald-300">
                  {current.options[current.correctIndex]}
                </strong>
              </p>
            )}

            <p className="mt-2.5 text-sm leading-relaxed text-zinc-200">
              {current.explanation}
            </p>

            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-amber-300">
              <BookOpen size={14} className="shrink-0" />
              <span>Référence biblique : {current.reference}</span>
            </div>
          </div>
        )}
      </section>

      {/* Primary Action Button */}
      <div className="mt-5 pb-safe">
        {!validated ? (
          <button
            type="button"
            disabled={selectedIndex === null}
            onClick={handleValidate}
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 px-6 text-sm font-bold text-white shadow-lg shadow-orange-950/40 transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Valider ma réponse
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 text-sm font-bold text-[#0A0A0C] shadow-lg shadow-amber-950/30 transition-all hover:brightness-105 active:scale-[0.99]"
          >
            <span>{index + 1 >= total ? 'Voir mes résultats' : 'Question suivante'}</span>
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    </div>
  );
};
