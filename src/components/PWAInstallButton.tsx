import React, {useState} from 'react';
import {Download, X, Share} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({variant = 'compact'}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return variant === 'card' ? (
      <button
        type="button"
        onClick={() => void install()}
        className="flex w-full min-h-[48px] items-center justify-between rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-left text-sm font-medium text-orange-200 transition-colors hover:bg-orange-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        <span className="flex items-center gap-3">
          <Download size={18} className="text-orange-400 shrink-0" />
          <span>Installer REVAYAH sur cet appareil</span>
        </span>
        <span className="text-xs font-semibold text-orange-400 whitespace-nowrap shrink-0">
          Installer
        </span>
      </button>
    ) : (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/15 px-4 py-2 text-xs font-semibold text-orange-200 transition-colors hover:bg-orange-500/25 whitespace-nowrap shrink-0"
      >
        <Download size={15} />
        Installer l’app
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'card'
              ? 'flex w-full min-h-[48px] items-center justify-between rounded-xl border border-white/10 bg-[#1B1B22] px-4 py-3 text-left text-sm font-medium text-zinc-200 transition-colors hover:border-orange-500/40'
              : 'inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 whitespace-nowrap shrink-0'
          }
        >
          <span className="flex items-center gap-2.5">
            <Share size={15} className="text-amber-400" />
            Installer sur iPhone / iPad
          </span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#131318] p-6 shadow-2xl animate-scale-in">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-base font-semibold text-white">
                  Installer sur l’écran d’accueil
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                1. Touchez le bouton <strong className="text-white">Partager</strong> dans Safari.
                <br />
                2. Faites défiler puis choisissez{' '}
                <strong className="text-white">Sur l’écran d’accueil</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 transition-colors"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
