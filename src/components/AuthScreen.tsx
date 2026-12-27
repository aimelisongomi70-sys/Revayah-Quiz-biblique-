import React, {useState} from 'react';
import {ArrowRight, Check, Eye, EyeOff, Lock, Mail, User, WifiOff} from 'lucide-react';
import {AVATARS, HERO_BANNER_SRC} from '../data/avatars';
import {APP_MOTTO, CREATOR_EMAIL, CREATOR_NAME, GUEST_QUESTION_LIMIT} from '../data/regions';
import {loginUser, registerUser} from '../services/storage';
import type {TrackId, UserAccount} from '../types/revayah';
import {AvatarDisplay} from './AvatarDisplay';
import {RevayahLogo} from './RevayahLogo';

type AuthMode = 'login' | 'register';

interface AuthScreenProps {
  initialMode?: AuthMode;
  guestQuestionsUsed: number;
  guestLimitBanner?: boolean;
  onAuthenticated: (user: UserAccount) => void;
  onPlayGuest: (track: TrackId) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  initialMode = 'login',
  guestQuestionsUsed,
  guestLimitBanner = false,
  onAuthenticated,
  onPlayGuest,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarId, setAvatarId] = useState('david');
  const [preferredTrack, setPreferredTrack] = useState<TrackId>('jeune');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const guestRemaining = Math.max(0, GUEST_QUESTION_LIMIT - guestQuestionsUsed);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await loginUser({email, password});
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onAuthenticated(res.user);
      } else {
        if (password !== confirmPassword) {
          setError('Les mots de passe ne correspondent pas.');
          return;
        }
        const res = await registerUser({
          username,
          email,
          password,
          avatarId,
          initialTrack: preferredTrack,
        });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onAuthenticated(res.user);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-[#0A0A0C] lg:grid-cols-12">
      {/* Left atmospheric brand showcase (desktop split) */}
      <div className="relative hidden overflow-hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src={HERO_BANNER_SRC}
          alt="Bible ouverte sur pierre sombre dans une lumière dorée"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#0A0A0C] via-[#0A0A0C]/80 to-[#0A0A0C]/35"
        />

        <div className="relative z-10 flex items-center gap-3.5">
          <RevayahLogo size={48} />
          <div>
            <p className="font-display text-xl font-bold tracking-[0.14em] text-white">
              REVAYAH
            </p>
            <p className="text-[11px] font-semibold tracking-[0.26em] text-orange-400">
              QUIZ BIBLIQUE
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <h2 className="font-display text-3xl font-bold leading-snug text-white text-balance xl:text-4xl">
            {APP_MOTTO}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-300">
            Explorez quatre grandes régions bibliques, progressez niveau par niveau avec des explications et références fiables, et jouez hors connexion à tout moment.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-300">
            <span>2 parcours : Jeune &amp; Adulte</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>4 régions · 40 niveaux</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span className="inline-flex items-center gap-1.5">
              <WifiOff size={13} className="text-amber-400" />
              Mode hors connexion
            </span>
          </div>
        </div>
      </div>

      {/* Right auth form column */}
      <div className="flex flex-col items-center justify-center px-5 py-8 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile brand header */}
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <RevayahLogo size={56} />
            <h1 className="font-display mt-3 text-2xl font-bold tracking-[0.16em] text-white">
              REVAYAH
            </h1>
            <p className="mt-1 text-[11px] font-semibold tracking-[0.26em] text-orange-400">
              QUIZ BIBLIQUE
            </p>
          </div>

          {guestLimitBanner && (
            <div className="mb-6 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-100">
              <p className="font-semibold text-amber-300">
                Vos {GUEST_QUESTION_LIMIT} questions gratuites sont terminées
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-100/85">
                Créez votre compte gratuit ou connectez-vous pour sauvegarder votre progression, débloquer les 40 niveaux et jouer hors connexion.
              </p>
            </div>
          )}

          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 sm:p-8 shadow-2xl">
            {/* Segmented mode switcher */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#0A0A0C] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Créer un compte
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-username" className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Nom d’utilisateur
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                    />
                    <input
                      id="auth-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Ex. Nathan, Sarah..."
                      className="h-12 w-full rounded-xl border border-white/10 bg-[#0A0A0C] pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Adresse e-mail
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@domaine.com"
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#0A0A0C] pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#0A0A0C] pl-10 pr-12 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-confirm"
                      className="mb-1.5 block text-xs font-medium text-zinc-300"
                    >
                      Confirmation du mot de passe
                    </label>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                      />
                      <input
                        id="auth-confirm"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-12 w-full rounded-xl border border-white/10 bg-[#0A0A0C] pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Preferred Track */}
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Parcours de départ
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['jeune', 'adulte'] as TrackId[]).map((track) => (
                        <button
                          key={track}
                          type="button"
                          onClick={() => setPreferredTrack(track)}
                          className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            preferredTrack === track
                              ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                              : 'border-white/10 bg-[#0A0A0C] text-zinc-400 hover:border-white/25'
                          }`}
                        >
                          {track === 'jeune' ? 'Parcours Jeune' : 'Parcours Adulte'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Avatar Picker */}
                  <div>
                    <span className="mb-2 block text-xs font-medium text-zinc-300">
                      Choisissez votre avatar
                    </span>
                    <div className="grid grid-cols-4 gap-2.5">
                      {AVATARS.map((av) => {
                        const selected = avatarId === av.id;
                        return (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setAvatarId(av.id)}
                            className={`relative flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors ${
                              selected
                                ? 'border-amber-400 bg-amber-500/10'
                                : 'border-white/5 bg-[#0A0A0C] hover:border-white/20'
                            }`}
                          >
                            <AvatarDisplay avatarId={av.id} size="sm" highlighted={selected} />
                            <span className="w-full truncate text-center text-[11px] font-medium text-zinc-300">
                              {av.name}
                            </span>
                            {selected && (
                              <span
                                aria-hidden="true"
                                className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[#0A0A0C]"
                              >
                                <Check size={10} strokeWidth={3} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-6 text-sm font-semibold text-white shadow-lg shadow-orange-950/40 transition-transform hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Patientez...'
                    : mode === 'login'
                      ? 'Se connecter'
                      : 'Créer mon profil'}
                </span>
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Guest access */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex flex-col items-center text-center">
                <p className="text-xs text-zinc-400">
                  {guestRemaining > 0
                    ? `Ou découvrez le jeu sans compte (${guestRemaining} question${guestRemaining > 1 ? 's' : ''} gratuite${guestRemaining > 1 ? 's' : ''} restante${guestRemaining > 1 ? 's' : ''}).`
                    : 'Vos 10 questions gratuites d’essai ont été utilisées.'}
                </p>
                {guestRemaining > 0 && (
                  <button
                    type="button"
                    onClick={() => onPlayGuest(preferredTrack)}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-amber-400/50 hover:bg-white/10"
                  >
                    Jouer comme invité
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-zinc-500">
            100 % gratuit · Données conservées localement sur votre appareil pour jouer hors connexion.
          </p>
          <p className="mt-2 text-center text-[11px] text-zinc-400">
            Créé par <span className="font-medium text-zinc-200">{CREATOR_NAME}</span> ·{' '}
            <a
              href={`mailto:${CREATOR_EMAIL}`}
              className="text-orange-400 transition-colors hover:text-amber-300"
            >
              {CREATOR_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
