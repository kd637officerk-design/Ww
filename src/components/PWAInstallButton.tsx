import React, { useState } from 'react';
import { Download, X, Smartphone, Monitor, Check } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'icon' | 'pill';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'icon' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'pill' ? (
        <button
          onClick={handleClick}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold shadow transition"
        >
          <Download className="w-4 h-4" />
          <span>Install / Download App</span>
        </button>
      ) : (
        <button
          onClick={handleClick}
          className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-amber-400 transition shrink-0"
          title="Install / Download App"
          aria-label="Install or download Diario app"
        >
          <Download className="w-5 h-5" />
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#191614] border border-[#3b342e] rounded-3xl p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Install / Download Diario</h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs text-neutral-300">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Smartphone className="w-4 h-4 text-amber-400" />
                  <span>Install on iPhone / iPad (Safari)</span>
                </div>
                <p>1. Tap the <strong>Share</strong> button in the Safari toolbar.</p>
                <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-neutral-300">
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    <Monitor className="w-4 h-4 text-amber-400" />
                    <span>Install as Desktop / Android App</span>
                  </div>
                  <p>1. Open the app in its own tab (outside preview iframe if viewing inside AI Studio).</p>
                  <p>2. Click the <strong>Install</strong> icon in your browser address bar, or open the browser menu (⋮) → <strong>Install Diario</strong> / <strong>Add to Home screen</strong>.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-emerald-300">
                    <Check className="w-4 h-4" />
                    <span>Offline Mode Ready</span>
                  </div>
                  <p className="text-neutral-300">
                    Once installed, Diario works offline and stores your notes, photos, and videos locally on your device.
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-black shadow-lg">
      <span className="h-2 w-2 rounded-full bg-black animate-pulse" />
      <span>Offline Mode — Local Storage Active</span>
    </div>
  );
};
