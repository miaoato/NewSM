import React, { useState } from 'react';
import { PageView } from '../types/app';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentView: PageView;
  onNavigate: (view: PageView) => void;
  balance: number;
  panicMode: boolean;
  unlockedMonkeyCount: number;
  totalMonkeys: number;
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenBackup: () => void;
  claimableCount: number;
  coins: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  balance,
  panicMode,
  unlockedMonkeyCount,
  totalMonkeys,
  soundOn,
  onToggleSound,
  onOpenBackup,
  claimableCount,
  coins,
}) => {
  const [imgError, setImgError] = useState(false);

  const statusConfig = panicMode
    ? {
        label: '存款危機警告',
        cls: 'bg-error-container text-on-error-container',
      }
    : balance < 10000
      ? {
          label: '努力存錢中',
          cls: 'bg-secondary-container text-on-secondary-container',
        }
      : {
          label: '儲蓄穩健中',
          cls: 'bg-primary-container text-on-primary-container',
        };

  return (
    <header className="bg-card-surface rounded-2xl border border-outline-variant px-4 md:px-6 py-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
      {/* Brand Zone */}
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="flex items-center gap-3.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg cursor-pointer"
      >
        {!imgError ? (
          <img
            src="/src/assets/images/monkey_logo_1797478847717.jpg"
            alt="Save Money or Save Monkey 猴子圖示"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-12 h-12 rounded-full object-cover border-2 border-light-wood shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-secondary-container border-2 border-light-wood shrink-0 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">savings</span>
          </div>
        )}
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-base sm:text-lg md:text-xl font-bold text-on-surface tracking-tight sm:whitespace-nowrap leading-tight">
              Save Money or Save Monkey
            </h1>
            <span
              role="status"
              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap ${statusConfig.cls}`}
            >
              {statusConfig.label}
            </span>
          </div>
          <p className="text-xs md:text-sm text-on-surface-variant">
            守住錢包，還是放生猴子？
          </p>
        </div>
      </button>

      {/* Navigation & Actions Zone */}
      <nav
        className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 md:gap-4"
        aria-label="主功能導覽"
      >
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'dashboard'
                ? 'text-primary bg-primary-container/60'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            辦公室
          </button>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'transactions'
                ? 'text-primary bg-primary-container/60'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            記帳明細
          </button>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className={`relative px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'achievements'
                ? 'text-primary bg-primary-container/60'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            成就任務
            {claimableCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-bold rounded bg-honey-gold text-on-honey-gold tabular-nums">
                {claimableCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className={`relative px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'shop'
                ? 'text-primary bg-primary-container/60'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            道具商店
            <span className="ml-1 inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-bold rounded bg-honey-gold/60 text-on-honey-gold tabular-nums">
              {coins}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'reports'
                ? 'text-primary bg-primary-container/60'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            收支報表
          </button>
        </div>

        <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('wardrobe')}
            aria-current={currentView === 'wardrobe' ? 'page' : undefined}
            className={`relative inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-honey-gold text-on-honey-gold border-b-4 border-secondary font-semibold text-xs md:text-sm hover:opacity-95 active:translate-y-0.5 transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'wardrobe' ? 'ring-2 ring-secondary/40' : ''
            }`}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">menu_book</span>
            <span>猴子圖鑑</span>
            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-card-surface text-on-surface text-xs font-bold tabular-nums">
              {unlockedMonkeyCount}/{totalMonkeys}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            aria-label="本機備份與匯出匯入"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container text-on-surface border border-outline-variant hover:bg-surface-container-high active:translate-y-0.5 transition-all text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base text-primary" aria-hidden="true">folder_zip</span>
            <span>備份/匯入</span>
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={onToggleSound}
            aria-label="切換音效開關"
            aria-pressed={soundOn}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container text-on-surface border border-outline-variant hover:bg-surface-container-high active:scale-95 transition-transform duration-150 shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {soundOn ? 'volume_up' : 'volume_off'}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
};
