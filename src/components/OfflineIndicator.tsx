import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[76px] md:bottom-5 left-1/2 -translate-x-1/2 z-40 px-3.5 py-2 rounded-xl bg-[#303030] border border-[#FFF21A]/50 text-xs font-medium text-white shadow-xl flex items-center gap-2 whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FFF21A]" />
      <span>Offline mode — saved locally</span>
    </div>
  );
};
