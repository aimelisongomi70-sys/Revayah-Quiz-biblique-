import React from 'react';
import {
  BookOpen,
  ChevronRight,
  Crown,
  Flame,
  Play,
  RotateCcw,
  ScrollText,
  Settings,
  Trophy,
  User,
} from 'lucide-react';
import {HERO_BANNER_SRC} from '../data/avatars';
import {getVerseOfTheDay} from '../data/dailyVerses';
import {APP_MOTTO, GUEST_QUESTION_LIMIT, REGIONS} from '../data/regions';
import {getCombinedStats} from '../services/storage';
import type {GuestState, RegionId, ScreenId, TrackId, UserAccount} from '../types/revayah';
import {AvatarDisplay} from './AvatarDisplay';
import {PWAInstallButton} from './PWAInstallButton';
import {RevayahLogo} from './RevayahLogo';

interface HomeScreenProps {
  user: UserAccount | null;
  guest: GuestState;
  activeTrack: TrackId;
  onTrackChange: (track: TrackId) => void;
  onQuickPlay: () => void;
  onStartReview: () => void;
  onOpenRegion: (regionId: RegionId) => void;
  onNavigate: (screen: ScreenId) => void;
  onRequestAuth: () => void;
}

const REGION_ICONS = {
  scroll: ScrollText,
  crown: Crown,
  book: BookOpen,
  flame: Flame,
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  guest,
  activeTrack,
  onTrackChange,
  onQuickPlay,
  onStartReview,
  onOpenRegion,
  onNavigate,
  onRequestAuth,
}) => {
  const isGuest = !user;
  const stats = user ? getCombinedStats(user) : null;
  const displayName = user ? user.username : 'Invité';
  const displayAvatar = user ? user.avatarId : guest.avatarId;
  const displayPoints = user ? stats!.points : guest.points;
  const trackProgress = user ? user.tracks[activeTrack] : null;
  const guestRemaining = Math.max(0, GUEST_QUESTION_LIMIT - guest.questionsAnswered);
  const wrongCount = user?.wrongQuestionIds?.length ?? 0;
  const verse = getVerseOfTheDay();

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Hero Banner with Atmospheric Background */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#131318]">
        <img
          src={HERO_BANNER_SRC}
          alt="Bible ouverte sur pierre sombre"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C]/95 via-[#0A0A0C]/82 to-[#0A0A0C]/45"
        />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
          <div className="max-w-xl">
            <div className="flex items-center gap-4">
              <AvatarDisplay avatarId={displayAvatar} size="lg" highlighted={!isGuest} />
              <div>
                <p className="text-xs font-medium text-orange-400">
                  {isGuest
                    ? 'Session découverte'
                    : `Niveau ${stats!.playerLevel} · ${user.badges.length} badge${user.badges.length > 1 ? 's' : ''}`}
                </p>
                <h1 className="mt-0.5 text-2xl font-bold text-white sm:text-3xl">
                  Bienvenue, {displayName}
                </h1>
                <p className="mt-1 text-xs text-zinc-300 tabular-nums">
                  {displayPoints} points cumulés
                  {isGuest && ` · ${guestRemaining} question${guestRemaining > 1 ? 's' : ''} gratuite${guestRemaining > 1 ? 's' : ''}`}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5 text-sm text-zinc-300">
              <RevayahLogo size={24} className="shrink-0" />
              <p className="text-balance">{APP_MOTTO}</p>
            </div>

            {/* Track Switcher */}
            <div className="mt-6">
              <span className="mb-2 block text-xs font-medium text-zinc-400">
                Choisir votre parcours
              </span>
              <div className="inline-flex rounded-xl bg-black/55 p-1 ring-1 ring-white/10">
                <button
                  type="button"
                  onClick={() => onTrackChange('jeune')}
                  className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap sm:px-5 sm:text-sm ${
                    activeTrack === 'jeune'
                      ? 'bg-orange-600 text-white shadow'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  Parcours Jeune
                </button>
                <button
                  type="button"
                  onClick={() => onTrackChange('adulte')}
                  className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap sm:px-5 sm:text-sm ${
                    activeTrack === 'adulte'
                      ? 'bg-red-600 text-white shadow'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  Parcours Adulte
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
            <button
              type="button"
              onClick={onQuickPlay}
              className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-8 py-3.5 text-base font-bold text-white shadow-xl shadow-orange-950/50 transition-transform hover:brightness-110 active:scale-[0.98] whitespace-nowrap"
            >
              <Play size={18} fill="currentColor" />
              JOUER
            </button>

            {isGuest && (
              <button
                type="button"
                onClick={onRequestAuth}
                className="min-h-[44px] rounded-xl border border-white/15 bg-black/40 px-5 py-2.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-black/65 whitespace-nowrap"
              >
                Créer un compte gratuit
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Install PWA prompt if applicable on mobile */}
      <div className="lg:hidden">
        <PWAInstallButton variant="card" />
      </div>

      {/* Verse of the Day + Review Missed Questions */}
      <section className={`grid grid-cols-1 gap-4 ${wrongCount > 0 ? 'lg:grid-cols-3' : ''}`}>
        <div
          className={`rounded-2xl border border-amber-500/20 bg-gradient-to-br from-[#191610] to-[#131318] p-5 sm:p-6 ${
            wrongCount > 0 ? 'lg:col-span-2' : ''
          }`}
        >
          <p className="text-xs font-semibold text-amber-400">Verset du jour</p>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-100 sm:text-base text-balance">
            « {verse.text} »
          </p>
          <p className="mt-2 text-xs font-medium text-zinc-400">{verse.reference}</p>
        </div>

        {wrongCount > 0 && (
          <button
            type="button"
            onClick={onStartReview}
            className="flex flex-col justify-between rounded-2xl border border-orange-500/35 bg-[#191412] p-5 text-left transition-colors hover:border-orange-400 hover:bg-[#201916]"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                <RotateCcw size={18} />
              </span>
              <h2 className="mt-3 text-sm font-semibold text-white">
                Réviser mes erreurs
              </h2>
              <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                {wrongCount} question{wrongCount > 1 ? 's' : ''} à consolider pour mieux mémoriser la Parole.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-orange-400">
              Lancer une révision
              <ChevronRight size={14} />
            </span>
          </button>
        )}
      </section>

      {/* Quick Access Actions */}
      <section aria-label="Accès rapides" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="group flex min-h-[72px] items-center justify-between rounded-2xl border border-white/8 bg-[#131318] p-5 text-left transition-colors hover:border-orange-500/40 hover:bg-[#191920]"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/12 text-orange-400">
              <User size={20} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Mon profil</h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                {user ? `${stats!.accuracy} % de réussite` : 'Avatar et progression'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="group flex min-h-[72px] items-center justify-between rounded-2xl border border-white/8 bg-[#131318] p-5 text-left transition-colors hover:border-amber-500/40 hover:bg-[#191920]"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/12 text-amber-400">
              <Trophy size={20} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Mes récompenses</h2>
              <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                {user ? `${user.badges.length} / 5 badges obtenus` : '5 badges à débloquer'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="group flex min-h-[72px] items-center justify-between rounded-2xl border border-white/8 bg-[#131318] p-5 text-left transition-colors hover:border-white/25 hover:bg-[#191920]"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/8 text-zinc-300">
              <Settings size={20} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Paramètres</h2>
              <p className="mt-0.5 text-xs text-zinc-400">Son, packs et hors ligne</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
        </button>
      </section>

      {/* Four Regions Overview */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Les quatre régions bibliques
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Progression active : {activeTrack === 'jeune' ? 'Parcours Jeune' : 'Parcours Adulte'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('levels')}
            className="min-h-[40px] text-xs font-semibold text-orange-400 transition-colors hover:text-orange-300 whitespace-nowrap"
          >
            Voir tous les niveaux
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {REGIONS.map((region) => {
            const Icon = REGION_ICONS[region.icon];
            const rp = trackProgress ? trackProgress.regions[region.id] : null;
            const completed = rp ? rp.completedLevels.length : 0;
            const unlocked = rp ? rp.unlockedLevel : 1;
            const pct = Math.round((completed / 10) * 100);

            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onOpenRegion(region.id)}
                className="group flex flex-col justify-between rounded-2xl border border-white/8 bg-[#131318] p-5 text-left transition-colors hover:border-orange-500/40 hover:bg-[#18181F]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/6"
                      style={{color: region.accentHex}}
                    >
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-white">{region.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {region.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={18}
                    className="mt-1 shrink-0 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400"
                  />
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-400 tabular-nums">
                    <span>
                      {isGuest
                        ? 'Accès invité · Essai 10 questions'
                        : `Niveau ${unlocked} / 10 disponible`}
                    </span>
                    <span className="font-medium text-zinc-200">{completed} / 10 terminés</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${region.accentHex}, #FACC15)`,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
