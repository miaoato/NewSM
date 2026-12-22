import React, { useRef, useState } from 'react';
import { AppState, Transaction } from '../types/app';
import {
  exportFullBackupJson,
  exportTransactionsCsv,
  parseBackupFileContent,
  ParsedImportResult,
} from '../utils/backup';

interface BackupModalProps {
  isOpen: boolean;
  state: AppState;
  onClose: () => void;
  onExportSuccess: (title: string, message: string) => void;
  onImportJsonState: (restored: AppState) => void;
  onImportCsvTransactions: (transactions: Transaction[], mode: 'merge' | 'replace') => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  state,
  onClose,
  onExportSuccess,
  onImportJsonState,
  onImportCsvTransactions,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [parsedResult, setParsedResult] = useState<ParsedImportResult | null>(null);
  const [csvMode, setCsvMode] = useState<'merge' | 'replace'>('merge');

  if (!isOpen) return null;

  const unlockedScenesCount = Math.max(0, state.unlockedSceneIds.length - 1);
  const unlockedCostumesCount = Math.max(0, state.unlockedCostumeIds.length - 1);

  const resetPicker = () => {
    setSelectedFileName('');
    setParsedResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetPicker();
    onClose();
  };

  const handleExportJson = () => {
    const filename = exportFullBackupJson(state);
    onExportSuccess(
      '完整備份已下載 (.json)',
      `已儲存 ${filename}，包含記帳紀錄、${unlockedScenesCount} 個解鎖場景與 ${unlockedCostumesCount} 套服裝！`,
    );
  };

