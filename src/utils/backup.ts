import {
  ALL_COSTUMES,
  ALL_SCENES,
  EMPTY_PROP_INVENTORY,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  INITIAL_APP_STATE,
  MONKEYS,
} from '../data/initialData';
import { AppState, CostumeId, PropId, SceneId, Transaction, TransactionType } from '../types/app';

export interface BackupSummary {
  txCount: number;
  sceneCount: number;
  costumeCount: number;
  bananas: number;
  exportedAt?: string;
}

export interface FullBackupPayload {
  app: 'SaveMoneyOrSaveMonkey';
  version: 1;
  exportedAt: string;
  state: AppState;
}

export type ParsedImportResult =
  | {
      ok: true;
      kind: 'json';
      state: AppState;
      summary: BackupSummary;
    }
  | {
      ok: true;
      kind: 'csv';
      transactions: Transaction[];
    }
  | {
      ok: false;
      error: string;
    };

const VALID_SCENE_IDS = new Set<string>(ALL_SCENES.map((s) => s.id));
const VALID_COSTUME_IDS = new Set<string>(ALL_COSTUMES.map((c) => c.id));
const VALID_MONKEY_IDS = new Set<number>(MONKEYS.map((m) => m.id));

function getDateSlug(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function sortTransactionsByDateDesc(list: Transaction[]): Transaction[] {
  return [...list].sort((a, b) => {
    const keyA = `${a.date}T${(a.timePart || '00:00').padStart(5, '0')}`;
    const keyB = `${b.date}T${(b.timePart || '00:00').padStart(5, '0')}`;
    if (keyA !== keyB) return keyB.localeCompare(keyA);
    return b.id.localeCompare(a.id, undefined, { numeric: true });
  });
}

function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportFullBackupJson(state: AppState): string {
  const payload: FullBackupPayload = {
    app: 'SaveMoneyOrSaveMonkey',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  const filename = `save-money-monkey-backup-${getDateSlug()}.json`;
  triggerFileDownload(JSON.stringify(payload, null, 2), filename, 'application/json;charset=utf-8');
  return filename;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  // Mitigate CSV formula injection while preserving plain numbers and normal text
  const safeStr =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safeStr)) {
    return `"${safeStr.replace(/"/g, '""')}"`;
  }
  return safeStr;
}

function formatCsvDateTime(date: string, timePart?: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const dateStr = match
    ? `${match[1]}/${Number(match[2])}/${Number(match[3])}`
    : date.trim();
  const timeStr = timePart && /^\d{1,2}:\d{2}$/.test(timePart.trim()) ? timePart.trim() : '00:00';
  return `${dateStr} ${timeStr}`;
}

function parseCsvDateTime(raw: string): { date: string; timePart?: string } {
  const trimmed = raw.trim();
  // Match YYYY/M/D HH:mm, YYYY-MM-DD HH:mm, YYYY/M/D, or YYYY-MM-DD
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}:\d{2})(?::\d{2})?)?/.exec(trimmed);
  if (!match) {
    return { date: getDateSlug() };
  }
  const y = match[1];
  const m = String(Number(match[2])).padStart(2, '0');
  const d = String(Number(match[3])).padStart(2, '0');
  const timePart = match[4]
    ? match[4]
        .split(':')
        .map((part) => part.padStart(2, '0'))
        .join(':')
    : undefined;
  return { date: `${y}-${m}-${d}`, timePart };
}

