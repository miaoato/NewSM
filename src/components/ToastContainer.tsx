import React from 'react';
import { ToastItem } from '../types/app';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const styleMap = {
          success: 'bg-card-surface border-sage-primary text-on-surface',
          warning: 'bg-error-container border-coral-alert text-on-error-container',
          info: 'bg-secondary-container border-honey-gold text-on-secondary-container',
        }[t.variant];

        const iconMap = {
          success: { name: 'celebration', cls: 'text-primary bg-primary-container' },
          warning: { name: 'warning', cls: 'text-error bg-card-surface' },
          info: { name: 'workspace_premium', cls: 'text-secondary bg-card-surface' },
        }[t.variant];

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto rounded-xl border-2 p-3.5 shadow-lg flex items-start gap-3 animate-toast-in ${styleMap}`}
          >
            <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconMap.cls}`}>
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {iconMap.name}
              </span>
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-title font-bold text-sm">{t.title}</p>
              <p className="text-xs opacity-90 mt-0.5">{t.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="關閉通知"
              className="p-1 rounded-md opacity-70 hover:opacity-100 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
