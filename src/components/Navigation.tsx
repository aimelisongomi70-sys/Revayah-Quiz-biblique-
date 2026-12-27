import React from 'react';
import {BarChart3, Compass, Home, Settings, Trophy, User} from 'lucide-react';
import type {ScreenId} from '../types/revayah';
import {AvatarDisplay} from './AvatarDisplay';
import {PWAInstallButton} from './PWAInstallButton';
import {RevayahLogo} from './RevayahLogo';

interface NavigationShellProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  username: string;
  avatarId: string;
  points: number;
  isGuest: boolean;
  hideChrome?: boolean;
  children: React.ReactNode;
}

const DESKTOP_NAV: Array<{id: ScreenId; label: string; icon: typeof Home}> = [
  {id: 'home', label: 'Accueil', icon: Home},
  {id: 'levels', label: 'Niveaux', icon: Compass},
  {id: 'stats', label: 'Statistiques', icon: BarChart3},
  {id: 'rewards', label: 'Récompenses', icon: Trophy},
  {id: 'profile', label: 'Mon profil', icon: User},
  {id: 'settings', label: 'Paramètres', icon: Settings},
];

const MOBILE_TABS: Array<{id: ScreenId; label: string; icon: typeof Home}> = [
  {id: 'home', label: 'Accueil', icon: Home},
  {id: 'levels', label: 'Niveaux', icon: Compass},
  {id: 'stats', label: 'Stats', icon: BarChart3},
  {id: 'profile', label: 'Profil', icon: User},
];

export const NavigationShell: React.FC<NavigationShellProps> = ({
  currentScreen,
  onNavigate,
  username,
  avatarId,
  points,
  isGuest,
  hideChrome = false,
  children,
}) => {
  if (hideChrome) {
    return <main className="min-h-screen w-full bg-[#0A0A0C]">{children}</main>;
  }

  return (
    <div className="min-h-screen w-full bg-[#0A0A0C] text-[#F5F5F7] lg:flex">
      {/* Desktop Left Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-white/8 lg:bg-[#0F0F14] lg:p-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left focus-visible:outline-none"
        >
          <RevayahLogo size={40} />
          <div className="min-w-0">
            <span className="font-display block text-lg font-bold tracking-[0.14em] text-white">
              REVAYAH
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.22em] text-orange-400">
              QUIZ BIBLIQUE
            </span>
          </div>
        </button>

        <nav aria-label="Navigation principale" className="mt-10 flex-1 space-y-1.5">
          {DESKTOP_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              currentScreen === item.id ||
              (item.id === 'rewards' && currentScreen === 'rewards');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-orange-500/15 text-orange-300'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 space-y-4 border-t border-white/8 pt-5">
          <PWAInstallButton variant="compact" />

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/5"
          >
            <AvatarDisplay avatarId={avatarId} size="sm" highlighted={!isGuest} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{username}</p>
              <p className="text-xs text-amber-400 tabular-nums">{points} pts</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-1 flex-col">
        {/* Compact Mobile Top Header (52px) */}
        <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-white/8 bg-[#0A0A0C]/92 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <RevayahLogo size={28} />
            <span className="font-display text-sm font-bold tracking-[0.14em] text-white">
              REVAYAH
            </span>
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-semibold text-amber-400 tabular-nums">
              {points} pts
            </span>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Paramètres"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <Settings size={18} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
          {children}
        </main>

        {/* Mobile Bottom Thumb-Zone Tab Bar (64px) */}
        <nav
          aria-label="Navigation mobile"
          className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 items-center border-t border-white/10 bg-[#0F0F14]/95 px-2 pb-safe backdrop-blur-md lg:hidden"
        >
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              currentScreen === tab.id ||
              (tab.id === 'profile' && currentScreen === 'rewards');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                  active ? 'text-orange-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.3 : 1.8} />
                <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
