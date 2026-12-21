import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide when already launched as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) return;
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="安裝 Save Money or Save Monkey 到桌面或主畫面"
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary-container text-on-primary-container border border-sage-primary/60 hover:bg-primary-container/80 active:translate-y-0.5 transition-all text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">install_mobile</span>
        <span>安裝 App</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-sm rounded-2xl bg-card-surface border-2 border-light-wood p-6 shadow-2xl flex flex-col gap-4 animate-toast-in">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  install_mobile
                </span>
                <h3 id="pwa-guide-title" className="font-headline text-lg font-bold text-on-surface">
                  安裝為桌面／手機 App
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="關閉安裝說明"
                className="w-8 h-8 rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-on-surface-variant flex flex-col gap-2 list-decimal list-inside">
                <li>點擊 Safari 底部工具列的「分享」圖示。</li>
                <li>往下捲動並點選「加入主畫面」。</li>
                <li>點擊右上角「新增」，即可從主畫面開啟全螢幕 App！</li>
              </ol>
            ) : (
              <div className="text-sm text-on-surface-variant flex flex-col gap-2">
                <p>若瀏覽器尚未自動彈出安裝視窗，可依裝置進行以下操作：</p>
                <ul className="list-disc list-inside flex flex-col gap-1.5">
                  <li>電腦版 Chrome / Edge：點擊網址列右側的「安裝」圖示，或從右上角選單選擇「安裝應用程式」。</li>
                  <li>手機版瀏覽器：開啟選單並選擇「加入主畫面」或「安裝應用程式」。</li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-sm font-semibold hover:opacity-95 cursor-pointer"
            >
              我知道了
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
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-honey-gold text-on-honey-gold border border-secondary px-3.5 py-2 text-xs font-semibold shadow-lg"
    >
      <span className="material-symbols-outlined text-sm" aria-hidden="true">cloud_off</span>
      <span>離線模式中・已載入本機快取資料</span>
    </div>
  );
};
