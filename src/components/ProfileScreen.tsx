import React, {useState} from 'react';
import {
  Award,
  BookOpen,
  Check,
  Flame,
  Pencil,
  Sprout,
  Star,
  UserPlus,
} from 'lucide-react';
import {AVATARS, getAvatarById} from '../data/avatars';
import {BADGES} from '../data/regions';
import {getCombinedStats} from '../services/storage';
import type {BadgeId, GuestState, UserAccount} from '../types/revayah';
import {AvatarDisplay} from './AvatarDisplay';

interface ProfileScreenProps {
  user: UserAccount | null;
  guest: GuestState;
  initialFocus?: 'profile' | 'rewards';
  onChangeAvatar: (avatarId: string) => void;
  onUpdateUsername: (username: string) => void;
  onRequestAuth: () => void;
}

const BADGE_ICONS = {
  seedling: Sprout,
  book: BookOpen,
  flame: Flame,
  award: Award,
  star: Star,
};

function getBadgeProgress(user: UserAccount | null, id: BadgeId): {current: number; target: number; label: string} {
  if (!user) return {current: 0, target: 1, label: 'Créez un compte'};
  const stats = getCombinedStats(user);
  switch (id) {
    case 'debutant':
      return {current: Math.min(1, stats.gamesPlayed), target: 1, label: `${Math.min(1, stats.gamesPlayed)} / 1 partie`};
    case 'connaissance':
      return {current: Math.min(25, stats.correctAnswers), target: 25, label: `${Math.min(25, stats.correctAnswers)} / 25 bonnes réponses`};
    case 'perseverance':
      return {current: Math.min(10, stats.gamesPlayed), target: 10, label: `${Math.min(10, stats.gamesPlayed)} / 10 parties · ${stats.points} / 500 pts`};
    case 'excellence':
      return {current: Math.min(1, stats.perfectRounds), target: 1, label: `${Math.min(1, stats.perfectRounds)} / 1 sans-faute`};
    case 'expert':
      return {current: Math.min(1, stats.expertLevelsCompleted), target: 1, label: `${stats.expertLevelsCompleted} niveau Expert · ${stats.accuracy} %`};
  }
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  guest,
  initialFocus = 'profile',
  onChangeAvatar,
  onUpdateUsername,
  onRequestAuth,
}) => {
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(user?.username ?? '');
  const [nameError, setNameError] = useState<string | null>(null);

  const activeAvatarId = user ? user.avatarId : guest.avatarId;
  const activeAvatar = getAvatarById(activeAvatarId);
  const stats = user ? getCombinedStats(user) : null;
  const earnedSet = new Set<BadgeId>(user ? user.badges : []);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed.length < 2) {
      setNameError('Le nom doit contenir au moins 2 caractères.');
      return;
    }
    onUpdateUsername(trimmed);
    setNameError(null);
    setEditingName(false);
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          {initialFocus === 'rewards' ? 'Mes récompenses' : 'Mon profil'}
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Avatar personnel, progression générale et badges bibliques obtenus.
        </p>
      </div>

      {/* Identity Card */}
      <section className="rounded-3xl border border-white/10 bg-[#131318] p-6 sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <div className="relative">
            <AvatarDisplay avatarId={activeAvatarId} size="xl" highlighted={Boolean(user)} />
            <button
              type="button"
              onClick={() => setEditingAvatar((v) => !v)}
              aria-label="Modifier mon avatar"
              className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-orange-600 text-white shadow-md transition-colors hover:bg-orange-500"
            >
              <Pencil size={15} />
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left">
            {user && editingName ? (
              <form onSubmit={handleSaveName} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={32}
                  aria-label="Nouveau nom d’utilisateur"
                  className="h-10 rounded-xl border border-orange-500/60 bg-[#0A0A0C] px-3.5 text-sm font-medium text-white focus:outline-none"
                />
                <div className="flex items-center justify-center gap-2 sm:justify-start">
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-orange-600 px-4 text-xs font-semibold text-white hover:bg-orange-500"
                  >
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(user.username);
                      setNameError(null);
                      setEditingName(false);
                    }}
                    className="min-h-[40px] rounded-xl bg-white/10 px-3 text-xs font-medium text-zinc-200 hover:bg-white/15"
                  >
                    Annuler
                  </button>
                </div>
                {nameError && <p className="text-xs text-red-400">{nameError}</p>}
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <h2 className="text-2xl font-bold text-white">
                  {user ? user.username : 'Mode invité'}
                </h2>
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(user.username);
                      setEditingName(true);
                    }}
                    aria-label="Modifier mon nom d’utilisateur"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <Pencil size={14} />
                  </button>
                )}
              </div>
            )}

            <p className="mt-1 text-xs text-zinc-400">
              Avatar : {activeAvatar.name} ({activeAvatar.subtitle})
              {user && ` · ${user.email}`}
            </p>

            {user && stats ? (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm sm:justify-start">
                  <span className="font-semibold text-amber-400 tabular-nums">
                    Niveau {stats.playerLevel}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="font-semibold text-white tabular-nums">
                    {stats.points} pts
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="text-zinc-300 tabular-nums">
                    {stats.overallProgress} % du jeu terminé
                  </span>
                </div>

                {/* Level Progress Bar */}
                <div className="mt-4 max-w-md mx-auto sm:mx-0">
                  <div className="mb-1 flex justify-between text-[11px] text-zinc-400 tabular-nums">
                    <span>Progression vers le niveau {stats.playerLevel + 1}</span>
                    <span>{stats.points} / {stats.nextLevelPoints} pts</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-[width] duration-300"
                      style={{width: `${stats.currentLevelProgress}%`}}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={onRequestAuth}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-orange-600 px-5 text-xs font-semibold text-white hover:bg-orange-500 transition-colors"
                >
                  <UserPlus size={15} />
                  Créer un compte pour sauvegarder mon profil
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Inline Avatar Picker */}
        {editingAvatar && (
          <div className="mt-7 border-t border-white/10 pt-6 animate-fade-in-up">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Choisir un nouvel avatar</h3>
              <button
                type="button"
                onClick={() => setEditingAvatar(false)}
                className="text-xs font-medium text-zinc-400 hover:text-white"
              >
                Terminer
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATARS.map((av) => {
                const selected = av.id === activeAvatarId;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onChangeAvatar(av.id)}
                    className={`relative flex flex-col items-center gap-2 rounded-2xl border p-3.5 transition-colors ${
                      selected
                        ? 'border-amber-400 bg-amber-500/12'
                        : 'border-white/8 bg-[#0A0A0C] hover:border-white/25'
                    }`}
                  >
                    <AvatarDisplay avatarId={av.id} size="md" highlighted={selected} />
                    <div className="text-center">
                      <p className="text-xs font-semibold text-white">{av.name}</p>
                      <p className="text-[11px] text-zinc-400">{av.subtitle}</p>
                    </div>
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[#0A0A0C]"
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Numeric Summary */}
        {user && stats && (
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/8 pt-6 sm:grid-cols-4">
            <div>
              <p className="text-2xl font-bold text-white tabular-nums">{stats.gamesPlayed}</p>
              <p className="mt-1 text-xs text-zinc-400">Parties jouées</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-400 tabular-nums">
                {stats.correctAnswers}
              </p>
              <p className="mt-1 text-xs text-zinc-400">Bonnes réponses</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-400 tabular-nums">{stats.accuracy} %</p>
              <p className="mt-1 text-xs text-zinc-400">Pourcentage de réussite</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-400 tabular-nums">
                {user.badges.length} / {BADGES.length}
              </p>
              <p className="mt-1 text-xs text-zinc-400">Badges obtenus</p>
            </div>
          </div>
        )}
      </section>

      {/* Badges & Récompenses */}
      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-xl font-bold text-white">Badges et récompenses</h2>
          <span className="text-xs text-amber-400 tabular-nums">
            {earnedSet.size} / {BADGES.length} débloqué{earnedSet.size > 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {BADGES.map((badge) => {
            const Icon = BADGE_ICONS[badge.icon];
            const earned = earnedSet.has(badge.id);
            const prog = getBadgeProgress(user, badge.id);
            const pct = Math.min(100, Math.round((prog.current / prog.target) * 100));

            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 transition-colors ${
                  earned
                    ? 'border-amber-500/45 bg-gradient-to-br from-[#1F1A0F] to-[#131318]'
                    : 'border-white/8 bg-[#131318]'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      earned
                        ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40'
                        : 'bg-white/6 text-zinc-500'
                    }`}
                  >
                    <Icon size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`text-sm font-semibold ${earned ? 'text-amber-200' : 'text-white'}`}>
                        {badge.name}
                      </h3>
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap ${
                          earned ? 'text-amber-400' : 'text-zinc-500'
                        }`}
                      >
                        {earned ? 'Obtenu' : 'Verrouillé'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {badge.description}
                    </p>
                    <p className="mt-2 text-[11px] text-zinc-500">
                      Objectif : {badge.criterion}
                    </p>

                    <div className="mt-3">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            earned ? 'bg-amber-400' : 'bg-orange-500/70'
                          }`}
                          style={{width: `${earned ? 100 : pct}%`}}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
                        {earned ? 'Accompli' : prog.label}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
