import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/usePWAInstall';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-amber-500/40 bg-[#1B160C]/95 px-4 py-2.5 text-xs font-medium text-amber-200 shadow-xl backdrop-blur-md lg:bottom-4 lg:left-auto lg:right-4"
    >
      <WifiOff size={15} className="shrink-0 text-amber-400" />
      <span>Mode hors connexion actif : votre progression reste sauvegardée localement.</span>
    </div>
  );
};