export function exportTransactionsCsv(transactions: Transaction[]): string {
  const headers = [
    '日期',
    '類型',
    '支出帳戶',
    '收入帳戶',
    '分類',
    '項目',
    '金額',
    '貨幣',
    '發票號碼',
    '備註',
    '標籤',
  ];
  const rows = transactions.map((tx) => [
    escapeCsvCell(formatCsvDateTime(tx.date, tx.timePart)),
    escapeCsvCell(tx.type === 'income' ? '收入' : '支出'),
    escapeCsvCell(tx.expenseAccount ?? (tx.type === 'expense' ? '現金' : '')),
    escapeCsvCell(tx.incomeAccount ?? (tx.type === 'income' ? '現金' : '')),
    escapeCsvCell(tx.category),
    escapeCsvCell(tx.title),
    escapeCsvCell(Math.round(tx.amount)),
    escapeCsvCell(tx.currency || 'TWD'),
    escapeCsvCell(tx.invoiceNumber || ''),
    escapeCsvCell(tx.note || ''),
    escapeCsvCell(tx.tags || ''),
  ]);
  const csvBody = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  // UTF-8 BOM ensures Microsoft Excel opens Traditional Chinese characters without garbled text
  const filename = `save-money-monkey-ledger-${getDateSlug()}.csv`;
  triggerFileDownload('\uFEFF' + csvBody, filename, 'text/csv;charset=utf-8');
  return filename;
}

const SHORT_CATEGORY_ICONS: Record<string, string> = {
  食: 'restaurant',
  衣: 'checkroom',
  住: 'home',
  行: 'directions_transit',
  育: 'menu_book',
  樂: 'celebration',
};

function resolveCategoryIcon(type: TransactionType, category: string): string {
  if (SHORT_CATEGORY_ICONS[category]) return SHORT_CATEGORY_ICONS[category];
  if (category === '他') return type === 'income' ? 'payments' : 'category';
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const matched = list.find((c) => c.label === category);
  if (matched) return matched.icon;
  return type === 'income' ? 'savings' : 'receipt_long';
}

function sanitizeTransaction(raw: unknown, idx: number): Transaction | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const type: TransactionType = obj.type === 'income' ? 'income' : obj.type === 'expense' ? 'expense' : 'expense';
  const amount = Number(obj.amount);
  if (!Number.isFinite(amount) || amount < 0) return null;

  const category =
    typeof obj.category === 'string' && obj.category.trim()
      ? obj.category.trim().slice(0, 30)
      : type === 'income'
        ? '他'
        : '他';

  const title =
    typeof obj.title === 'string' && obj.title.trim()
      ? obj.title.trim().slice(0, 80)
      : category;

  const date =
    typeof obj.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.date.trim())
      ? obj.date.trim()
      : getDateSlug();

  const timePart =
    typeof obj.timePart === 'string' && /^\d{1,2}:\d{2}$/.test(obj.timePart.trim())
      ? obj.timePart.trim()
      : undefined;

  const expenseAccount =
    typeof obj.expenseAccount === 'string' && obj.expenseAccount.trim()
      ? obj.expenseAccount.trim().slice(0, 40)
      : undefined;

  const incomeAccount =
    typeof obj.incomeAccount === 'string' && obj.incomeAccount.trim()
      ? obj.incomeAccount.trim().slice(0, 40)
      : undefined;

  const currency =
    typeof obj.currency === 'string' && obj.currency.trim()
      ? obj.currency.trim().slice(0, 10)
      : undefined;

  const invoiceNumber =
    typeof obj.invoiceNumber === 'string' && obj.invoiceNumber.trim()
      ? obj.invoiceNumber.trim().slice(0, 30)
      : undefined;

  const tags =
    typeof obj.tags === 'string' && obj.tags.trim()
      ? obj.tags.trim().slice(0, 80)
      : undefined;

  const note =
    typeof obj.note === 'string' && obj.note.trim() ? obj.note.trim().slice(0, 200) : undefined;

  const icon =
    typeof obj.icon === 'string' && obj.icon.trim()
      ? obj.icon.trim().slice(0, 40)
      : resolveCategoryIcon(type, category);

  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.trim().slice(0, 64)
      : `tx-import-${Date.now()}-${idx}`;

  const timeLabel =
    typeof obj.timeLabel === 'string' && obj.timeLabel.trim()
      ? obj.timeLabel.trim().slice(0, 60)
      : `${date}${timePart ? ` ${timePart}` : ''}・${category}`;

  return {
    id,
    title,
    amount: Math.round(amount),
    type,
    category,
    date,
    timePart,
    expenseAccount,
    incomeAccount,
    currency,
    invoiceNumber,
    tags,
    timeLabel,
    note,
    icon,
  };
}

