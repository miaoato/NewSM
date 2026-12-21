import React, { useState } from 'react';
import {
  ALL_COSTUMES,
  formatCurrency,
  getCostumeById,
  getCostumeStageLabel,
  getMonkeyOutfitStage,
  MONKEYS,
} from '../data/initialData';
import { CostumeId, MonkeyDefinition, PageView } from '../types/app';
import { MonkeyAvatarSvg, MonkeySvg } from './MonkeySvg';

interface WardrobeViewProps {
  balance: number;
  peakBalance: number;
  selectedMonkeyId: number;
  unlockedCostumeIds: CostumeId[];
  monkeyCostumes: Record<number, CostumeId>;
  onSelectMonkey: (id: number) => void;
  onSelectMonkeyCostume: (monkeyId: number, costumeId: CostumeId) => void;
  onOpenDetailModal: (monkey: MonkeyDefinition) => void;
  onNavigate: (view: PageView) => void;
}

export const WardrobeView: React.FC<WardrobeViewProps> = ({
  balance,
  peakBalance,
  selectedMonkeyId,
  unlockedCostumeIds,
  monkeyCostumes,
  onSelectMonkey,
  onSelectMonkeyCostume,
  onOpenDetailModal,
  onNavigate,
}) => {
  const [previewStageOverride, setPreviewStageOverride] = useState<number | null>(null);
  const [previewCostumeOverride, setPreviewCostumeOverride] = useState<CostumeId | null>(null);

  const stageMonkey = MONKEYS.find((m) => m.id === selectedMonkeyId) || MONKEYS[0];
  const currentStage = getMonkeyOutfitStage(stageMonkey, balance);
  const equippedCostumeId: CostumeId = monkeyCostumes[stageMonkey.id] || 'business';
  const displayCostumeId: CostumeId =
    previewCostumeOverride !== null ? previewCostumeOverride : equippedCostumeId;
  const displayStage =
    previewStageOverride !== null
      ? previewStageOverride
      : currentStage >= 0
        ? currentStage
        : 0;
  const isStageUnlocked = currentStage >= 0;
  const unlockedMonkeyCount = MONKEYS.filter((m) => balance >= m.unlockThreshold).length;
  const activeCostumeDef = getCostumeById(displayCostumeId);

  return (
    <div className="flex flex-col gap-6">
      {/* Subheader */}
      <section aria-label="圖鑑總覽" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-card-surface text-on-surface border border-outline-variant shadow-sm hover:bg-surface-container transition-colors text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">arrow_back</span>
            <span>返回辦公室</span>
          </button>
          <div className="flex flex-col">
            <h2 className="font-headline text-2xl font-bold text-on-surface">
              猴子圖鑑與裝備衣櫃
            </h2>
            <p className="text-sm text-on-surface-variant">
              收集七色理財猴與十套全套主題服裝！於場景中右鍵或觸控長按個別猴子也能直接換裝。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-4 py-2 rounded-xl bg-card-surface border border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-primary" aria-hidden="true">savings</span>
            <span className="text-xs font-semibold text-on-surface-variant">目前存款</span>
            <span className="font-display text-base font-bold text-primary tabular-nums">
              {formatCurrency(balance)}
            </span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-secondary-container text-on-secondary-container border border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-base" aria-hidden="true">pets</span>
            <span className="text-xs font-semibold tabular-nums">
              已收集 {unlockedMonkeyCount} / {MONKEYS.length} 隻
            </span>
          </div>
        </div>
      </section>

      {/* Core 12-Col Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5-col: Live Fitting Stage */}
        <article className="lg:col-span-5 bg-card-surface rounded-2xl border-2 border-light-wood p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-on-surface-variant">
                裝備試穿間 · {activeCostumeDef.name}
              </span>
              <h3 className="font-headline text-xl font-bold text-on-surface">
                {stageMonkey.fullName}
              </h3>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                isStageUnlocked
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              {isStageUnlocked ? '已解鎖' : '尚未解鎖（剪影預覽）'}
            </span>
          </header>

          <div className="relative rounded-2xl bg-surface-container border border-outline-variant p-6 flex flex-col items-center justify-center min-h-[290px] gap-4">
            <div className="bg-card-surface text-on-surface border border-outline-variant rounded-xl px-4 py-2 shadow-sm text-center max-w-xs">
              <span className="text-sm text-on-surface">{stageMonkey.quote}</span>
            </div>

            <div className="relative w-48 h-48 flex items-center justify-center animate-monkey-bob">
              <MonkeySvg
                monkey={stageMonkey}
                outfitStage={isStageUnlocked || previewStageOverride !== null || previewCostumeOverride !== null ? displayStage : -1}
                costumeId={displayCostumeId}
                className="w-full h-full drop-shadow-md"
              />
            </div>

            <div className="w-48 h-4 rounded-full bg-light-wood border border-outline-variant" />
          </div>

          {/* 10+1 Full Costumes Switcher */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant">
                全套服裝衣櫃（{unlockedCostumeIds.filter((id) => id !== 'business').length}/10 套已解鎖）
              </span>
              {previewCostumeOverride !== null && (
                <button
                  type="button"
                  onClick={() => setPreviewCostumeOverride(null)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  回到目前穿搭
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {ALL_COSTUMES.map((c) => {
                const isCostumeUnlocked = unlockedCostumeIds.includes(c.id);
                const isEquipped = equippedCostumeId === c.id;
                const isPreviewing = displayCostumeId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (isCostumeUnlocked && isStageUnlocked) {
                        setPreviewCostumeOverride(null);
                        onSelectMonkeyCostume(stageMonkey.id, c.id);
                      } else {
                        setPreviewCostumeOverride(c.id);
                      }
                    }}
                    className={`px-2 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                      isEquipped && isStageUnlocked
                        ? 'bg-primary text-on-primary border-primary'
                        : isPreviewing
                          ? 'bg-secondary-container border-secondary text-on-secondary-container'
                          : isCostumeUnlocked
                            ? 'bg-primary-container/30 border-sage-primary text-on-surface hover:bg-primary-container/60'
                            : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {!isCostumeUnlocked && (
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">lock</span>
                    )}
                    <span className="truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6-Stage Quick Outfit Preview (All 11 Costumes) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant">
                {activeCostumeDef.name}・五段裝備進度試穿（隨存款解鎖）
              </span>
              {previewStageOverride !== null && (
                <button
                  type="button"
                  onClick={() => setPreviewStageOverride(null)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  回到目前穿戴
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {stageMonkey.outfitStages.map((s) => {
                const isSelected = displayStage === s.stage;
                const unlocked = balance >= s.threshold;
                const stageLabel = getCostumeStageLabel(displayCostumeId, s.stage);
                return (
                  <button
                    key={s.stage}
                    type="button"
                    onClick={() => setPreviewStageOverride(s.stage)}
                    className={`px-2 py-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer truncate ${
                      isSelected
                        ? 'bg-primary text-on-primary border-primary'
                        : unlocked
                          ? 'bg-primary-container/40 border-sage-primary text-on-surface hover:bg-primary-container/70'
                          : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {s.stage === 0 ? stageLabel : `${s.stage}.${stageLabel}`}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetailModal(stageMonkey)}
            className="w-full py-2.5 rounded-xl bg-honey-gold text-on-honey-gold border-b-4 border-secondary font-semibold text-sm hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer"
          >
            開啟完整裝備解鎖進度彈窗
          </button>
        </article>

        {/* Right 7-col: 7 Rainbow Monkey Cards */}
        <article className="lg:col-span-7 bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">pets</span>
              <h3 className="font-title text-lg font-bold text-on-surface">七色理財猴收藏圖鑑</h3>
            </div>
            <span className="text-xs font-semibold text-on-surface-variant">
              點擊卡片切換試穿並查看完整裝備進度
            </span>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MONKEYS.map((m) => {
              const stage = getMonkeyOutfitStage(m, balance);
              const peakStage = getMonkeyOutfitStage(m, peakBalance);
              const isUnlocked = stage >= 0;
              const isSelected = selectedMonkeyId === m.id;
              const equippedLabel = isUnlocked
                ? `${stage + 1}/6 · ${m.outfitStages[stage].label}`
                : '0/6 · 未解鎖';
              const peakLabel =
                peakStage >= 0 ? `${peakStage + 1}/6 (${m.outfitStages[peakStage].label})` : '尚無紀錄';

              return (
                <div
                  key={m.id}
                  onClick={() => {
                    onSelectMonkey(m.id);
                    setPreviewStageOverride(null);
                    onOpenDetailModal(m);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMonkey(m.id);
                      setPreviewStageOverride(null);
                      onOpenDetailModal(m);
                    }
                  }}
                  className={`text-left rounded-xl p-4 flex flex-col gap-3 cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'border-2 border-primary bg-primary-container/25'
                      : 'border border-outline-variant bg-surface-container-low hover:border-sage-primary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 rounded-xl bg-card-surface border border-outline-variant p-1 shrink-0 flex items-center justify-center">
                      <MonkeyAvatarSvg monkey={m} locked={!isUnlocked} />
                      {!isUnlocked && (
                        <span
                          className="absolute inset-0 flex items-center justify-center bg-on-surface/15 rounded-xl text-on-surface"
                          aria-hidden="true"
                        >
                          <span className="material-symbols-outlined text-xl">lock</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white shrink-0"
                            style={{ backgroundColor: m.accentColor }}
                          >
                            {m.code}·{m.colorName}
                          </span>
                          <span className="font-title text-sm font-bold text-on-surface truncate">
                            {m.name}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            isUnlocked
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {isUnlocked ? '已解鎖' : '未解鎖'}
                        </span>
                      </div>

                      <p className="text-xs text-on-surface-variant line-clamp-1">{m.shortDesc}</p>
                    </div>
                  </div>

                  {/* Metadata lines (clean unboxed text with separators) */}
                  <div className="pt-2 border-t border-outline-variant/60 flex flex-col gap-1 text-xs text-on-surface-variant">
                    <div className="flex items-center justify-between">
                      <span>目前裝備</span>
                      <span className="font-semibold text-on-surface tabular-nums">{equippedLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>最高達成紀錄</span>
                      <span className="font-semibold text-secondary tabular-nums">{peakLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>全套裝備所需存款</span>
                      <span className="font-display font-bold text-primary tabular-nums">
                        {formatCurrency(m.fullOutfitThreshold)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
};
