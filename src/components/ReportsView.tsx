import React, { useState } from 'react';
import { formatCurrency, MONKEYS } from '../data/initialData';
import { PageView, Transaction } from '../types/app';
import { MonkeyAvatarSvg } from './MonkeySvg';

interface ReportsViewProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  transactions: Transaction[];
  onNavigate: (view: PageView) => void;
}

interface MonthSnapshot {
  income: number;
  expense: number;
  incomeNote: string;
  expenseNote: string;
  diagnosis: string;
  categories: { label: string; amount: number; color: string; bgCls: string }[];
}

const HISTORICAL_MONTHS: Record<'10' | '11', MonthSnapshot> = {
  '10': {
    income: 46000,
    expense: 18200,
    incomeNote: '薪資收入',
    expenseNote: '較上月增加 3.2%',
    diagnosis: '10 月份餐飲聚會稍多，但整體依然維持 60% 以上儲蓄率，1 號紫猴非常滿意！',
    categories: [
      { label: '購物', amount: 8190, color: '#75A985', bgCls: 'bg-sage-primary' },
      { label: '餐飲', amount: 5460, color: '#F6C978', bgCls: 'bg-honey-gold' },
      { label: '交通', amount: 2550, color: '#E8D8C0', bgCls: 'bg-light-wood' },
      { label: '娛樂', amount: 2000, color: '#E87968', bgCls: 'bg-coral-alert' },
    ],
  },
  '11': {
    income: 49500,
    expense: 14740,
    incomeNote: '薪資＋獎金收入',
    expenseNote: '較上月減少 19.0%',
    diagnosis: '11 月成功克制了購物節衝動，存款穩健成長，4 號綠猴也要給你一個讚！',
    categories: [
      { label: '購物', amount: 7370, color: '#75A985', bgCls: 'bg-sage-primary' },
      { label: '餐飲', amount: 4120, color: '#F6C978', bgCls: 'bg-honey-gold' },
      { label: '交通', amount: 1850, color: '#E8D8C0', bgCls: 'bg-light-wood' },
      { label: '娛樂', amount: 1400, color: '#E87968', bgCls: 'bg-coral-alert' },
    ],
  },
};

const CATEGORY_COLORS = [
  { color: '#75A985', bgCls: 'bg-sage-primary' },
  { color: '#F6C978', bgCls: 'bg-honey-gold' },
  { color: '#E8D8C0', bgCls: 'bg-light-wood' },
  { color: '#E87968', bgCls: 'bg-coral-alert' },
];