function parseCsvMatrix(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

export function parseBackupFileContent(fileName: string, content: string): ParsedImportResult {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.csv')) {
    const rows = parseCsvMatrix(content);
    if (rows.length < 2) {
      return { ok: false, error: 'CSV 檔案內容為空，至少需要標題列與一筆交易資料。' };
    }

    const header = rows[0].map((h) => h.trim());
    const dateIdx = header.findIndex((h) => h === '日期' || h.toLowerCase() === 'date');
    const typeIdx = header.findIndex((h) => h === '類型' || h.toLowerCase() === 'type');
    const expAccIdx = header.findIndex((h) => h === '支出帳戶' || h.toLowerCase() === 'expenseaccount');
    const incAccIdx = header.findIndex((h) => h === '收入帳戶' || h.toLowerCase() === 'incomeaccount');
    const catIdx = header.findIndex((h) => h === '分類' || h.toLowerCase() === 'category');
    const titleIdx = header.findIndex((h) => h === '項目' || h === '項目名稱' || h.toLowerCase() === 'title');
    const amtIdx = header.findIndex((h) => h === '金額' || h.toLowerCase() === 'amount');
    const currIdx = header.findIndex((h) => h === '貨幣' || h.toLowerCase() === 'currency');
    const invIdx = header.findIndex((h) => h === '發票號碼' || h.toLowerCase() === 'invoice');
    const noteIdx = header.findIndex((h) => h === '備註' || h.toLowerCase() === 'note');
    const tagsIdx = header.findIndex((h) => h === '標籤' || h.toLowerCase() === 'tags');

    if (amtIdx === -1 || (typeIdx === -1 && titleIdx === -1)) {
      return {
        ok: false,
        error: 'CSV 欄位格式不符合（需包含「日期,類型,支出帳戶,收入帳戶,分類,項目,金額,貨幣,發票號碼,備註,標籤」）。',
      };
    }

    const imported: Transaction[] = [];
    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      const rawType = (typeIdx >= 0 ? cols[typeIdx] || '' : '').trim().toLowerCase();
      if (!rawType && !(cols[titleIdx] || '').trim() && !(cols[amtIdx] || '').trim()) {
        continue;
      }
      const type: TransactionType =
        rawType === '收入' || rawType === 'income' ? 'income' : 'expense';
      const cleanedAmt = (cols[amtIdx] || '').replace(/[NT$,\s]/g, '');
      const rawAmt = cleanedAmt === '' ? NaN : Number(cleanedAmt);
      if (!Number.isFinite(rawAmt) || rawAmt < 0) continue;

      const { date, timePart } = parseCsvDateTime(dateIdx >= 0 ? cols[dateIdx] || '' : '');
      const category = (catIdx >= 0 ? cols[catIdx] || '' : '').trim() || '他';
      const title = (titleIdx >= 0 ? cols[titleIdx] || '' : '').trim() || category;
      const expenseAccount = (expAccIdx >= 0 ? cols[expAccIdx] || '' : '').trim();
      const incomeAccount = (incAccIdx >= 0 ? cols[incAccIdx] || '' : '').trim();
      const currency = (currIdx >= 0 ? cols[currIdx] || '' : '').trim() || 'TWD';
      const invoiceNumber = (invIdx >= 0 ? cols[invIdx] || '' : '').trim();
      const rawNote = (noteIdx >= 0 ? cols[noteIdx] || '' : '').trim().replace(/^'/, '');
      const tags = (tagsIdx >= 0 ? cols[tagsIdx] || '' : '').trim();

      imported.push({
        id: `tx-csv-${Date.now()}-${i}`,
        title: title.slice(0, 80),
        amount: Math.round(rawAmt),
        type,
        category: category.slice(0, 30),
        date,
        timePart,
        expenseAccount: expenseAccount ? expenseAccount.slice(0, 40) : undefined,
        incomeAccount: incomeAccount ? incomeAccount.slice(0, 40) : undefined,
        currency: currency.slice(0, 10),
        invoiceNumber: invoiceNumber ? invoiceNumber.slice(0, 30) : undefined,
        tags: tags ? tags.slice(0, 80) : undefined,
        timeLabel: `${date}${timePart ? ` ${timePart}` : ''}・${category.slice(0, 20)}`,
        note: rawNote ? rawNote.slice(0, 200) : undefined,
        icon: resolveCategoryIcon(type, category),
      });
    }

    if (imported.length === 0) {
      return { ok: false, error: 'CSV 中找不到任何有效的交易紀錄列。' };
    }

    return { ok: true, kind: 'csv', transactions: sortTransactionsByDateDesc(imported) };
  }

  // JSON full backup parse
  try {
    const parsed = JSON.parse(content) as Partial<FullBackupPayload> | Partial<AppState>;
    const rawState: Partial<AppState> =
      parsed && typeof parsed === 'object' && 'state' in parsed && parsed.state && typeof parsed.state === 'object'
        ? parsed.state
        : (parsed as Partial<AppState>);

    if (!rawState || typeof rawState !== 'object' || !Array.isArray(rawState.transactions)) {
      return { ok: false, error: 'JSON 格式不正確，找不到有效的記帳與存檔資料。' };
    }

    const sanitizedTransactions = sortTransactionsByDateDesc(
      rawState.transactions
        .map((tx, idx) => sanitizeTransaction(tx, idx))
        .filter((tx): tx is Transaction => tx !== null),
    );

    const unlockedScenes = Array.isArray(rawState.unlockedSceneIds)
      ? Array.from(
          new Set<SceneId>([
            'office',
            ...(rawState.unlockedSceneIds.filter(
              (id): id is SceneId => typeof id === 'string' && VALID_SCENE_IDS.has(id),
            )),
          ]),
        )
      : INITIAL_APP_STATE.unlockedSceneIds;

    const unlockedCostumes = Array.isArray(rawState.unlockedCostumeIds)
      ? Array.from(
          new Set<CostumeId>([
            'business',
            ...(rawState.unlockedCostumeIds.filter(
              (id): id is CostumeId => typeof id === 'string' && VALID_COSTUME_IDS.has(id),
            )),
          ]),
        )
      : INITIAL_APP_STATE.unlockedCostumeIds;

    const monkeyCostumes: Record<number, CostumeId> = {};
    if (rawState.monkeyCostumes && typeof rawState.monkeyCostumes === 'object') {
      for (const [k, v] of Object.entries(rawState.monkeyCostumes)) {
        const numId = Number(k);
        if (
          VALID_MONKEY_IDS.has(numId) &&
          typeof v === 'string' &&
          VALID_COSTUME_IDS.has(v) &&
          unlockedCostumes.includes(v as CostumeId)
        ) {
          monkeyCostumes[numId] = v as CostumeId;
        }
      }
    }

    const activeSceneId: SceneId =
      typeof rawState.activeSceneId === 'string' &&
      unlockedScenes.includes(rawState.activeSceneId as SceneId)
        ? (rawState.activeSceneId as SceneId)
        : 'office';

    const claimedIds = Array.isArray(rawState.claimedIds)
      ? Array.from(new Set(rawState.claimedIds.filter((id): id is string => typeof id === 'string')))
      : INITIAL_APP_STATE.claimedIds;

    const propInventory: Record<PropId, number> = { ...EMPTY_PROP_INVENTORY };
    if (rawState.propInventory && typeof rawState.propInventory === 'object') {
      for (const key of Object.keys(EMPTY_PROP_INVENTORY) as PropId[]) {
        const val = (rawState.propInventory as Record<string, unknown>)[key];
        if (typeof val === 'number' && Number.isFinite(val)) {
          propInventory[key] = Math.max(0, Math.round(val));
        }
      }
    }

    const rainbowMonkeyUntil: Record<number, number> = {};
    if (rawState.rainbowMonkeyUntil && typeof rawState.rainbowMonkeyUntil === 'object') {
      for (const [k, v] of Object.entries(rawState.rainbowMonkeyUntil)) {
        const numId = Number(k);
        if (VALID_MONKEY_IDS.has(numId) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
          rainbowMonkeyUntil[numId] = Math.round(v);
        }
      }
    }

    const nextState: AppState = {
      transactions: sanitizedTransactions,
      soundOn: typeof rawState.soundOn === 'boolean' ? rawState.soundOn : true,
      panicMode: Boolean(rawState.panicMode),
      bananas:
        typeof rawState.bananas === 'number' && Number.isFinite(rawState.bananas)
          ? Math.max(0, Math.round(rawState.bananas))
          : INITIAL_APP_STATE.bananas,
      coins:
        typeof rawState.coins === 'number' && Number.isFinite(rawState.coins)
          ? Math.max(0, Math.round(rawState.coins))
          : INITIAL_APP_STATE.coins,
      propInventory,
      rainbowMonkeyUntil,
      dailyExpenseRewardDate:
        typeof rawState.dailyExpenseRewardDate === 'string'
          ? rawState.dailyExpenseRewardDate.slice(0, 12)
          : '',
      dailyExpenseRewardCount:
        typeof rawState.dailyExpenseRewardCount === 'number' &&
        Number.isFinite(rawState.dailyExpenseRewardCount)
          ? Math.max(0, Math.round(rawState.dailyExpenseRewardCount))
          : 0,
      doubleCoinBonusCharges:
        typeof rawState.doubleCoinBonusCharges === 'number' &&
        Number.isFinite(rawState.doubleCoinBonusCharges)
          ? Math.max(0, Math.round(rawState.doubleCoinBonusCharges))
          : 0,
      bananasFedCount:
        typeof rawState.bananasFedCount === 'number' && Number.isFinite(rawState.bananasFedCount)
          ? Math.max(0, Math.round(rawState.bananasFedCount))
          : 0,
      monkeyInteractedCount:
        typeof rawState.monkeyInteractedCount === 'number' &&
        Number.isFinite(rawState.monkeyInteractedCount)
          ? Math.max(0, Math.round(rawState.monkeyInteractedCount))
          : 0,
      visitedWardrobe: Boolean(rawState.visitedWardrobe),
      visitedReports: Boolean(rawState.visitedReports),
      claimedIds,
      selectedMonkeyId:
        typeof rawState.selectedMonkeyId === 'number' && VALID_MONKEY_IDS.has(rawState.selectedMonkeyId)
          ? rawState.selectedMonkeyId
          : 1,
      peakBalance:
        typeof rawState.peakBalance === 'number' && Number.isFinite(rawState.peakBalance)
          ? Math.max(0, Math.round(rawState.peakBalance))
          : 0,
      activeSceneId,
      unlockedSceneIds: unlockedScenes,
      unlockedCostumeIds: unlockedCostumes,
      monkeyCostumes,
      overrideBalance: null,
      overrideIncome: null,
      overrideExpense: null,
    };

    const exportedAt =
      parsed && typeof parsed === 'object' && 'exportedAt' in parsed && typeof parsed.exportedAt === 'string'
        ? parsed.exportedAt
        : undefined;

    return {
      ok: true,
      kind: 'json',
      state: nextState,
      summary: {
        txCount: sanitizedTransactions.length,
        sceneCount: unlockedScenes.filter((id) => id !== 'office').length,
        costumeCount: unlockedCostumes.filter((id) => id !== 'business').length,
        bananas: nextState.bananas,
        exportedAt,
      },
    };
  } catch {
    return { ok: false, error: '無法解析檔案，請確認選擇的是有效的 .json 完整備份檔或 .csv 記帳表格。' };
  }
}
