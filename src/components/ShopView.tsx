import React from 'react';
import {
  ACHIEVEMENTS,
  DAILY_EXPENSE_REWARD_LIMIT,
  evaluateTaskStatus,
  getPropById,
  SHOP_PROPS,
} from '../data/initialData';
import { PageView, PropId, Transaction } from '../types/app';
import { ScenePropSvg } from './ScenePropSvg';

interface ShopViewProps {
  coins: number;
  bananas: number;
  balance: number;
  totalIncome: number;
  totalExpense: number;
  transactions: Transaction[];
  propInventory: Record<PropId, number>;
  claimedIds: string[];
  dailyExpenseRewardCount: number;
  doubleCoinBonusCharges: number;
  bananasFedCount: number;
  monkeyInteractedCount: number;
  visitedWardrobe: boolean;
  visitedReports: boolean;
  unlockedSceneCount: number;
  onBuyProp: (propId: PropId) => void;
  onClaimActivityReward: (id: string, rewardBananas: number, title: string) => void;
  onUsePropFromShop: (propId: PropId) => void;
  onNavigate: (view: PageView) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  coins,
  bananas,
  balance,
  totalIncome,
  totalExpense,
  transactions,
  propInventory,
  claimedIds,
  dailyExpenseRewardCount,
  doubleCoinBonusCharges,
  bananasFedCount,
  monkeyInteractedCount,
  visitedWardrobe,
  visitedReports,
  unlockedSceneCount,
  onBuyProp,
  onClaimActivityReward,
  onUsePropFromShop,
  onNavigate,
}) => {
  const activityTasks = ACHIEVEMENTS.filter((a) => a.kind === 'activity');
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

  return (
    <div className="flex flex-col gap-6">
      {/* Subheader & Wallet */}
      <section aria-label="道具商店總覽" className="flex flex-wrap items-center justify-between gap-4">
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
              猴子道具商店
            </h2>
            <p className="text-sm text-on-surface-variant">
              用記帳獲得的理財金幣購買互動玩具，放在場景中就能吸引猴子跑去玩！
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-4 py-2.5 rounded-2xl bg-honey-gold/35 border-2 border-honey-gold flex items-center gap-2.5 shadow-sm">
            <span className="material-symbols-outlined text-2xl text-secondary" aria-hidden="true">monetization_on</span>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-on-secondary-container">理財金幣</span>
              <span className="font-display text-lg font-bold text-on-surface tabular-nums leading-tight">
                {coins.toLocaleString('zh-TW')} 枚
              </span>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-2xl bg-surface-container border border-outline-variant flex items-center gap-2.5">
            <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">eco</span>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-on-surface-variant">金黃香蕉</span>
              <span className="font-display text-lg font-bold text-on-surface tabular-nums leading-tight">
                {bananas.toLocaleString('zh-TW')} 根
              </span>
            </div>
          </div>

          {doubleCoinBonusCharges > 0 && (
            <div className="px-3.5 py-2 rounded-xl bg-primary-container text-on-primary-container border border-sage-primary text-xs font-bold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base" aria-hidden="true">bolt</span>
              <span>雙倍金幣剩 {doubleCoinBonusCharges} 筆</span>
            </div>
          )}
        </div>
      </section>

      {/* Thoughtful Expense Reward Rationale */}
      <section aria-label="支出誠實記帳獎勵機制" className="bg-surface-container-low rounded-2xl border border-outline-variant p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">psychology</span>
            <h3 className="font-title text-base font-bold text-on-surface">
              為什麼「記支出」也能獲得金幣獎勵？
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold tabular-nums">
            今日支出獎勵：{dailyExpenseRewardCount} / {DAILY_EXPENSE_REWARD_LIMIT} 筆
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-on-surface-variant">
          <div className="rounded-xl bg-card-surface border border-outline-variant p-3.5 flex flex-col gap-1">
            <span className="font-bold text-on-surface flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">fact_check</span>
              誠實記帳獎 +10 金幣
            </span>
            <span>不逃避花費才是理財第一步！只要沒觸發崩潰警報，每日最多 5 筆支出皆可領獎。</span>
          </div>
          <div className="rounded-xl bg-card-surface border border-outline-variant p-3.5 flex flex-col gap-1">
            <span className="font-bold text-on-surface flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-secondary" aria-hidden="true">local_cafe</span>
              理性節制再加 +15 金幣
            </span>
            <span>單筆「餐飲」或「交通」消費 ≤ NT$ 350，額外獎勵你的克制力與好習慣。</span>
          </div>
          <div className="rounded-xl bg-card-surface border border-outline-variant p-3.5 flex flex-col gap-1">
            <span className="font-bold text-on-surface flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">savings</span>
              存錢收入獎 +20 金幣
            </span>
            <span>每筆收入都能幫團隊加薪兼累積金幣，高額衝動支出仍不會給獎以防刷幣！</span>
          </div>
        </div>
      </section>

      {/* Shop Catalog Grid */}
      <section aria-label="道具商品清單" className="bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-secondary" aria-hidden="true">storefront</span>
            <h3 className="font-headline text-xl font-bold text-on-surface">
              互動道具櫃檯（{SHOP_PROPS.length} 種玩具）
            </h3>
          </div>
          <span className="text-xs font-semibold text-on-surface-variant">
            買完後直接點「前往使用」或從辦公室「道具袋」放入場景！
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {SHOP_PROPS.map((prop) => {
            const owned = propInventory[prop.id] || 0;
            const canAfford = coins >= prop.priceCoins;
            return (
              <article
                key={prop.id}
                className="rounded-2xl border border-outline-variant bg-surface-container-low p-5 flex flex-col justify-between gap-4 hover:border-sage-primary transition-colors"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-card-surface border border-outline-variant flex items-center justify-center shrink-0">
                      <ScenePropSvg
                        propId={prop.id}
                        opened={prop.id === 'mystery-box' || prop.id === 'banana-pinata'}
                        className="w-14 h-14"
                      />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-0.5 rounded-md bg-honey-gold/45 text-on-honey-gold text-xs font-bold tabular-nums">
                        {prop.priceCoins} 金幣
                      </span>
                      <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                        擁有：{owned} 個
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-title text-base font-bold text-on-surface">{prop.name}</h4>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${prop.accentBg} ${prop.accentText}`}>
                        {prop.placement === 'ceiling' ? '天花板吊掛' : '場景放置'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-primary">{prop.subtitle}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{prop.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-outline-variant/60">
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyProp(prop.id)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-transform ${
                      canAfford
                        ? 'bg-honey-gold text-on-honey-gold border-b-4 border-secondary hover:opacity-95 active:translate-y-0.5 cursor-pointer'
                        : 'bg-surface-container text-on-surface-variant opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? `購買 (${prop.priceCoins})` : '金幣不足'}
                  </button>
                  {owned > 0 && (
                    <button
                      type="button"
                      onClick={() => onUsePropFromShop(prop.id)}
                      className="px-3.5 py-2 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-xs font-bold hover:opacity-95 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                    >
                      去場景玩
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Activity Tasks (earn free props from honest expense habits) */}
      <section aria-label="支出與理財活動任務" className="bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">card_giftcard</span>
            <h3 className="font-headline text-xl font-bold text-on-surface">
              理財活動任務（免費領道具）
            </h3>
          </div>
          <span className="text-xs font-semibold text-on-surface-variant">
            完成好習慣任務就能直接把驚喜箱、抹茶澡盆帶回家
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {activityTasks.map((task) => {
            const isClaimed = claimedIds.includes(task.id);
            const { ready, progressPct, statusLabel } = evaluateTaskStatus(task.id, metrics);
            const rewardProp = task.rewardPropId ? getPropById(task.rewardPropId) : undefined;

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
                      {rewardProp && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                          <span className="material-symbols-outlined text-xs" aria-hidden="true">{rewardProp.icon}</span>
                          <span>贈送：{rewardProp.name}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-on-surface-variant">{task.description}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {task.rewardCoins && (
                      <span className="px-2 py-0.5 rounded-md bg-honey-gold/45 text-on-honey-gold text-xs font-bold tabular-nums">
                        +{task.rewardCoins} 金幣
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-surface-container text-on-surface-variant text-[11px] font-semibold tabular-nums">
                      +{task.rewardBananas} 香蕉
                    </span>
                  </div>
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
                      已領取
                    </button>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => onClaimActivityReward(task.id, task.rewardBananas, task.title)}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-sm font-semibold hover:opacity-95 active:translate-y-0.5 cursor-pointer shrink-0"
                    >
                      領取道具獎勵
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
    </div>
  );
};
