import React from 'react';
import { ACHIEVEMENTS, ALL_COSTUMES, ALL_SCENES, evaluateTaskStatus } from '../data/initialData';
import { PageView, Transaction } from '../types/app';

interface AchievementsViewProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  bananas: number;
  bananasFedCount: number;
  monkeyInteractedCount: number;
  visitedWardrobe: boolean;
  visitedReports: boolean;
  unlockedSceneCount: number;
  claimedIds: string[];
  transactions: Transaction[];
  onClaimReward: (id: string, reward: number, title: string) => void;
  onNavigate: (view: PageView) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  balance,
  totalIncome,
  totalExpense,
  bananas,
  bananasFedCount,
  monkeyInteractedCount,
  visitedWardrobe,
  visitedReports,
  unlockedSceneCount,
  claimedIds,
  transactions,
  onClaimReward,
  onNavigate,
}) => {
  const metrics = {
    balance,
    totalIncome,
    totalExpense,
    transactions,
    bananasFedCount,
    monkeyInteractedCount,
    visitedWardrobe,
    visitedReports,
    unlockedSceneCount,
  };

  const isEligible = (id: string) => evaluateTaskStatus(id, metrics);

  const dailyTasks = ACHIEVEMENTS.filter((a) => a.kind === 'daily');
  const outfitTasks = ACHIEVEMENTS.filter((a) => a.kind === 'outfit');
  const careerBadges = ACHIEVEMENTS.filter((a) => a.kind === 'career');
  const careerAchievedCount = careerBadges.filter((a) => isEligible(a.id).ready || claimedIds.includes(a.id)).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Subheader & Banana Wallet */}
      <section aria-label="任務與香蕉總覽" className="flex flex-wrap items-center justify-between gap-4">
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
              成就任務與賺取香蕉
            </h2>
            <p className="text-sm text-on-surface-variant">
              達成任務即可領取金黃香蕉，並解鎖十大世界場景與十套猴子專屬服裝！
            </p>
          </div>
        </div>

        {/* Banana Balance Card */}
        <div className="px-5 py-2.5 rounded-2xl bg-honey-gold/30 border-2 border-honey-gold flex items-center gap-3 shadow-sm">
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
            <path
              d="M8 26 C18 28, 28 20, 29 7 C26 15, 19 21, 8 22 Z"
              fill="#F6C978"
              stroke="#7A5911"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M27 6 L30 4" stroke="#594A3C" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-on-secondary-container">目前擁有金黃香蕉</span>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                {bananas.toLocaleString('zh-TW')}
              </span>
              <span className="text-xs font-semibold text-on-surface-variant">根</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Outfit Unlock Tasks (10 Full Costumes) */}
      <section aria-label="十套全套服裝解鎖任務" className="bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-secondary" aria-hidden="true">checkroom</span>
            <h3 className="font-headline text-xl font-bold text-on-surface">全套服裝任務（解鎖 10 套造型）</h3>
          </div>
          <span className="px-3 py-1 rounded-lg bg-honey-gold/40 text-on-honey-gold text-xs font-semibold">
            解鎖後右鍵或觸控長按任一猴子即可換裝
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {outfitTasks.map((task) => {
            const isClaimed = claimedIds.includes(task.id);
            const { ready, progressPct, statusLabel } = isEligible(task.id);
            const linkedCostume = task.unlockCostumeId
              ? ALL_COSTUMES.find((c) => c.id === task.unlockCostumeId)
              : undefined;

            return (
              <article
                key={task.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                  ready && !isClaimed
                    ? 'border-sage-primary bg-primary-container/20'
                    : 'border-outline-variant bg-surface-container-low'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-title text-base font-bold text-on-surface">{task.title}</h4>
                      {linkedCostume && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                          <span className="material-symbols-outlined text-xs" aria-hidden="true">
                            {linkedCostume.icon}
                          </span>
                          <span>解鎖：{linkedCostume.name}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-on-surface-variant">{task.description}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold shrink-0 tabular-nums ${
                      ready && !isClaimed
                        ? 'bg-honey-gold text-on-honey-gold'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    +{task.rewardBananas} 香蕉
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          ready ? 'bg-sage-primary' : 'bg-honey-gold'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        ready ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  {isClaimed ? (
                    <button
                      type="button"
                      disabled
                      className="px-4 py-2 rounded-xl bg-surface-container text-on-surface-variant text-sm font-semibold opacity-70 cursor-not-allowed shrink-0"
                    >
                      已領取並解鎖
                    </button>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => onClaimReward(task.id, task.rewardBananas, task.title)}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-sm font-semibold hover:opacity-95 active:translate-y-0.5 transition-transform shrink-0 cursor-pointer"
                    >
                      領取解鎖服裝
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="px-4 py-2 rounded-xl bg-surface-container text-on-surface-variant text-sm font-semibold opacity-60 cursor-not-allowed shrink-0"
                    >
                      進行中
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Daily Tasks */}
      <section aria-label="每日省錢任務" className="bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">task_alt</span>
            <h3 className="font-headline text-xl font-bold text-on-surface">每日省錢任務（解鎖 10 大場景）</h3>
          </div>
          <span className="px-3 py-1 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-semibold">
            完成並領取即可解鎖對應新場景
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {dailyTasks.map((task) => {
            const isClaimed = claimedIds.includes(task.id);
            const { ready, progressPct, statusLabel } = isEligible(task.id);
            const linkedScene = task.unlockSceneId
              ? ALL_SCENES.find((s) => s.id === task.unlockSceneId)
              : undefined;

            return (
              <article
                key={task.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                  ready && !isClaimed
                    ? 'border-sage-primary bg-primary-container/20'
                    : 'border-outline-variant bg-surface-container-low'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-title text-base font-bold text-on-surface">{task.title}</h4>
                      {linkedScene && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-container text-on-primary-container text-[11px] font-semibold">
                          <span className="material-symbols-outlined text-xs" aria-hidden="true">
                            {linkedScene.icon}
                          </span>
                          <span>解鎖：{linkedScene.name}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-on-surface-variant">{task.description}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold shrink-0 tabular-nums ${
                      ready && !isClaimed
                        ? 'bg-honey-gold text-on-honey-gold'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    +{task.rewardBananas} 香蕉
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          ready ? 'bg-sage-primary' : 'bg-honey-gold'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        ready ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  {isClaimed ? (
                    <button
                      type="button"
                      disabled
                      className="px-4 py-2 rounded-xl bg-surface-container text-on-surface-variant text-sm font-semibold opacity-70 cursor-not-allowed shrink-0"
                    >
                      已領取並解鎖
                    </button>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => onClaimReward(task.id, task.rewardBananas, task.title)}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-sm font-semibold hover:opacity-95 active:translate-y-0.5 transition-transform shrink-0 cursor-pointer"
                    >
                      領取解鎖場景
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="px-4 py-2 rounded-xl bg-surface-container text-on-surface-variant text-sm font-semibold opacity-60 cursor-not-allowed shrink-0"
                    >
                      進行中
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Career Achievements */}
      <section aria-label="生涯儲蓄成就徽章" className="bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-secondary" aria-hidden="true">emoji_events</span>
            <h3 className="font-headline text-xl font-bold text-on-surface">生涯儲蓄成就</h3>
          </div>
          <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
            已達成 {careerAchievedCount} / {careerBadges.length} 項成就
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {careerBadges.map((item) => {
            const isClaimed = claimedIds.includes(item.id);
            const { ready } = isEligible(item.id);
            const canClaim = ready && !isClaimed;

            return (
              <article
                key={item.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-3 ${
                  canClaim
                    ? 'border-sage-primary bg-primary-container/20'
                    : 'border-outline-variant bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      canClaim
                        ? 'bg-honey-gold text-on-honey-gold'
                        : isClaimed
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                  </span>

                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold tabular-nums ${
                      canClaim
                        ? 'bg-honey-gold text-on-honey-gold'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {isClaimed ? `已領取 +${item.rewardBananas}` : canClaim ? `+${item.rewardBananas} 香蕉` : `獎勵 +${item.rewardBananas}`}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h4 className="font-title text-base font-bold text-on-surface">{item.title}</h4>
                  <p className="text-sm text-on-surface-variant">{item.description}</p>
                </div>

                {canClaim && (
                  <button
                    type="button"
                    onClick={() => onClaimReward(item.id, item.rewardBananas, item.title)}
                    className="w-full py-2 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-sm font-semibold hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer"
                  >
                    領取成就獎勵
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
