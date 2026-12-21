import React, { useEffect, useState } from 'react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/initialData';
import { TransactionType } from '../types/app';

interface TransactionModalProps {
  isOpen: boolean;
  initialType: TransactionType;
  onClose: () => void;
  onSubmit: (payload: {
    type: TransactionType;
    title: string;
    amount: number;
    category: string;
    icon: string;
    date: string;
    note?: string;
  }) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  initialType,
  onClose,
  onSubmit,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('2026-12-16');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      const cats = initialType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      setCategory(cats[0].label);
      setTitle('');
      setAmount('');
      setNote('');
      setDate('2026-12-16');
    }
  }, [isOpen, initialType]);

  if (!isOpen) return null;

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const nextCats = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setCategory(nextCats[0].label);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    const selectedCatObj = categories.find((c) => c.label === category) || categories[0];
    onSubmit({
      type,
      title: title.trim() || selectedCatObj.label,
      amount: numericAmount,
      category: selectedCatObj.label,
      icon: selectedCatObj.icon,
      date,
      note: note.trim() || undefined,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card-surface text-on-surface rounded-2xl border border-outline-variant p-6 max-w-md w-full shadow-xl animate-toast-in">
        <header className="flex items-start justify-between gap-4 mb-4">
          <div className="flex flex-col gap-1">
            <h2 id="tx-modal-title" className="font-headline text-xl font-bold text-on-surface">
              {type === 'income' ? '記一筆收入' : '記一筆支出'}
            </h2>
            <p className="text-sm text-on-surface-variant">
              輸入金額後，猴子辦公室會即時反應變化。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉記帳視窗"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
          </button>
        </header>

        {/* Income / Expense Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant mb-4">
          <button
            type="button"
            onClick={() => handleTypeSwitch('income')}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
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
            className={`py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              type === 'expense'
                ? 'bg-error text-on-error shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            支出
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-title-input" className="text-sm font-semibold text-on-surface">
              項目名稱
            </label>
            <input
              id="tx-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'income' ? '例如：加班獎金、設計尾款' : '例如：手搖飲、聚餐、網購'}
              className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tx-amount-input" className="text-sm font-semibold text-on-surface">
                金額（NT$）
              </label>
              <input
                id="tx-amount-input"
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="2000"
                className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-display text-lg font-bold text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tx-date-input" className="text-sm font-semibold text-on-surface">
                日期
              </label>
              <input
                id="tx-date-input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-on-surface">分類</span>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => setCategory(cat.label)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tx-note-input" className="text-sm font-semibold text-on-surface">
              備註（選填）
            </label>
            <input
              id="tx-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="記錄一下這筆花費或收入的心得"
              className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <footer className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface font-semibold text-sm hover:bg-surface-container-high cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm border-b-4 hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer ${
                type === 'income'
                  ? 'bg-primary text-on-primary border-on-primary-container'
                  : 'bg-error text-on-error border-on-error-container'
              }`}
            >
              記帳！
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};
