import React, {useEffect, useState} from 'react';
import {APP_MOTTO} from '../data/regions';
import {RevayahLogo} from './RevayahLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({onFinish}) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = Date.now();
    const duration = 1800;

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onFinish, 180);
      }
    }, 40);

    return () => window.clearInterval(timer);
  }, [onFinish]);

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#0A0A0C] px-6 text-center">
      {/* Subtle warm radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(249,115,22,0.14),rgba(220,38,38,0.05)_36%,transparent_68%)]"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center animate-scale-in">
        <div className="rounded-3xl border border-amber-500/20 bg-[#131318]/90 p-5 shadow-2xl shadow-orange-950/30">
          <RevayahLogo size={88} />
        </div>

        <h1 className="font-display mt-8 text-4xl font-bold tracking-[0.18em] text-white sm:text-5xl">
          REVAYAH
        </h1>
        <p className="mt-2 text-xs font-semibold tracking-[0.3em] text-orange-400">
          QUIZ BIBLIQUE
        </p>

        <p className="mt-6 max-w-xs text-sm leading-relaxed text-zinc-400 text-balance">
          {APP_MOTTO}
        </p>

        {/* Smooth loading progress bar */}
        <div className="mt-10 w-56">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-[transform] duration-100 ease-out origin-left"
              style={{transform: `scaleX(${progress / 100})`}}
            />
          </div>
          <p className="mt-3 text-xs text-zinc-500 tabular-nums">
            Préparation des Écritures · {progress} %
          </p>
        </div>

        <button
          type="button"
          onClick={onFinish}
          className="mt-8 min-h-[40px] px-4 py-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-200 whitespace-nowrap"
        >
          Passer l’introduction
        </button>
      </div>
    </div>
  );
};
