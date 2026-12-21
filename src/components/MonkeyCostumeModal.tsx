import React, { useState } from 'react';
import {
  ACHIEVEMENTS,
  ALL_COSTUMES,
  getCostumeById,
  getCostumeStageLabel,
} from '../data/initialData';
import { CostumeId, MonkeyDefinition, PageView } from '../types/app';
import { MonkeySvg } from './MonkeySvg';

interface MonkeyCostumeModalProps {
  monkey: MonkeyDefinition | null;
  currentCostumeId: CostumeId;
  unlockedCostumeIds: CostumeId[];
  outfitStage: number;
  onSelectCostume: (monkeyId: number, costumeId: CostumeId) => void;
  onNavigateAchievements: (view: PageView) => void;
  onClose: () => void;
}

export const MonkeyCostumeModal: React.FC<MonkeyCostumeModalProps> = ({
  monkey,
  currentCostumeId,
  unlockedCostumeIds,
  outfitStage,
  onSelectCostume,
  onNavigateAchievements,
  onClose,
}) => {
  const [previewFullSet, setPreviewFullSet] = useState(false);

  if (!monkey) return null;

  const activeCostume = getCostumeById(currentCostumeId);
  const unlockedSpecialCount = unlockedCostumeIds.filter((id) => id !== 'business').length;
  const clampedStage = Math.max(0, outfitStage);
  const shownStage = previewFullSet ? 5 : clampedStage;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="costume-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-on-surface/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card-surface text-on-surface rounded-2xl border-2 border-light-wood p-5 sm:p-6 max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto animate-toast-in flex flex-col gap-5">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shrink-0"
              style={{ backgroundColor: monkey.accentColor }}
            >
              NO.{monkey.code} · {monkey.colorName}
            </span>
            <div className="flex flex-col">
              <h2 id="costume-picker-title" className="font-headline text-xl font-bold text-on-surface">
                更換「{monkey.name}」的專屬全套服裝
              </h2>
              <p className="text-xs text-on-surface-variant">
                目前穿搭：{activeCostume.name}（第 {clampedStage} / 5 階・{getCostumeStageLabel(currentCostumeId, clampedStage)}） · 已解鎖 {unlockedSpecialCount} / 10 套造型
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewFullSet((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                previewFullSet
                  ? 'bg-honey-gold text-on-honey-gold border-secondary'
                  : 'bg-surface-container text-on-surface border-outline-variant hover:bg-surface-container-high'
              }`}
            >
              {previewFullSet ? '滿階預覽中 (5/5)' : `符合目前等級 (${clampedStage}/5)`}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉換裝選單"
              className="w-9 h-9 rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {ALL_COSTUMES.map((costume) => {
            const isUnlocked = unlockedCostumeIds.includes(costume.id);
            const isEquipped = currentCostumeId === costume.id;
            const linkedTask = costume.linkedTaskId
              ? ACHIEVEMENTS.find((a) => a.id === costume.linkedTaskId)
              : undefined;

            return (
              <div
                key={costume.id}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
                  isEquipped
                    ? 'border-2 border-primary bg-primary-container/25 shadow-sm'
                    : isUnlocked
                      ? 'border-outline-variant bg-surface-container-low hover:border-sage-primary'
                      : 'border-outline-variant bg-surface-container-low opacity-75'
                }`}
              >
                <div className="flex flex-col items-center gap-1.5">
                  <div className="relative w-24 h-24 rounded-xl bg-card-surface border border-outline-variant flex items-center justify-center p-1">
                    <div className={isUnlocked ? 'w-full h-full' : 'w-full h-full grayscale opacity-55'}>
                      <MonkeySvg
                        monkey={monkey}
                        outfitStage={shownStage}
                        costumeId={costume.id}
                        className="w-full h-full"
                      />
                    </div>
                    {!isUnlocked && (
                      <span
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-card-surface/95 text-on-surface-variant flex items-center justify-center shadow-sm"
                        aria-hidden="true"
                      >
                        <span className="material-symbols-outlined text-sm">lock</span>
                      </span>
                    )}
                    {isEquipped && (
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-primary text-on-primary text-[10px] font-bold shadow-sm">
                        穿搭中
                      </span>
                    )}
                  </div>

                  <div className="text-center flex flex-col gap-0.5 w-full">
                    <span className="font-title text-xs sm:text-sm font-bold text-on-surface truncate">
                      {costume.name}
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate">
                      {isUnlocked
                        ? costume.subtitle
                        : linkedTask
                          ? `任務：${linkedTask.title}`
                          : costume.subtitle}
                    </span>
                  </div>
                </div>

                {isUnlocked ? (
                  <button
                    type="button"
                    disabled={isEquipped}
                    onClick={() => {
                      onSelectCostume(monkey.id, costume.id);
                      onClose();
                    }}
                    className={`w-full py-1.5 rounded-lg text-xs font-semibold transition-transform ${
                      isEquipped
                        ? 'bg-primary-container text-on-primary-container cursor-default'
                        : 'bg-primary text-on-primary border-b-2 border-on-primary-container hover:opacity-95 active:translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    {isEquipped ? '目前穿戴中' : '換上這套'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateAchievements('achievements');
                    }}
                    className="w-full py-1.5 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high text-xs font-semibold cursor-pointer"
                  >
                    前往任務解鎖
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