  const handleExportCsv = () => {
    const filename = exportTransactionsCsv(state.transactions);
    onExportSuccess(
      '記帳表格已下載 (.csv)',
      `已匯出 ${state.transactions.length} 筆交易至 ${filename}（支援 Excel 直接開啟）。`,
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      let text: string;
      try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
      } catch {
        text = new TextDecoder('big5').decode(buffer);
      }
      const result = parseBackupFileContent(file.name, text);
      setParsedResult(result);
    } catch {
      setParsedResult({ ok: false, error: '讀取檔案失敗，請重試一次。' });
    }
  };

  const handleConfirmImport = () => {
    if (!parsedResult || !parsedResult.ok) return;
    if (parsedResult.kind === 'json') {
      onImportJsonState(parsedResult.state);
      resetPicker();
      onClose();
    } else {
      onImportCsvTransactions(parsedResult.transactions, csvMode);
      resetPicker();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-card-surface border-2 border-light-wood p-5 sm:p-6 shadow-2xl flex flex-col gap-5 animate-toast-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl" aria-hidden="true">folder_zip</span>
            </div>
            <div>
              <h3 id="backup-modal-title" className="font-headline text-lg sm:text-xl font-bold text-on-surface">
                本機資料備份與還原
              </h3>
              <p className="text-xs text-on-surface-variant">
                所有資料皆儲存於你的裝置本機，隨時匯出或跨裝置手動匯入
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="關閉備份視窗"
            className="w-8 h-8 rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
          </button>
        </div>

        {/* Current Data Summary */}
        <div className="grid grid-cols-4 gap-2 bg-surface-container-low rounded-xl border border-outline-variant p-3 text-center">
          <div>
            <span className="block text-[11px] text-on-surface-variant font-semibold">記帳紀錄</span>
            <span className="font-display text-base font-bold text-on-surface tabular-nums">
              {state.transactions.length} 筆
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-on-surface-variant font-semibold">世界場景</span>
            <span className="font-display text-base font-bold text-primary tabular-nums">
              {unlockedScenesCount} / 10
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-on-surface-variant font-semibold">主題服裝</span>
            <span className="font-display text-base font-bold text-secondary tabular-nums">
              {unlockedCostumesCount} / 10
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-on-surface-variant font-semibold">金黃香蕉</span>
            <span className="font-display text-base font-bold text-on-honey-gold tabular-nums">
              {state.bananas} 根
            </span>
          </div>
        </div>

        {/* Export Section */}
        <section className="flex flex-col gap-2.5">
          <h4 className="font-title text-sm font-bold text-on-surface flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-primary" aria-hidden="true">download</span>
            <span>匯出資料到本機</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-sage-primary/60 bg-primary-container/20 p-3.5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-title text-sm font-bold text-on-surface">完整遊戲備份 (.json)</span>
                  <span className="px-2 py-0.5 rounded bg-primary text-on-primary text-[10px] font-bold">
                    推薦還原用
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  完整保存記帳紀錄、已解鎖場景、服裝造型、香蕉與猴子穿搭。
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportJson}
                className="w-full py-2 px-3 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-xs font-semibold hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">data_object</span>
                <span>下載完整備份 (.json)</span>
              </button>
            </div>

            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-3.5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-title text-sm font-bold text-on-surface">記帳明細表格 (.csv)</span>
                  <span className="px-2 py-0.5 rounded bg-honey-gold/60 text-on-honey-gold text-[10px] font-bold">
                    Excel 適用
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  依標準 11 欄格式輸出／匯入：日期、類型、支出帳戶、收入帳戶、分類、項目、金額、貨幣、發票號碼、備註、標籤。
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="w-full py-2 px-3 rounded-xl bg-honey-gold text-on-honey-gold border-b-4 border-secondary text-xs font-semibold hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">table_view</span>
                <span>下載記帳表格 (.csv)</span>
              </button>
            </div>
          </div>
        </section>

        {/* Import Section */}
        <section className="flex flex-col gap-2.5 pt-2 border-t border-outline-variant">
          <h4 className="font-title text-sm font-bold text-on-surface flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-secondary" aria-hidden="true">upload_file</span>
            <span>從本機檔案匯入還原</span>
          </h4>
          <p className="text-xs text-on-surface-variant">
            支援匯入 <strong className="text-on-surface">.json</strong>（完整還原記帳與場景服裝進度）或{' '}
            <strong className="text-on-surface">.csv</strong>（匯入記帳收支明細）。
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv,application/json,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 px-4 rounded-xl border-2 border-dashed border-outline bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-base text-primary" aria-hidden="true">folder_open</span>
              <span>{selectedFileName ? `已選擇：${selectedFileName}` : '選擇 .json 或 .csv 備份檔案'}</span>
            </button>
            {selectedFileName && (
              <button
                type="button"
                onClick={resetPicker}
                aria-label="清除已選檔案"
                className="px-3 py-2.5 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface text-xs font-semibold cursor-pointer"
              >
                清除
              </button>
            )}
          </div>

          {/* Preview & Confirmation */}
          {parsedResult && !parsedResult.ok && (
            <div className="rounded-xl bg-error-container text-on-error-container border border-coral-alert/40 px-3.5 py-2.5 text-xs font-semibold flex items-start gap-2">
              <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">error</span>
              <span>{parsedResult.error}</span>
            </div>
          )}

          {parsedResult && parsedResult.ok && parsedResult.kind === 'json' && (
            <div className="rounded-xl bg-primary-container/35 border border-sage-primary p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-primary flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">verified</span>
                  已驗證完整備份檔案 (.json)
                </span>
                {parsedResult.summary.exportedAt && (
                  <span className="text-[11px] text-on-surface-variant">
                    匯出於 {new Date(parsedResult.summary.exportedAt).toLocaleDateString('zh-TW')}
                  </span>
                )}
              </div>

              <p className="text-xs text-on-surface leading-relaxed">
                內容包含 <strong>{parsedResult.summary.txCount} 筆</strong>記帳紀錄、
                <strong>{parsedResult.summary.sceneCount} / 10 個</strong>解鎖場景、
                <strong>{parsedResult.summary.costumeCount} / 10 套</strong>服裝與{' '}
                <strong>{parsedResult.summary.bananas} 根</strong>香蕉。確認後將覆寫目前進度。
              </p>

              <button
                type="button"
                onClick={handleConfirmImport}
                className="w-full py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container text-xs font-bold hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer"
              >
                確認覆寫並還原完整資料
              </button>
            </div>
          )}

          {parsedResult && parsedResult.ok && parsedResult.kind === 'csv' && (
            <div className="rounded-xl bg-secondary-container/45 border border-secondary/60 p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-on-secondary-container flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">table_chart</span>
                  已讀取 {parsedResult.transactions.length} 筆記帳明細 (.csv)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCsvMode('merge')}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    csvMode === 'merge'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-card-surface text-on-surface border-outline-variant'
                  }`}
                >
                  加入現有帳本（保留場景服裝）
                </button>
                <button
                  type="button"
                  onClick={() => setCsvMode('replace')}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    csvMode === 'replace'
                      ? 'bg-error text-on-error border-error'
                      : 'bg-card-surface text-on-surface border-outline-variant'
                  }`}
                >
                  取代現有記帳（保留場景服裝）
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmImport}
                className="w-full py-2.5 rounded-xl bg-honey-gold text-on-honey-gold border-b-4 border-secondary text-xs font-bold hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer"
              >
                確認匯入 {parsedResult.transactions.length} 筆記帳紀錄
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
