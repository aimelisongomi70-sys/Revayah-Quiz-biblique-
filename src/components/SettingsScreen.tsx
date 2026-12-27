import React, {useRef, useState} from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  LogOut,
  Mail,
  Music,
  RotateCcw,
  Trash2,
  Upload,
  User,
  Volume2,
  WifiOff,
} from 'lucide-react';
import {
  clearCustomQuestions,
  getAllQuestions,
  getQuestionBankStats,
  importCustomQuestions,
} from '../data/questions';
import {APP_MOTTO, CREATOR_EMAIL, CREATOR_NAME, REGIONS} from '../data/regions';
import {exportUserBackupJson} from '../services/storage';
import type {UserAccount, UserSettings} from '../types/revayah';
import {PWAInstallButton} from './PWAInstallButton';
import {RevayahLogo} from './RevayahLogo';

interface SettingsScreenProps {
  user: UserAccount | null;
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onOpenAvatarEditor: () => void;
  onResetProgress: () => void;
  onLogout: () => void;
  onRequestAuth: () => void;
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  label: string;
  onChange: () => void;
}> = ({checked, label, onChange}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
      checked ? 'bg-orange-600' : 'bg-white/15'
    }`}
  >
    <span
      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  user,
  settings,
  onUpdateSettings,
  onOpenAvatarEditor,
  onResetProgress,
  onLogout,
  onRequestAuth,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [notifNotice, setNotifNotice] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [packNotice, setPackNotice] = useState<{ok: boolean; text: string} | null>(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [, forceBankRefresh] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bankStats = getQuestionBankStats();
  const goalPct = Math.min(100, Math.round((bankStats.total / bankStats.targetGoal) * 100));

  const handleToggleNotifications = async () => {
    setNotifNotice(null);
    if (settings.notificationsEnabled) {
      onUpdateSettings({...settings, notificationsEnabled: false});
      return;
    }

    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          onUpdateSettings({...settings, notificationsEnabled: true});
          setNotifNotice('Rappels quotidiens activés.');
        } else {
          setNotifNotice('Permission de notification refusée par le navigateur.');
        }
      } catch {
        onUpdateSettings({...settings, notificationsEnabled: true});
      }
      return;
    }

    onUpdateSettings({...settings, notificationsEnabled: true});
  };

  const handleExportAccount = () => {
    if (!user) return;
    const json = exportUserBackupJson(user);
    const blob = new Blob([json], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revayah-sauvegarde-${user.username.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice('Sauvegarde JSON téléchargée sur votre appareil.');
    window.setTimeout(() => setExportNotice(null), 4000);
  };

  const handleExportQuestionBank = () => {
    const payload = {
      app: 'REVAYAH – Quiz Biblique',
      exportedAt: new Date().toISOString(),
      questions: getAllQuestions(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revayah-banque-${bankStats.total}-questions.json`;
    a.click();
    URL.revokeObjectURL(url);
    setPackNotice({
      ok: true,
      text: `Banque exportée (${bankStats.total} questions au format JSON).`,
    });
  };

  const handleImportPack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const res = importCustomQuestions(text);
      if (!res.ok) {
        setPackNotice({ok: false, text: res.error ?? 'Échec de l’import.'});
        return;
      }
      forceBankRefresh((n) => n + 1);
      setPackNotice({
        ok: true,
        text: `${res.added} question${res.added > 1 ? 's' : ''} ajoutée${res.added > 1 ? 's' : ''} hors connexion (${res.skipped} ignorée${res.skipped > 1 ? 's' : ''} ou déjà présente${res.skipped > 1 ? 's' : ''}).`,
      });
    } catch {
      setPackNotice({ok: false, text: 'Impossible de lire le fichier sélectionné.'});
    }
  };

  const handleClearCustom = () => {
    clearCustomQuestions();
    forceBankRefresh((n) => n + 1);
    setPackNotice({ok: true, text: 'Questions importées supprimées. La banque intégrée reste intacte.'});
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Paramètres
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Audio, notifications, banque de questions hors connexion et informations sur l’application.
        </p>
      </div>

      {/* Audio & Notifications */}
      <section className="divide-y divide-white/8 rounded-3xl border border-white/10 bg-[#131318] px-5 sm:px-6">
        <div className="flex min-h-[68px] items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3.5">
            <Volume2 size={19} className="shrink-0 text-orange-400" />
            <div>
              <p className="text-sm font-medium text-white">Effets sonores</p>
              <p className="text-xs text-zinc-400">Sons lors des réponses et récompenses</p>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.soundEnabled}
            label="Activer ou désactiver les effets sonores"
            onChange={() =>
              onUpdateSettings({...settings, soundEnabled: !settings.soundEnabled})
            }
          />
        </div>

        <div className="flex min-h-[68px] items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3.5">
            <Music size={19} className="shrink-0 text-amber-400" />
            <div>
              <p className="text-sm font-medium text-white">Petite musique douce</p>
              <p className="text-xs text-zinc-400">Mélodie contemplative en boucle hors connexion</p>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.musicEnabled}
            label="Activer ou désactiver la musique"
            onChange={() =>
              onUpdateSettings({...settings, musicEnabled: !settings.musicEnabled})
            }
          />
        </div>

        <div className="py-4">
          <div className="flex min-h-[52px] items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Bell size={19} className="shrink-0 text-zinc-300" />
              <div>
                <p className="text-sm font-medium text-white">Notifications de rappel</p>
                <p className="text-xs text-zinc-400">Encouragement quotidien à méditer</p>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.notificationsEnabled}
              label="Régler les notifications"
              onChange={() => void handleToggleNotifications()}
            />
          </div>
          {notifNotice && (
            <p className="mt-2 pl-8 text-xs text-amber-300">{notifNotice}</p>
          )}
        </div>
      </section>

      {/* Question Bank Manager (Scalable to 2,000+ Offline) */}
      <section className="rounded-3xl border border-white/10 bg-[#131318] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Database size={19} className="shrink-0 text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Banque de questions hors connexion
              </h2>
              <p className="text-xs text-zinc-400 tabular-nums">
                {bankStats.total} intégrées · Objectif global : {bankStats.targetGoal} questions
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-amber-400 tabular-nums">
            {goalPct} %
          </span>
        </div>

        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-[width] duration-300"
            style={{width: `${goalPct}%`}}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
          {REGIONS.map((reg) => {
            const count = bankStats.byRegion[reg.id];
            return (
              <div key={reg.id} className="rounded-xl bg-[#0A0A0C] p-3">
                <p className="truncate font-medium text-zinc-300">{reg.shortName}</p>
                <p className="mt-1 text-base font-bold text-white tabular-nums">{count.total}</p>
                <p className="text-[11px] text-zinc-500 tabular-nums">
                  J:{count.jeune} · A:{count.adulte}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportPack(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/12 px-4 text-xs font-semibold text-orange-200 transition-colors hover:bg-orange-500/20"
          >
            <Upload size={15} />
            Importer un pack JSON
          </button>
          <button
            type="button"
            onClick={handleExportQuestionBank}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0A0A0C] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25"
          >
            <Download size={15} />
            Exporter la banque JSON
          </button>
        </div>

        {bankStats.custom > 0 && (
          <button
            type="button"
            onClick={handleClearCustom}
            className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 text-xs text-zinc-400 hover:text-red-300"
          >
            <Trash2 size={13} />
            Retirer les {bankStats.custom} questions importées
          </button>
        )}

        {packNotice && (
          <p className={`mt-3 text-xs font-medium ${packNotice.ok ? 'text-emerald-400' : 'text-red-300'}`}>
            {packNotice.text}
          </p>
        )}
      </section>

      {/* Account & Offline Actions */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-[#131318] p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-white">Compte et stockage local</h2>

        <PWAInstallButton variant="card" />

        <button
          type="button"
          onClick={onOpenAvatarEditor}
          className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0C] px-4 py-3 text-sm font-medium text-white transition-colors hover:border-orange-500/40"
        >
          <span>Modifier mon profil et mon avatar</span>
          <span className="text-xs text-orange-400">Ouvrir</span>
        </button>

        {user && (
          <>
            <button
              type="button"
              onClick={handleExportAccount}
              className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0C] px-4 py-3 text-sm font-medium text-white transition-colors hover:border-white/25"
            >
              <span className="flex items-center gap-2.5">
                <Download size={16} className="text-amber-400" />
                Exporter ma progression (JSON)
              </span>
              <span className="text-xs text-zinc-400">Local</span>
            </button>

            {exportNotice && (
              <p className="text-xs text-emerald-400">{exportNotice}</p>
            )}

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0C] px-4 py-3 text-sm font-medium text-zinc-300 transition-colors hover:border-red-500/40 hover:text-red-300"
              >
                <span className="flex items-center gap-2.5">
                  <RotateCcw size={16} />
                  Réinitialiser ma progression
                </span>
              </button>
            ) : (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4">
                <p className="text-xs font-medium text-red-100">
                  Êtes-vous sûr de vouloir effacer tous vos niveaux débloqués, votre historique, vos points et badges ?
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[40px] flex-1 rounded-lg bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/15"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] flex-1 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {user ? (
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/20"
          >
            <LogOut size={16} />
            Se déconnecter
          </button>
        ) : (
          <button
            type="button"
            onClick={onRequestAuth}
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-orange-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-500"
          >
            Se connecter / Créer un compte
          </button>
        )}
      </section>

      {/* About App & Android / TinyDB Reference */}
      <section className="rounded-3xl border border-white/10 bg-[#131318] p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <RevayahLogo size={44} />
          <div>
            <h2 className="font-display text-base font-bold tracking-[0.12em] text-white">
              REVAYAH – QUIZ BIBLIQUE
            </h2>
            <p className="text-xs text-zinc-400">{APP_MOTTO}</p>
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-zinc-400">
          <WifiOff size={14} className="mt-0.5 shrink-0 text-amber-400" />
          <span>
            <strong className="text-zinc-200">Mode hors connexion intégré :</strong> votre profil, votre avatar, votre historique, vos scores, vos niveaux et la banque de questions sont conservés localement sur votre appareil et restent accessibles sans Internet.
          </span>
        </p>

        <div className="mt-4 rounded-2xl border border-white/8 bg-[#0A0A0C] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-white">
            <User size={14} className="shrink-0 text-amber-400" />
            <span>Créateur : {CREATOR_NAME}</span>
          </p>
          <a
            href={`mailto:${CREATOR_EMAIL}`}
            className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-orange-400 transition-colors hover:text-amber-300"
          >
            <Mail size={14} className="shrink-0" />
            <span>{CREATOR_EMAIL}</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setShowBlueprint((v) => !v)}
          className="mt-4 flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0C] px-4 text-xs font-semibold text-zinc-200 hover:border-white/25"
        >
          <span>Guide Android &amp; structure locale (TinyDB)</span>
          {showBlueprint ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {showBlueprint && (
          <div className="mt-3 space-y-3 rounded-xl bg-[#0A0A0C] p-4 text-xs leading-relaxed text-zinc-400">
            <p>
              <strong className="text-zinc-200">Installer sur Android dès maintenant :</strong> ouvrez l’application dans Chrome Android puis choisissez « Installer l’application » ou le menu ⋮ → « Ajouter à l’écran d’accueil ».
            </p>
            <p>
              <strong className="text-zinc-200">Correspondance des clés locales (stockage / TinyDB) :</strong>
            </p>
            <ul className="list-disc space-y-1 pl-5 text-[11px] text-zinc-400">
              <li><code>revayah_accounts_v1</code> — Comptes, profils, avatars, badges et progression par parcours</li>
              <li><code>revayah_active_user_id_v1</code> — Session active hors connexion</li>
              <li><code>revayah_guest_state_v1</code> — Compteur strict des 10 questions gratuites invité</li>
              <li><code>revayah_custom_questions_v1</code> — Packs JSON de questions additionnelles importés</li>
            </ul>
          </div>
        )}
      </section>
    </div>
  );
};
