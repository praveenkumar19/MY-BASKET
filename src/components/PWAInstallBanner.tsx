import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallBannerProps {
  compact?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#242424] border border-[#3A3A3A]">
        <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#FFF21A]/35 text-[#FFF21A] flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">Installed as App</div>
          <p className="text-xs text-[#A3A3A3] mt-0.5">
            My Basket is running in standalone mode on this device.
          </p>
        </div>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#242424] border border-[#FFF21A]/40">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">Install My Basket</div>
          <p className="text-xs text-[#A3A3A3] mt-0.5">
            Add to your home screen for fast offline market trips.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void install()}
          className="shrink-0 h-11 px-4 rounded-xl bg-[#FFF21A] text-[#171717] text-xs font-bold flex items-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Install App</span>
        </button>
      </div>
    );
  }

  if (isIOS) {
    return (
      <>
        <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#242424] border border-[#3A3A3A]">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white">Install on iPhone or iPad</div>
            <p className="text-xs text-[#A3A3A3] mt-0.5">
              Use Safari Share menu to add My Basket to your home screen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="shrink-0 h-10 px-3.5 rounded-xl bg-[#A66BFF] text-[#171717] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            How to Install
          </button>
        </div>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/75 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Install on iPhone or iPad"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#242424] border border-[#3A3A3A] rounded-3xl p-6 animate-pop-in"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-bold text-lg text-white">
                  Add to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-[#A3A3A3] leading-relaxed list-decimal list-inside">
                <li>Tap the <strong className="text-white">Share</strong> button in Safari.</li>
                <li>Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.</li>
                <li>Tap <strong className="text-white">Add</strong> to launch My Basket like an app.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-11 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (compact) return null;

  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#242424] border border-[#3A3A3A]">
      <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#3A3A3A] text-[#A66BFF] flex items-center justify-center shrink-0">
        <Smartphone className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-white">Installable Web App</div>
        <p className="text-xs text-[#A3A3A3] mt-0.5 leading-relaxed">
          Open your browser menu and choose <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong> for offline use.
        </p>
      </div>
    </div>
  );
};
