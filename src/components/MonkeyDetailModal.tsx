import React, { useState } from 'react';
import {
  formatCurrency,
  getCostumeById,
  getCostumeStageLabel,
  getMonkeyOutfitStage,
} from '../data/initialData';
import { CostumeId, MonkeyDefinition } from '../types/app';
import { MonkeySvg } from './MonkeySvg';

interface MonkeyDetailModalProps {
  monkey: MonkeyDefinition | null;
  costumeId?: CostumeId;
  balance: number;
  peakBalance: number;
  onClose: () => void;
}

export const MonkeyDetailModal: React.FC<MonkeyDetailModalProps> = ({
  monkey,
  costumeId = 'business',
  balance,
  peakBalance,
  onClose,
}) => {
  const [previewStage, setPreviewStage] = useState<number | null>(null);

  if (!monkey) return null;

  const currentStage = getMonkeyOutfitStage(monkey, balance);
  const peakStage = getMonkeyOutfitStage(monkey, peakBalance);
  const displayStage = previewStage !== null ? previewStage : currentStage;
  const isUnlocked = currentStage >= 0;
  const activeStageLabel =
    displayStage >= 0 ? getCostumeStageLabel(costumeId, displayStage) : '尚未解鎖';
  const activeCostume = getCostumeById(costumeId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="monkey-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setPreviewStage(null);
          onClose();
        }
      }}
    >
      <div className="bg-card-surface text-on-surface rounded-2xl border-2 border-light-wood p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto animate-toast-in">
        <header className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: monkey.accentColor }}
            >
              NO.{monkey.code} · {monkey.colorName}
            </span>
            <h2 id="monkey-detail-title" className="font-headline text-xl font-bold text-on-surface">
              {monkey.fullName}
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                isUnlocked
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              {isUnlocked ? '已解鎖' : '未解鎖'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setPreviewStage(null);
              onClose();
            }}
            aria-label="關閉角色詳細資訊"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Preview Stage */}
          <div className="md:col-span-5 flex flex-col gap-3">
            <div className="rounded-2xl bg-surface-container border border-outline-variant p-5 flex flex-col items-center justify-center gap-3">
              <div className="w-40 h-44 flex items-center justify-center animate-monkey-bob">
                <MonkeySvg monkey={monkey} outfitStage={displayStage} costumeId={costumeId} />
              </div>
              <div className="w-36 h-3 rounded-full bg-light-wood border border-outline-variant" />
              <span className="text-xs font-semibold text-on-surface-variant">
                目前檢視：{activeStageLabel}
                {previewStage !== null ? '（預覽）' : ''}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant">
                <span className="text-on-surface-variant block">目前裝備階數</span>
                <span className="font-display text-base font-bold text-primary tabular-nums">
                  {isUnlocked ? `${currentStage + 1} / 6` : '0 / 6'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant">
                <span className="text-on-surface-variant block">歷史最高紀錄</span>
                <span className="font-display text-base font-bold text-secondary tabular-nums">
                  {peakStage >= 0 ? `${peakStage + 1} / 6 階` : '尚未達成'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Outfit Progress */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant">
              <p className="text-sm text-on-surface">{monkey.quote}</p>
              <p className="text-xs text-on-surface-variant mt-1">
                全套裝備完成所需存款：
                <span className="font-display font-bold text-primary tabular-nums ml-1">
                  {formatCurrency(monkey.fullOutfitThreshold)}
                </span>
              </p>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-title text-sm font-bold text-on-surface">
                {activeCostume.name}・五段裝備解鎖進度（點擊預覽）
              </h3>
              {previewStage !== null && (
                <button
                  type="button"
                  onClick={() => setPreviewStage(null)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  恢復目前狀態
                </button>
              )}
            </div>

            <ul className="flex flex-col gap-2">
              {monkey.outfitStages.map((s) => {
                const stageUnlocked = balance >= s.threshold;
                const isPreviewing = previewStage === s.stage;
                return (
                  <li key={s.stage}>
                    <button
                      type="button"
                      onClick={() => setPreviewStage(s.stage)}
                      className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isPreviewing
                          ? 'border-2 border-secondary bg-secondary-container/40'
                          : stageUnlocked
                            ? 'border-sage-primary bg-primary-container/35 hover:bg-primary-container/50'
                            : 'border-outline-variant bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`material-symbols-outlined text-base ${
                            stageUnlocked ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          {stageUnlocked ? 'check_circle' : 'lock'}
                        </span>
                        <span className="text-sm font-semibold text-on-surface">
                          {s.stage + 1}. {getCostumeStageLabel(costumeId, s.stage)}
                        </span>
                      </div>
                      <span className="font-display text-xs font-bold text-on-surface-variant tabular-nums">
                        {formatCurrency(s.threshold)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
