import React, { useState } from 'react';
import {
  EXPENSE_CATEGORIES,
  formatCurrency,
  INCOME_CATEGORIES,
} from '../data/initialData';
import { PageView, Transaction, TransactionType } from '../types/app';

interface TransactionsViewProps {
  transactions: Transaction[];
  totalIncome: number;
  totalExpense: number;
  onAddTransaction: (payload: {
    type: TransactionType;
    title: string;
    amount: number;
    category: string;
    icon: string;
    date: string;
    note?: string;
  }) => void;
  onDeleteTransaction: (id: string) => void;
  onNavigate: (view: PageView) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  totalIncome,
  totalExpense,
  onAddTransaction,
  onDeleteTransaction,
  onNavigate,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].label);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-16');
  const [note, setNote] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const cats = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setCategory(cats[0].label);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    const catObj = categories.find((c) => c.label === category) || categories[0];
    onAddTransaction({
      type,
      title: title.trim() || catObj.label,
      amount: numericAmount,
      category: catObj.label,
      icon: catObj.icon,
      date,
      note: note.trim() || undefined,
    });
    setAmount('');
    setTitle('');
    setNote('');
  };

  const filtered = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Subheader */}
      <section className="flex flex-wrap items-center justify-between gap-4">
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
              新增記帳與交易紀錄
            </h2>
            <p className="text-sm text-on-surface-variant">
              管理每一筆收入與支出，隨時掌握猴子辦公室的財務變化！
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-4 py-2 rounded-xl bg-primary-container text-on-primary-container border border-sage-primary/40 flex items-center gap-2">
            <span className="text-xs font-semibold">總收入</span>
            <span className="font-display text-sm font-bold tabular-nums">
              + {formatCurrency(totalIncome)}
            </span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-error-container text-on-error-container border border-coral-alert/40 flex items-center gap-2">
            <span className="text-xs font-semibold">總支出</span>
            <span className="font-display text-sm font-bold tabular-nums">
              - {formatCurrency(totalExpense)}
            </span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5-col: Full Inline Accounting Form */}
        <article className="lg:col-span-5 bg-card-surface rounded-2xl border-2 border-light-wood p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">edit_note</span>
            <h3 className="font-headline text-lg font-bold text-on-surface">新增記帳</h3>
          </header>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant">
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                type === 'income'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              收入
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                type === 'expense'
                  ? 'bg-error text-on-error shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              支出
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="full-tx-amount" className="text-sm font-semibold text-on-surface">
                金額（NT$）
              </label>
              <input
                id="full-tx-amount"
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="輸入金額，例如 1500"
                className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 font-display text-2xl font-bold text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-on-surface">分類選擇</span>
              <div className="grid grid-cols-3 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setCategory(cat.label)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      category === cat.label
                        ? type === 'income'
                          ? 'bg-primary-container border-sage-primary text-on-primary-container'
                          : 'bg-error-container border-coral-alert text-on-error-container'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="full-tx-title" className="text-sm font-semibold text-on-surface">
                  項目名稱
                </label>
                <input
                  id="full-tx-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="選填（預設帶入分類）"
                  className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="full-tx-date" className="text-sm font-semibold text-on-surface">
                  日期
                </label>
                <input
                  id="full-tx-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="full-tx-note" className="text-sm font-semibold text-on-surface">
                備註
              </label>
              <input
                id="full-tx-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="記錄消費細節或心得..."
                className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-semibold text-base border-b-4 hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer ${
                type === 'income'
                  ? 'bg-primary text-on-primary border-on-primary-container'
                  : 'bg-error text-on-error border-on-error-container'
              }`}
            >
              記帳！
            </button>
          </form>
        </article>

        {/* Right 7-col: Complete Transaction Ledger */}
        <article className="lg:col-span-7 bg-card-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="font-title text-lg font-bold text-on-surface">最近交易紀錄</h3>
              <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
                共 {filtered.length} 筆
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜尋項目或分類..."
                aria-label="搜尋交易紀錄"
                className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs text-on-surface focus:outline-none focus:border-primary w-40 sm:w-48"
              />
              <div className="flex items-center gap-1 p-1 bg-surface-container rounded-lg border border-outline-variant">
                {(
                  [
                    { key: 'all', label: '全部' },
                    { key: 'income', label: '收入' },
                    { key: 'expense', label: '支出' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterType(tab.key)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      filterType === tab.key
                        ? 'bg-card-surface text-on-surface shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {filtered.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl opacity-45" aria-hidden="true">receipt_long</span>
              <p className="text-sm font-semibold">找不到符合的交易紀錄</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {filtered.map((tx) => {
                const isInc = tx.type === 'income';
                return (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant hover:border-outline transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          isInc
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          {tx.icon}
                        </span>
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-sm md:text-base font-semibold text-on-surface truncate">
                          {tx.title}
                        </span>
                        <span className="text-xs text-on-surface-variant truncate">
                          {tx.date} · {tx.category}
                          {tx.note ? ` · ${tx.note}` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`font-display text-sm md:text-base font-bold tabular-nums ${
                          isInc ? 'text-primary' : 'text-error'
                        }`}
                      >
                        {isInc ? '+' : '-'} {formatCurrency(tx.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`刪除「${tx.title}」`}
                        className="w-9 h-9 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/60 inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base" aria-hidden="true">delete</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
};