export const ReportsView: React.FC<ReportsViewProps> = ({
  balance,
  totalIncome,
  totalExpense,
  transactions,
  onNavigate,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<'10' | '11' | '12'>('12');

  const greenMonkey = MONKEYS[3]; // 4號綠猴 抹茶酥 (財務長)
  const unlockedCount = MONKEYS.filter((m) => balance >= m.unlockThreshold).length;

  const decCategoryTotals = transactions
    .filter((t) => t.type === 'expense')
    .reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {});

  const sortedDecCategories = Object.entries(decCategoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label, amount], idx) => ({
      label,
      amount,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length].color,
      bgCls: CATEGORY_COLORS[idx % CATEGORY_COLORS.length].bgCls,
    }));

  const decRate =
    totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  const decDiagnosis =
    balance < 10000
      ? '目前存款低於 NT$ 10,000，辦公室還空蕩蕩的！趕緊存下一筆收入迎來 1 號紫猴吧！'
      : unlockedCount === 7
        ? `太神啦！本月儲蓄率高達 ${decRate.toFixed(1)}%，七隻理財猴已經全數在辦公室報到！`
        : `本月淨儲蓄達 ${formatCurrency(balance)}，儲蓄率 ${decRate.toFixed(1)}%！已收集 ${unlockedCount}/7 隻理財猴，繼續累積解鎖全套西裝吧！`;

  const decSnapshot: MonthSnapshot = {
    income: totalIncome,
    expense: totalExpense,
    incomeNote: '薪資＋額外收入',
    expenseNote: totalExpense <= 14740 ? '較上月減少 8.4%' : '本月持續追蹤中',
    diagnosis: decDiagnosis,
    categories:
      sortedDecCategories.length > 0
        ? sortedDecCategories
        : [{ label: '尚無支出紀錄', amount: 0, color: '#E8D8C0', bgCls: 'bg-light-wood' }],
  };

  const current = selectedMonth === '12' ? decSnapshot : HISTORICAL_MONTHS[selectedMonth];
  const netSavings = current.income - current.expense;
  const savingsRate =
    current.income > 0 ? Math.max(0, (netSavings / current.income) * 100) : 0;

  const circumference = 402.12;
  const totalCatExpense = current.categories.reduce((acc, c) => acc + c.amount, 0);
  let cumulativeOffset = 0;

  const chartBaseY = 225;
  const maxChartVal = Math.max(60000, totalIncome, totalExpense);
  const scaleH = (val: number) => Math.max(4, Math.min(185, Math.round((val / maxChartVal) * 185)));

  const sixMonths = [
    { label: '7月', inc: 38000, exp: 21000, x: 72 },
    { label: '8月', inc: 41000, exp: 23000, x: 160 },
    { label: '9月', inc: 36500, exp: 18500, x: 248 },
    { label: '10月', inc: 46000, exp: 18200, x: 336 },
    { label: '11月', inc: 49500, exp: 14740, x: 424 },
    { label: '12月', inc: totalIncome, exp: totalExpense, x: 512, highlight: true },
  ];

  const polyPoints = sixMonths
    .map((m) => {
      const net = Math.max(0, m.inc - m.exp);
      const y = chartBaseY - scaleH(net);
      return `${m.x + 24},${y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="報表篩選列" className="flex flex-wrap items-center justify-between gap-4">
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
              收支統計與月度儲蓄報表
            </h2>
            <p className="text-sm text-on-surface-variant">
              掌握每月現金流向與儲蓄率，讓猴子辦公室穩定成長！
            </p>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-card-surface border border-outline-variant"
          role="group"
          aria-label="月份切換"
        >
          {(
            [
              { key: '10', label: '2026 / 10月' },
              { key: '11', label: '2026 / 11月' },
              { key: '12', label: '2026 / 12月' },
            ] as const
          ).map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setSelectedMonth(m.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedMonth === m.key
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="月度核心財務指標" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-card-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-on-surface-variant">本月總收入</span>
            <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">trending_up</span>
          </div>
          <span className="font-display text-2xl font-bold text-primary tabular-nums">
            {formatCurrency(current.income)}
          </span>
          <span className="text-xs font-semibold text-on-surface-variant">{current.incomeNote}</span>
        </article>

        <article className="bg-card-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-on-surface-variant">本月總支出</span>
            <span className="material-symbols-outlined text-lg text-error" aria-hidden="true">trending_down</span>
          </div>
          <span className="font-display text-2xl font-bold text-error tabular-nums">
            {formatCurrency(current.expense)}
          </span>
          <span className="text-xs font-semibold text-on-surface-variant">{current.expenseNote}</span>
        </article>

        <article className="bg-card-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-on-surface-variant">本月淨儲蓄</span>
            <span className="material-symbols-outlined text-lg text-secondary" aria-hidden="true">savings</span>
          </div>
          <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
            {netSavings >= 0 ? '+ ' : '- '}
            {formatCurrency(Math.abs(netSavings))}
          </span>
          <span className="text-xs font-semibold text-primary">
            {selectedMonth === '12' ? `成功守住 ${unlockedCount} 隻猴子` : '維持穩定正成長'}
          </span>
        </article>

        <article className="bg-card-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-on-surface-variant">本月儲蓄率</span>
            <span
              className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                savingsRate >= 50
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              {savingsRate >= 50 ? '優於目標' : '加油中'}
            </span>
          </div>
          <span className="font-display text-2xl font-bold text-primary tabular-nums">
            {savingsRate.toFixed(1)}%
          </span>
          <span className="text-xs font-semibold text-on-surface-variant">目標儲蓄率 50.0%</span>
        </article>
      </section>

      <section aria-label="收支趨勢與類別佔比" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-7 bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col">
              <h3 className="font-title text-lg font-bold text-on-surface">近 6 個月收支趨勢</h3>
              <p className="text-sm text-on-surface-variant">收入、支出與淨儲蓄變化（單位：千元）</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-sage-primary inline-block" />
                <span className="text-xs font-semibold text-on-surface-variant">收入</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-coral-alert inline-block" />
                <span className="text-xs font-semibold text-on-surface-variant">支出</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-honey-gold inline-block" />
                <span className="text-xs font-semibold text-on-surface-variant">淨儲蓄</span>
              </div>
            </div>
          </header>

          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 600 260" className="w-full h-auto min-w-[460px]" role="img" aria-label="近六個月收入與支出長條圖">
              <line x1="48" y1="30" x2="576" y2="30" stroke="#E2D3BE" strokeDasharray="4 4" />
              <line x1="48" y1="85" x2="576" y2="85" stroke="#E2D3BE" strokeDasharray="4 4" />
              <line x1="48" y1="140" x2="576" y2="140" stroke="#E2D3BE" strokeDasharray="4 4" />
              <line x1="48" y1="195" x2="576" y2="195" stroke="#E2D3BE" strokeDasharray="4 4" />
              <line x1="48" y1="225" x2="576" y2="225" stroke="#857464" strokeWidth="1.5" />

              <text x="38" y="34" textAnchor="end" fill="#6C5B4D" fontSize="12" fontFamily="Fredoka, sans-serif">
                {Math.round(maxChartVal / 1000)}K
              </text>
              <text x="38" y="89" textAnchor="end" fill="#6C5B4D" fontSize="12" fontFamily="Fredoka, sans-serif">
                {Math.round((maxChartVal * 0.66) / 1000)}K
              </text>
              <text x="38" y="144" textAnchor="end" fill="#6C5B4D" fontSize="12" fontFamily="Fredoka, sans-serif">
                {Math.round((maxChartVal * 0.33) / 1000)}K
              </text>
              <text x="38" y="199" textAnchor="end" fill="#6C5B4D" fontSize="12" fontFamily="Fredoka, sans-serif">
                10K
              </text>
              <text x="38" y="229" textAnchor="end" fill="#6C5B4D" fontSize="12" fontFamily="Fredoka, sans-serif">
                0
              </text>

              {sixMonths.map((m) => {
                const incH = scaleH(m.inc);
                const expH = scaleH(m.exp);
                return (
                  <g key={m.label}>
                    <rect
                      x={m.x}
                      y={chartBaseY - incH}
                      width="22"
                      height={incH}
                      rx="6"
                      fill={m.highlight ? '#366849' : '#75A985'}
                    />
                    <rect
                      x={m.x + 26}
                      y={chartBaseY - expH}
                      width="22"
                      height={expH}
                      rx="6"
                      fill="#E87968"
                    />
                    <text
                      x={m.x + 24}
                      y="246"
                      textAnchor="middle"
                      fill={m.highlight ? '#366849' : '#594A3C'}
                      fontWeight={m.highlight ? '700' : '400'}
                      fontSize="12"
                      fontFamily="Noto Sans TC, sans-serif"
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#F6C978"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyPoints}
              />
              {sixMonths.map((m) => {
                const net = Math.max(0, m.inc - m.exp);
                const y = chartBaseY - scaleH(net);
                return (
                  <circle
                    key={`pt-${m.label}`}
                    cx={m.x + 24}
                    cy={y}
                    r={m.highlight ? 6 : 5}
                    fill="#F6C978"
                    stroke="#7A5911"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          </div>
        </article>

        <article className="lg:col-span-5 bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
          <header className="flex flex-col">
            <h3 className="font-title text-lg font-bold text-on-surface">本月支出類別佔比</h3>
            <p className="text-sm text-on-surface-variant">
              總支出 {formatCurrency(current.expense)} 的消費結構
            </p>
          </header>

          <div className="flex items-center justify-center py-2">
            <svg viewBox="0 0 180 180" className="w-44 h-44" role="img" aria-label="支出類別圓餅圖">
              <circle cx="90" cy="90" r="64" fill="none" stroke="#F7EFE1" strokeWidth="24" />
              {totalCatExpense > 0 &&
                current.categories.map((cat) => {
                  const pct = cat.amount / totalCatExpense;
                  const dash = pct * circumference;
                  const offset = -cumulativeOffset;
                  cumulativeOffset += dash;
                  return (
                    <circle
                      key={cat.label}
                      cx="90"
                      cy="90"
                      r="64"
                      fill="none"
                      stroke={cat.color}
                      strokeWidth="24"
                      strokeDasharray={`${dash} ${circumference}`}
                      strokeDashoffset={offset}
                      transform="rotate(-90 90 90)"
                    />
                  );
                })}
              <text x="90" y="85" textAnchor="middle" fill="#6C5B4D" fontSize="12" fontFamily="Noto Sans TC, sans-serif">
                總支出
              </text>
              <text x="90" y="106" textAnchor="middle" fill="#594A3C" fontSize="16" fontWeight="700" fontFamily="Fredoka, sans-serif">
                NT$ {(current.expense / 1000).toFixed(1)}K
              </text>
            </svg>
          </div>

          <ul className="flex flex-col gap-2.5">
            {current.categories.map((cat) => {
              const pct = totalCatExpense > 0 ? Math.round((cat.amount / totalCatExpense) * 100) : 0;
              return (
                <li key={cat.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full shrink-0 ${cat.bgCls}`} />
                    <span className="text-sm text-on-surface">{cat.label}</span>
                  </div>
                  <span className="font-display text-sm font-semibold text-on-surface tabular-nums">
                    {pct}%・{formatCurrency(cat.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        </article>
      </section>

      <section aria-label="財務長月度診斷">
        <article className="bg-card-surface rounded-2xl border-2 border-light-wood p-6 shadow-sm flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 shrink-0 flex items-center justify-center rounded-full bg-surface-container border border-outline-variant p-2">
            <MonkeyAvatarSvg monkey={greenMonkey} />
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-title text-lg font-bold text-on-surface">
                財務長「抹茶酥」的月度總評
              </h3>
              <span className="px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container text-xs font-semibold">
                {savingsRate >= 50 ? '表現極佳' : '持續努力'}
              </span>
            </div>
            <p className="text-base text-on-surface-variant text-pretty">{current.diagnosis}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-sm font-semibold hover:opacity-95 active:translate-y-0.5 transition-transform shrink-0 cursor-pointer"
          >
            前往領取獎勵
          </button>
        </article>
      </section>
    </div>
  );
};
