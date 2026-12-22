import { useCallback, useEffect, useMemo, useState } from 'react';
import { AchievementsView } from './components/AchievementsView';
import { BackupModal } from './components/BackupModal';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { MonkeyCostumeModal } from './components/MonkeyCostumeModal';
import { MonkeyDetailModal } from './components/MonkeyDetailModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ReportsView } from './components/ReportsView';
import { ShopView } from './components/ShopView';
import { ToastContainer } from './components/ToastContainer';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsView } from './components/TransactionsView';
import { WardrobeView } from './components/WardrobeView';
import {
  ACHIEVEMENTS,
  ALL_COSTUMES,
  ALL_SCENES,
  DAILY_EXPENSE_REWARD_LIMIT,
  EMPTY_PROP_INVENTORY,
  evaluateTaskStatus,
  getCostumeById,
  getCostumeStageLabel,
  getMonkeyOutfitStage,
  getNextUnlockMilestone,
  getPropById,
  INITIAL_APP_STATE,
  MONKEYS,
  RAINBOW_DURATION_MS,
  SHOP_PROPS,
} from './data/initialData';
import {
  AppState,
  CostumeId,
  MonkeyDefinition,
  PageView,
  PropId,
  SceneId,
  ToastItem,
  Transaction,
  TransactionType,
} from './types/app';
import { sortTransactionsByDateDesc } from './utils/backup';
import { playSound } from './utils/sound';

const STORAGE_KEY = 'save-money-or-save-monkey-state-v2';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const unlocked = Array.isArray(parsed.unlockedSceneIds) && parsed.unlockedSceneIds.length > 0
      ? (parsed.unlockedSceneIds.includes('office')
          ? parsed.unlockedSceneIds
          : (['office', ...parsed.unlockedSceneIds] as SceneId[]))
      : INITIAL_APP_STATE.unlockedSceneIds;

    const unlockedCostumes =
      Array.isArray(parsed.unlockedCostumeIds) && parsed.unlockedCostumeIds.length > 0
        ? (parsed.unlockedCostumeIds.includes('business')
            ? parsed.unlockedCostumeIds
            : (['business', ...parsed.unlockedCostumeIds] as CostumeId[]))
        : INITIAL_APP_STATE.unlockedCostumeIds;

    const monkeyCostumes: Record<number, CostumeId> =
      parsed.monkeyCostumes && typeof parsed.monkeyCostumes === 'object'
        ? parsed.monkeyCostumes
        : {};

    const propInventory: Record<PropId, number> = { ...INITIAL_APP_STATE.propInventory };
    if (parsed.propInventory && typeof parsed.propInventory === 'object') {
      for (const key of Object.keys(EMPTY_PROP_INVENTORY) as PropId[]) {
        const val = (parsed.propInventory as Record<string, unknown>)[key];
        if (typeof val === 'number' && Number.isFinite(val)) {
          propInventory[key] = Math.max(0, Math.round(val));
        }
      }
    }

    const rainbowMonkeyUntil: Record<number, number> = {};
    if (parsed.rainbowMonkeyUntil && typeof parsed.rainbowMonkeyUntil === 'object') {
      for (const [k, v] of Object.entries(parsed.rainbowMonkeyUntil)) {
        const numId = Number(k);
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          rainbowMonkeyUntil[numId] = Math.round(v);
        }
      }
    }

    return {
      ...INITIAL_APP_STATE,
      ...parsed,
      transactions: Array.isArray(parsed.transactions)
        ? sortTransactionsByDateDesc(parsed.transactions)
        : INITIAL_APP_STATE.transactions,
      unlockedSceneIds: unlocked,
      unlockedCostumeIds: unlockedCostumes,
      monkeyCostumes,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
        ? Math.max(0, Math.round(parsed.coins))
        : INITIAL_APP_STATE.coins,
      propInventory,
      rainbowMonkeyUntil,
      dailyExpenseRewardDate:
        typeof parsed.dailyExpenseRewardDate === 'string' ? parsed.dailyExpenseRewardDate : '',
      dailyExpenseRewardCount:
        typeof parsed.dailyExpenseRewardCount === 'number' && Number.isFinite(parsed.dailyExpenseRewardCount)
          ? Math.max(0, Math.round(parsed.dailyExpenseRewardCount))
          : 0,
      doubleCoinBonusCharges:
        typeof parsed.doubleCoinBonusCharges === 'number' && Number.isFinite(parsed.doubleCoinBonusCharges)
          ? Math.max(0, Math.round(parsed.doubleCoinBonusCharges))
          : 0,
      activeSceneId: parsed.activeSceneId && unlocked.includes(parsed.activeSceneId)
        ? parsed.activeSceneId
        : 'office',
      bananasFedCount: typeof parsed.bananasFedCount === 'number' ? parsed.bananasFedCount : 0,
      monkeyInteractedCount:
        typeof parsed.monkeyInteractedCount === 'number' ? parsed.monkeyInteractedCount : 0,
      visitedWardrobe: Boolean(parsed.visitedWardrobe),
      visitedReports: Boolean(parsed.visitedReports),
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [currentView, setCurrentView] = useState<PageView>('dashboard');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txModalType, setTxModalType] = useState<TransactionType>('income');
  const [detailMonkey, setDetailMonkey] = useState<MonkeyDefinition | null>(null);
  const [costumePickerMonkeyId, setCostumePickerMonkeyId] = useState<number | null>(null);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [pendingSceneProp, setPendingSceneProp] = useState<PropId | null>(null);
  const [activePresetAmount, setActivePresetAmount] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    if (
      state.overrideIncome !== null &&
      state.overrideExpense !== null &&
      state.overrideBalance !== null
    ) {
      return {
        totalIncome: state.overrideIncome,
        totalExpense: state.overrideExpense,
        balance: state.overrideBalance,
      };
    }

    const inc = state.transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const exp = state.transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      totalIncome: inc,
      totalExpense: exp,
      balance: Math.max(0, inc - exp),
    };
  }, [state.transactions, state.overrideIncome, state.overrideExpense, state.overrideBalance]);

  // Track peakBalance automatically
  useEffect(() => {
    if (balance > state.peakBalance) {
      setState((prev) => ({
        ...prev,
        peakBalance: Math.max(prev.peakBalance, balance),
      }));
    }
  }, [balance, state.peakBalance]);

  const unlockedMonkeyCount = useMemo(
    () => MONKEYS.filter((m) => balance >= m.unlockThreshold).length,
    [balance],
  );

  const taskMetrics = useMemo(
    () => ({
      balance,
      totalIncome,
      totalExpense,
      transactions: state.transactions,
      bananasFedCount: state.bananasFedCount,
      monkeyInteractedCount: state.monkeyInteractedCount,
      visitedWardrobe: state.visitedWardrobe,
      visitedReports: state.visitedReports,
      unlockedSceneCount: state.unlockedSceneIds.length,
    }),
    [
      balance,
      totalIncome,
      totalExpense,
      state.transactions,
      state.bananasFedCount,
      state.monkeyInteractedCount,
      state.visitedWardrobe,
      state.visitedReports,
      state.unlockedSceneIds.length,
    ],
  );

  const claimableCount = useMemo(() => {
    let count = 0;
    for (const a of ACHIEVEMENTS) {
      if (state.claimedIds.includes(a.id)) continue;
      if (evaluateTaskStatus(a.id, taskMetrics).ready) count++;
    }
    return count;
  }, [state.claimedIds, taskMetrics]);

  const handleNavigate = (view: PageView) => {
    playSound('click', state.soundOn);
    if (view === 'wardrobe' && !state.visitedWardrobe) {
      setState((prev) => ({ ...prev, visitedWardrobe: true }));
    } else if (view === 'reports' && !state.visitedReports) {
      setState((prev) => ({ ...prev, visitedReports: true }));
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    const next = !state.soundOn;
    setState((prev) => ({ ...prev, soundOn: next }));
    if (next) playSound('click', true);
  };

  const handleOpenTxModal = (type: TransactionType) => {
    playSound('click', state.soundOn);
    setTxModalType(type);
    setTxModalOpen(true);
  };

  const handleAddTransaction = (payload: {
    type: TransactionType;
    title: string;
    amount: number;
    category: string;
    icon: string;
    date: string;
    note?: string;
  }) => {
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: payload.title,
      amount: payload.amount,
      type: payload.type,
      category: payload.category,
      date: payload.date,
      timeLabel: `剛剛・${payload.category}`,
      note: payload.note,
      icon: payload.icon,
    };

    const prevBalance = balance;
    const nextIncome =
      payload.type === 'income' ? totalIncome + payload.amount : totalIncome;
    const nextExpense =
      payload.type === 'expense' ? totalExpense + payload.amount : totalExpense;
    const nextBalance = Math.max(0, nextIncome - nextExpense);

    // Detect milestone progression or regression across all 7 monkeys & 6 stages
    const prevUnlocked = MONKEYS.flatMap((m) =>
      m.outfitStages.filter((s) => prevBalance >= s.threshold),
    );
    const nextUnlocked = MONKEYS.flatMap((m) =>
      m.outfitStages.filter((s) => nextBalance >= s.threshold),
    );
    const gainedStep = nextUnlocked.length > prevUnlocked.length;
    const isEmptyCrisis = payload.type === 'expense' && nextBalance < 10000;
    const lostMonkeys =
      payload.type === 'expense'
        ? MONKEYS.filter(
            (m) => prevBalance >= m.unlockThreshold && nextBalance < m.unlockThreshold,
          )
        : [];
    const strippedEntries =
      payload.type === 'expense'
        ? MONKEYS.map((m) => ({
            monkey: m,
            prevStage: getMonkeyOutfitStage(m, prevBalance),
            nextStage: getMonkeyOutfitStage(m, nextBalance),
          })).filter((entry) => entry.nextStage >= 0 && entry.prevStage > entry.nextStage)
        : [];

    const todayKey = new Date().toISOString().slice(0, 10);
    const curDailyExpCount =
      state.dailyExpenseRewardDate === todayKey ? state.dailyExpenseRewardCount : 0;
    let baseCoins = 0;
    let earnedExpenseReward = false;
    let mindfulBonus = false;

    if (payload.type === 'income') {
      baseCoins = 20;
    } else if (
      !isEmptyCrisis &&
      lostMonkeys.length === 0 &&
      curDailyExpCount < DAILY_EXPENSE_REWARD_LIMIT
    ) {
      baseCoins = 10;
      earnedExpenseReward = true;
      if (
        (payload.category === '餐飲' || payload.category === '交通') &&
        payload.amount <= 350
      ) {
        baseCoins += 15;
        mindfulBonus = true;
      }
    }

    const usedDoubleMagnet = baseCoins > 0 && state.doubleCoinBonusCharges > 0;
    const earnedCoins = usedDoubleMagnet ? baseCoins * 2 : baseCoins;

    setActivePresetAmount(null);
    setState((prev) => ({
      ...prev,
      transactions: sortTransactionsByDateDesc([newTx, ...prev.transactions]),
      coins: prev.coins + earnedCoins,
      doubleCoinBonusCharges: usedDoubleMagnet
        ? Math.max(0, prev.doubleCoinBonusCharges - 1)
        : prev.doubleCoinBonusCharges,
      dailyExpenseRewardDate: earnedExpenseReward ? todayKey : prev.dailyExpenseRewardDate,
      dailyExpenseRewardCount: earnedExpenseReward
        ? curDailyExpCount + 1
        : prev.dailyExpenseRewardDate === todayKey
          ? prev.dailyExpenseRewardCount
          : 0,
      panicMode: payload.type === 'income' ? false : isEmptyCrisis,
      peakBalance: Math.max(prev.peakBalance, nextBalance),
      overrideBalance: prev.overrideBalance !== null ? nextBalance : null,
      overrideIncome: prev.overrideIncome !== null ? nextIncome : null,
      overrideExpense: prev.overrideExpense !== null ? nextExpense : null,
    }));

    setTxModalOpen(false);
    const coinSuffix =
      earnedCoins > 0
        ? `（+${earnedCoins} 金幣${usedDoubleMagnet ? '・磁鐵雙倍！' : ''}）`
        : '';

    if (payload.type === 'income') {
      if (gainedStep) {
        playSound('unlock', state.soundOn);
        const latestMonkey = MONKEYS.slice()
          .reverse()
          .find((m) => nextBalance >= m.unlockThreshold && prevBalance < m.unlockThreshold);
        addToast({
          variant: 'success',
          title: `存款升級成功！${coinSuffix}`,
          message: latestMonkey
            ? `歡迎「${latestMonkey.fullName}」加入辦公室！`
            : '恭喜解鎖全新猴子服裝裝備！',
        });
      } else {
        playSound('income', state.soundOn);
        addToast({
          variant: 'success',
          title: `記帳成功！${coinSuffix}`,
          message: `已存入 NT$ ${payload.amount.toLocaleString('zh-TW')}，猴子們活力滿滿！`,
        });
      }
    } else {
      playSound('expense', state.soundOn);
      if (isEmptyCrisis) {
        addToast({
          variant: 'warning',
          title: '存款不足警報・全員撤離！',
          message: '存款低於 NT$ 10,000，所有猴子已脫光離開辦公室，快存一筆把它們找回來！',
        });
      } else if (lostMonkeys.length > 0) {
        const escapedNames = lostMonkeys.map((m) => m.fullName).join('、');
        addToast({
          variant: 'warning',
          title: `脫光逃跑！${lostMonkeys[lostMonkeys.length - 1].fullName}撤離了`,
          message:
            lostMonkeys.length === 1
              ? `餘額低於門檻，「${escapedNames}」脫光後逃跑了！其餘猴子仍穿著對應階段的裝備。`
              : `餘額大幅下降，「${escapedNames}」共 ${lostMonkeys.length} 隻猴子脫光後逃跑了！`,
        });
      } else if (strippedEntries.length > 0) {
        const top = strippedEntries[strippedEntries.length - 1];
        const topCostumeId = state.monkeyCostumes[top.monkey.id] || 'business';
        const removedCount = top.prevStage - top.nextStage;
        const lostItemLabel = getCostumeStageLabel(topCostumeId, top.prevStage);
        addToast({
          variant: 'warning',
          title: `裝備減少！${top.monkey.fullName}少穿了${removedCount > 1 ? ` ${removedCount} 件` : '一件'}${coinSuffix}`,
          message:
            removedCount === 1
              ? `「${top.monkey.fullName}」脫掉了「${lostItemLabel}」（目前第 ${top.nextStage} / 5 階），其餘猴子照常留守！`
              : `「${top.monkey.fullName}」從第 ${top.prevStage} 階降到第 ${top.nextStage} / 5 階（脫掉「${lostItemLabel}」等裝備）。`,
        });
      } else {
        addToast({
          variant: earnedCoins > 0 ? 'success' : 'info',
          title: earnedCoins > 0 ? `誠實記帳有獎！${coinSuffix}` : '支出紀錄已儲存',
          message: mindfulBonus
            ? `理性控制「${payload.title}」NT$ ${payload.amount.toLocaleString('zh-TW')}，額外加碼節制獎！`
            : `已記錄「${payload.title}」NT$ ${payload.amount.toLocaleString('zh-TW')}，存款充足、猴子服裝完好無缺！`,
        });
      }
    }
  };

  const handleDeleteTransaction = (id: string) => {
    playSound('click', state.soundOn);
    setActivePresetAmount(null);
    setState((prev) => ({
      ...prev,
      overrideBalance: null,
      overrideIncome: null,
      overrideExpense: null,
      panicMode: false,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    addToast({
      variant: 'info',
      title: '已刪除交易紀錄',
      message: '總存款餘額與猴子辦公室已同步更新。',
    });
  };

  const handleSetDevBalance = (amount: number) => {
    const prevBalance = balance;
    setActivePresetAmount(amount);
    const simulatedExpense = 15000;
    const simulatedIncome = amount + simulatedExpense;

    if (amount > prevBalance) {
      playSound('unlock', state.soundOn);
      addToast({
        variant: 'success',
        title: '存款升級預覽！',
        message: `已切換至 NT$ ${amount.toLocaleString('zh-TW')}，查看解鎖的理財猴與裝備！`,
      });
    } else if (amount < prevBalance) {
      playSound('expense', state.soundOn);
      if (amount < 10000) {
        addToast({
          variant: 'warning',
          title: '存款不足警報！',
          message: '存款低於 1 萬，所有猴子已離開辦公室！',
        });
      }
    } else {
      playSound('click', state.soundOn);
    }

    setState((prev) => ({
      ...prev,
      panicMode: false,
      peakBalance: Math.max(prev.peakBalance, amount),
      overrideBalance: amount,
      overrideIncome: simulatedIncome,
      overrideExpense: simulatedExpense,
    }));
  };

  const handleTogglePanicPreview = () => {
    const nextPanic = !state.panicMode;
    playSound(nextPanic ? 'expense' : 'click', state.soundOn);
    setState((prev) => ({ ...prev, panicMode: nextPanic }));
    if (nextPanic) {
      addToast({
        variant: 'warning',
        title: '猴子崩潰逃跑警告！',
        message: '預覽存款大幅減少時，猴子脫掉裝備與驚慌逃離的狀態！',
      });
    }
  };

  const handleTestOutfitUnlock = () => {
    const nextStep = getNextUnlockMilestone(balance);
    if (!nextStep) {
      playSound('unlock', state.soundOn);
      addToast({
        variant: 'success',
        title: '已達最高成就！',
        message: '全部七隻猴子與全套公事包裝備皆已完全解鎖！',
      });
      return;
    }
    handleSetDevBalance(nextStep.threshold);
  };

  const handleResetAll = () => {
    playSound('click', state.soundOn);
    setActivePresetAmount(null);
    setState(INITIAL_APP_STATE);
    addToast({
      variant: 'info',
      title: '已重置所有資料',
      message: '恢復為初始帳本與預設猴子狀態。',
    });
  };

  const handleClaimReward = (id: string, reward: number, title: string) => {
    if (state.claimedIds.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    const unlockedScene = def?.unlockSceneId
      ? ALL_SCENES.find((s) => s.id === def.unlockSceneId)
      : undefined;
    const unlockedCostume = def?.unlockCostumeId
      ? ALL_COSTUMES.find((c) => c.id === def.unlockCostumeId)
      : undefined;

    const rewardCoins = def?.rewardCoins || 0;
    const rewardProp = def?.rewardPropId ? getPropById(def.rewardPropId) : undefined;

    playSound(unlockedScene || unlockedCostume || rewardProp ? 'unlock' : 'chime', state.soundOn);
    setState((prev) => ({
      ...prev,
      bananas: prev.bananas + reward,
      coins: prev.coins + rewardCoins,
      propInventory: rewardProp
        ? {
            ...prev.propInventory,
            [rewardProp.id]: (prev.propInventory[rewardProp.id] || 0) + 1,
          }
        : prev.propInventory,
      claimedIds: [...prev.claimedIds, id],
      unlockedSceneIds:
        unlockedScene && !prev.unlockedSceneIds.includes(unlockedScene.id)
          ? [...prev.unlockedSceneIds, unlockedScene.id]
          : prev.unlockedSceneIds,
      unlockedCostumeIds:
        unlockedCostume && !prev.unlockedCostumeIds.includes(unlockedCostume.id)
          ? [...prev.unlockedCostumeIds, unlockedCostume.id]
          : prev.unlockedCostumeIds,
    }));

    addToast({
      variant: 'success',
      title: unlockedCostume
        ? `解鎖新服裝：${unlockedCostume.name}！`
        : unlockedScene
          ? `解鎖新場景：${unlockedScene.name}！`
          : rewardProp
            ? `獲得道具：${rewardProp.name}！`
            : '獲得金黃香蕉！',
      message: unlockedCostume
        ? `完成「${title}」，領取 +${reward} 根香蕉！右鍵或長按任一猴子即可換穿！`
        : unlockedScene
          ? `完成每日任務「${title}」，領取 +${reward} 根香蕉並解鎖「${unlockedScene.name}」！`
          : rewardProp
            ? `完成「${title}」，獲得「${rewardProp.name}」x1、+${rewardCoins} 金幣與 +${reward} 香蕉！`
            : `完成「${title}」，領取 +${reward} 根香蕉！`,
    });
  };

  const handleOpenCostumePicker = (monkeyId: number) => {
    playSound('click', state.soundOn);
    setCostumePickerMonkeyId(monkeyId);
  };

  const handleSelectMonkeyCostume = (monkeyId: number, costumeId: CostumeId) => {
    if (!state.unlockedCostumeIds.includes(costumeId)) return;
    playSound('chime', state.soundOn);
    setState((prev) => ({
      ...prev,
      monkeyCostumes: {
        ...prev.monkeyCostumes,
        [monkeyId]: costumeId,
      },
    }));
    const monkey = MONKEYS.find((m) => m.id === monkeyId);
    const costume = getCostumeById(costumeId);
    addToast({
      variant: 'success',
      title: `${monkey?.name || '理財猴'}換新裝囉！`,
      message: `已穿戴「${costume.name}」！每隻猴子都可以各自搭配不同造型喔！`,
    });
  };

  const handleDevCompleteNextDailyTask = () => {
    const nextTask = ACHIEVEMENTS.find(
      (a) =>
        a.kind === 'daily' &&
        (!state.claimedIds.includes(a.id) ||
          (a.unlockSceneId && !state.unlockedSceneIds.includes(a.unlockSceneId))),
    );

    if (!nextTask) {
      playSound('unlock', state.soundOn);
      addToast({
        variant: 'info',
        title: '10 項每日任務與場景皆已解鎖！',
        message: '可自由在場景上方切換，或點擊「重置場景與每日任務」重新測試。',
      });
      return;
    }

    const scene = nextTask.unlockSceneId
      ? ALL_SCENES.find((s) => s.id === nextTask.unlockSceneId)
      : undefined;

    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      bananas: prev.claimedIds.includes(nextTask.id)
        ? prev.bananas
        : prev.bananas + nextTask.rewardBananas,
      claimedIds: prev.claimedIds.includes(nextTask.id)
        ? prev.claimedIds
        : [...prev.claimedIds, nextTask.id],
      unlockedSceneIds:
        scene && !prev.unlockedSceneIds.includes(scene.id)
          ? [...prev.unlockedSceneIds, scene.id]
          : prev.unlockedSceneIds,
      activeSceneId: scene ? scene.id : prev.activeSceneId,
    }));

    addToast({
      variant: 'success',
      title: scene ? `測試完成每日任務 → 切換至「${scene.name}」！` : '測試完成每日任務！',
      message: `已模擬完成「${nextTask.title}」（+${nextTask.rewardBananas} 香蕉）。`,
    });
  };

  const handleDevUnlockAllScenes = () => {
    const dailyIds = ACHIEVEMENTS.filter((a) => a.kind === 'daily').map((a) => a.id);
    const allSceneIds = ALL_SCENES.map((s) => s.id);
    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      claimedIds: Array.from(new Set([...prev.claimedIds, ...dailyIds])),
      unlockedSceneIds: Array.from(new Set([...prev.unlockedSceneIds, ...allSceneIds])),
    }));
    addToast({
      variant: 'success',
      title: '已解鎖全部 10 個世界場景！',
      message: '現在可以自由切換夏威夷、時代廣場、京都、太空站等所有場景測試！',
    });
  };

  const handleDevResetScenes = () => {
    const dailyIdSet = new Set(ACHIEVEMENTS.filter((a) => a.kind === 'daily').map((a) => a.id));
    playSound('click', state.soundOn);
    setState((prev) => ({
      ...prev,
      activeSceneId: 'office',
      unlockedSceneIds: ['office'],
      claimedIds: prev.claimedIds.filter((id) => !dailyIdSet.has(id)),
      bananasFedCount: 0,
      monkeyInteractedCount: 0,
      visitedWardrobe: false,
      visitedReports: false,
    }));
    addToast({
      variant: 'info',
      title: '已重置場景與每日任務',
      message: '所有擴充場景與每日任務進度已恢復為初始未解鎖狀態。',
    });
  };

  const handleDevCompleteNextOutfitTask = () => {
    const nextTask = ACHIEVEMENTS.find(
      (a) =>
        a.kind === 'outfit' &&
        (!state.claimedIds.includes(a.id) ||
          (a.unlockCostumeId && !state.unlockedCostumeIds.includes(a.unlockCostumeId))),
    );

    if (!nextTask || !nextTask.unlockCostumeId) {
      playSound('unlock', state.soundOn);
      addToast({
        variant: 'info',
        title: '10 套全套服裝皆已解鎖！',
        message: '右鍵或觸控長按任一隻猴子即可更換穿搭，或按重置重新測試。',
      });
      return;
    }

    const costume = getCostumeById(nextTask.unlockCostumeId);
    const unlockedList = MONKEYS.filter((m) => balance >= m.unlockThreshold);
    const targetMonkey = unlockedList[0] || MONKEYS[0];

    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      bananas: prev.claimedIds.includes(nextTask.id)
        ? prev.bananas
        : prev.bananas + nextTask.rewardBananas,
      claimedIds: prev.claimedIds.includes(nextTask.id)
        ? prev.claimedIds
        : [...prev.claimedIds, nextTask.id],
      unlockedCostumeIds: prev.unlockedCostumeIds.includes(costume.id)
        ? prev.unlockedCostumeIds
        : [...prev.unlockedCostumeIds, costume.id],
      monkeyCostumes: {
        ...prev.monkeyCostumes,
        [targetMonkey.id]: costume.id,
      },
    }));

    addToast({
      variant: 'success',
      title: `已解鎖並試穿「${costume.name}」！`,
      message: `${targetMonkey.name} 已換上新服裝！右鍵點擊或觸控長按任何猴子都能自由搭配造型！`,
    });
  };

  const handleDevUnlockAllCostumes = () => {
    const outfitTaskIds = ACHIEVEMENTS.filter((a) => a.kind === 'outfit').map((a) => a.id);
    const allCostumeIds = ALL_COSTUMES.map((c) => c.id);
    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      claimedIds: Array.from(new Set([...prev.claimedIds, ...outfitTaskIds])),
      unlockedCostumeIds: Array.from(new Set([...prev.unlockedCostumeIds, ...allCostumeIds])),
    }));
    addToast({
      variant: 'success',
      title: '已解鎖全部 10 套主題服裝！',
      message: '現在對場景中的任一猴子點滑鼠右鍵或觸控長按，即可從 11 種造型任意換裝！',
    });
  };

  const handleDevResetCostumes = () => {
    const outfitIdSet = new Set(ACHIEVEMENTS.filter((a) => a.kind === 'outfit').map((a) => a.id));
    playSound('click', state.soundOn);
    setState((prev) => ({
      ...prev,
      unlockedCostumeIds: ['business'],
      monkeyCostumes: {},
      claimedIds: prev.claimedIds.filter((id) => !outfitIdSet.has(id)),
    }));
    addToast({
      variant: 'info',
      title: '已重置所有服裝造型與任務',
      message: '所有猴子已恢復預設職場西裝與初始服裝解鎖進度。',
    });
  };

  const handleConsumeOneBanana = (monkeyName: string): boolean => {
    if (state.bananas < 1) {
      playSound('click', state.soundOn);
      addToast({
        variant: 'info',
        title: '香蕉庫存不足',
        message: '請先到「成就任務」完成任務領取金黃香蕉！',
      });
      return false;
    }

    playSound('chime', state.soundOn);
    setState((prev) => ({
      ...prev,
      bananas: Math.max(0, prev.bananas - 1),
      bananasFedCount: prev.bananasFedCount + 1,
    }));
    addToast({
      variant: 'success',
      title: '搶到香蕉啦！',
      message: `${monkeyName} 吃掉了 1 根金黃香蕉，滿足地摸摸肚子！`,
    });
    return true;
  };

  const handleBananaNotice = (title: string, message: string) => {
    playSound('click', state.soundOn);
    addToast({
      variant: 'info',
      title,
      message,
    });
  };

  const handleSelectScene = (sceneId: SceneId) => {
    if (!state.unlockedSceneIds.includes(sceneId)) return;
    playSound('click', state.soundOn);
    setState((prev) => ({ ...prev, activeSceneId: sceneId }));
    const found = ALL_SCENES.find((s) => s.id === sceneId);
    if (found) {
      addToast({
        variant: 'info',
        title: `已切換至「${found.name}」`,
        message: '猴子們已經帶著裝備移動到新場景囉！',
      });
    }
  };

  const handleImportJsonBackup = (restored: AppState) => {
    playSound('unlock', state.soundOn);
    setActivePresetAmount(null);
    setState({
      ...restored,
      transactions: sortTransactionsByDateDesc(restored.transactions),
    });
    addToast({
      variant: 'success',
      title: '完整資料還原成功！',
      message: `已還原 ${restored.transactions.length} 筆記帳紀錄、${Math.max(0, restored.unlockedSceneIds.length - 1)} 個場景與 ${Math.max(0, restored.unlockedCostumeIds.length - 1)} 套服裝！`,
    });
  };

  const handleImportCsvTransactions = (
    importedTxs: Transaction[],
    mode: 'merge' | 'replace',
  ) => {
    playSound('unlock', state.soundOn);
    setActivePresetAmount(null);
    setState((prev) => ({
      ...prev,
      overrideBalance: null,
      overrideIncome: null,
      overrideExpense: null,
      panicMode: false,
      transactions: sortTransactionsByDateDesc(
        mode === 'replace' ? importedTxs : [...importedTxs, ...prev.transactions],
      ),
    }));
    addToast({
      variant: 'success',
      title: mode === 'replace' ? '已取代記帳明細！' : '已匯入並合併記帳明細！',
      message: `成功匯入 ${importedTxs.length} 筆 CSV 交易紀錄，猴子辦公室已同步更新。`,
    });
  };

  const handleBuyProp = (propId: PropId) => {
    const prop = getPropById(propId);
    if (state.coins < prop.priceCoins) {
      playSound('click', state.soundOn);
      addToast({
        variant: 'info',
        title: '金幣不足',
        message: `購買「${prop.name}」需要 ${prop.priceCoins} 金幣，多記帳就能快速累積！`,
      });
      return;
    }
    playSound('chime', state.soundOn);
    setState((prev) => ({
      ...prev,
      coins: prev.coins - prop.priceCoins,
      propInventory: {
        ...prev.propInventory,
        [propId]: (prev.propInventory[propId] || 0) + 1,
      },
    }));
    addToast({
      variant: 'success',
      title: `已購買「${prop.name}」！`,
      message: '點「去場景玩」或回辦公室打開「道具袋」就能放出來吸引猴子！',
    });
  };

  const handleUsePropFromShop = (propId: PropId) => {
    if ((state.propInventory[propId] || 0) < 1) return;
    playSound('click', state.soundOn);
    setCurrentView('dashboard');
    setPendingSceneProp(propId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConsumePropFromBag = (propId: PropId): boolean => {
    if ((state.propInventory[propId] || 0) < 1) {
      addToast({
        variant: 'info',
        title: '道具庫存不足',
        message: '請先到「道具商店」購買或完成活動任務領取！',
      });
      return false;
    }
    playSound('click', state.soundOn);
    setState((prev) => ({
      ...prev,
      propInventory: {
        ...prev.propInventory,
        [propId]: Math.max(0, (prev.propInventory[propId] || 0) - 1),
      },
    }));
    return true;
  };

  const handleTriggerMysteryBoxRainbow = (monkeyId: number, monkeyName: string) => {
    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      rainbowMonkeyUntil: {
        ...prev.rainbowMonkeyUntil,
        [monkeyId]: Date.now() + RAINBOW_DURATION_MS,
      },
    }));
    addToast({
      variant: 'success',
      title: `${monkeyName} 變成彩虹猴啦！`,
      message: '驚喜箱噴出七彩氣體，彩虹毛色與光環將持續 1 小時！',
    });
  };

  const handleActivateCoinMagnet = () => {
    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      doubleCoinBonusCharges: prev.doubleCoinBonusCharges + 3,
    }));
    addToast({
      variant: 'success',
      title: '招財金幣磁鐵已啟動！',
      message: '接下來 3 筆收入或誠實支出獎勵金幣全部翻倍！',
    });
  };

  const handleCalmPanicByTub = (monkeyName: string) => {
    playSound('chime', state.soundOn);
    setState((prev) => ({
      ...prev,
      panicMode: false,
    }));
    addToast({
      variant: 'success',
      title: `${monkeyName} 泡澡放鬆成功！`,
      message: '暖心抹茶澡盆療癒了整間辦公室，危機警報已解除！',
    });
  };

  const handleTriggerPinataBonus = () => {
    playSound('unlock', state.soundOn);
    setState((prev) => ({
      ...prev,
      bananas: prev.bananas + 3,
    }));
    addToast({
      variant: 'success',
      title: '香蕉皮納塔爆開！+3 根香蕉',
      message: '滿天香蕉雨讓全體猴子超開心，快來餵香蕉互動吧！',
    });
  };

  const handleTriggerWheelCoins = (monkeyName: string) => {
    playSound('chime', state.soundOn);
    setState((prev) => ({
      ...prev,
      coins: prev.coins + 25,
    }));
    addToast({
      variant: 'success',
      title: `${monkeyName} 跑出 +25 金幣！`,
      message: '元氣滾輪高速發電成功，甩出額外金幣獎勵！',
    });
  };

  const handleDevGrantPropsAndCoins = () => {
    playSound('unlock', state.soundOn);
    setState((prev) => {
      const nextInv = { ...prev.propInventory };
      for (const p of SHOP_PROPS) {
        nextInv[p.id] = (nextInv[p.id] || 0) + 1;
      }
      return {
        ...prev,
        coins: prev.coins + 300,
        propInventory: nextInv,
      };
    });
    addToast({
      variant: 'success',
      title: '已發放測試道具禮包！',
      message: `獲得 +300 金幣與全部 ${SHOP_PROPS.length} 種互動道具各 1 個，快打開道具袋玩玩看！`,
    });
  };

  const handleDevClearRainbow = () => {
    playSound('click', state.soundOn);
    setState((prev) => ({ ...prev, rainbowMonkeyUntil: {} }));
    addToast({
      variant: 'info',
      title: '已清除彩虹猴變身效果',
      message: '所有猴子已恢復原本的七色毛色。',
    });
  };

  return (
    <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6 gap-6">
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        balance={balance}
        panicMode={state.panicMode}
        unlockedMonkeyCount={unlockedMonkeyCount}
        totalMonkeys={MONKEYS.length}
        soundOn={state.soundOn}
        onToggleSound={handleToggleSound}
        onOpenBackup={() => {
          playSound('click', state.soundOn);
          setBackupModalOpen(true);
        }}
        claimableCount={claimableCount}
        coins={state.coins}
      />

      <main className="flex-1">
        {currentView === 'dashboard' && (
          <DashboardView
            balance={balance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            panicMode={state.panicMode}
            bananas={state.bananas}
            coins={state.coins}
            propInventory={state.propInventory}
            rainbowMonkeyUntil={state.rainbowMonkeyUntil}
            pendingSceneProp={pendingSceneProp}
            bananasFedCount={state.bananasFedCount}
            monkeyInteractedCount={state.monkeyInteractedCount}
            visitedWardrobe={state.visitedWardrobe}
            visitedReports={state.visitedReports}
            claimedIds={state.claimedIds}
            activeSceneId={state.activeSceneId}
            unlockedSceneIds={state.unlockedSceneIds}
            unlockedCostumeIds={state.unlockedCostumeIds}
            monkeyCostumes={state.monkeyCostumes}
            transactions={state.transactions}
            activePresetAmount={activePresetAmount}
            onOpenTxModal={handleOpenTxModal}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onSetDevBalance={handleSetDevBalance}
            onTogglePanicPreview={handleTogglePanicPreview}
            onTestOutfitUnlock={handleTestOutfitUnlock}
            onDevCompleteNextDailyTask={handleDevCompleteNextDailyTask}
            onDevUnlockAllScenes={handleDevUnlockAllScenes}
            onDevResetScenes={handleDevResetScenes}
            onDevCompleteNextOutfitTask={handleDevCompleteNextOutfitTask}
            onDevUnlockAllCostumes={handleDevUnlockAllCostumes}
            onDevResetCostumes={handleDevResetCostumes}
            onDevGrantPropsAndCoins={handleDevGrantPropsAndCoins}
            onDevClearRainbow={handleDevClearRainbow}
            onResetAll={handleResetAll}
            onConsumeOneBanana={handleConsumeOneBanana}
            onClearPendingSceneProp={() => setPendingSceneProp(null)}
            onConsumePropFromBag={handleConsumePropFromBag}
            onTriggerMysteryBoxRainbow={handleTriggerMysteryBoxRainbow}
            onActivateCoinMagnet={handleActivateCoinMagnet}
            onCalmPanicByTub={handleCalmPanicByTub}
            onTriggerPinataBonus={handleTriggerPinataBonus}
            onTriggerWheelCoins={handleTriggerWheelCoins}
            onBananaNotice={handleBananaNotice}
            onClaimReward={handleClaimReward}
            onSelectScene={handleSelectScene}
            onOpenCostumePicker={handleOpenCostumePicker}
            onNavigate={handleNavigate}
            onSelectMonkeyDetail={(id) => {
              const found = MONKEYS.find((m) => m.id === id);
              if (found) setDetailMonkey(found);
            }}
            onMonkeyClick={() => {
              playSound('click', state.soundOn);
              setState((prev) => ({
                ...prev,
                monkeyInteractedCount: prev.monkeyInteractedCount + 1,
              }));
            }}
          />
        )}

        {currentView === 'transactions' && (
          <TransactionsView
            transactions={state.transactions}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'wardrobe' && (
          <WardrobeView
            balance={balance}
            peakBalance={state.peakBalance}
            selectedMonkeyId={state.selectedMonkeyId}
            unlockedCostumeIds={state.unlockedCostumeIds}
            monkeyCostumes={state.monkeyCostumes}
            onSelectMonkey={(id) => {
              playSound('click', state.soundOn);
              setState((prev) => ({ ...prev, selectedMonkeyId: id }));
            }}
            onSelectMonkeyCostume={handleSelectMonkeyCostume}
            onOpenDetailModal={(monkey) => {
              playSound('click', state.soundOn);
              setDetailMonkey(monkey);
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'achievements' && (
          <AchievementsView
            balance={balance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            bananas={state.bananas}
            bananasFedCount={state.bananasFedCount}
            monkeyInteractedCount={state.monkeyInteractedCount}
            visitedWardrobe={state.visitedWardrobe}
            visitedReports={state.visitedReports}
            unlockedSceneCount={state.unlockedSceneIds.length}
            claimedIds={state.claimedIds}
            transactions={state.transactions}
            onClaimReward={handleClaimReward}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'shop' && (
          <ShopView
            coins={state.coins}
            bananas={state.bananas}
            balance={balance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            transactions={state.transactions}
            propInventory={state.propInventory}
            claimedIds={state.claimedIds}
            dailyExpenseRewardCount={
              state.dailyExpenseRewardDate === new Date().toISOString().slice(0, 10)
                ? state.dailyExpenseRewardCount
                : 0
            }
            doubleCoinBonusCharges={state.doubleCoinBonusCharges}
            bananasFedCount={state.bananasFedCount}
            monkeyInteractedCount={state.monkeyInteractedCount}
            visitedWardrobe={state.visitedWardrobe}
            visitedReports={state.visitedReports}
            unlockedSceneCount={state.unlockedSceneIds.length}
            onBuyProp={handleBuyProp}
            onClaimActivityReward={handleClaimReward}
            onUsePropFromShop={handleUsePropFromShop}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'reports' && (
          <ReportsView
            balance={balance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            transactions={state.transactions}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <TransactionModal
        isOpen={txModalOpen}
        initialType={txModalType}
        onClose={() => setTxModalOpen(false)}
        onSubmit={handleAddTransaction}
      />

      <MonkeyDetailModal
        monkey={detailMonkey}
        costumeId={detailMonkey ? state.monkeyCostumes[detailMonkey.id] || 'business' : 'business'}
        balance={balance}
        peakBalance={state.peakBalance}
        onClose={() => setDetailMonkey(null)}
      />

      {(() => {
        const targetMonkey =
          costumePickerMonkeyId !== null
            ? MONKEYS.find((m) => m.id === costumePickerMonkeyId) || null
            : null;
        return (
          <MonkeyCostumeModal
            monkey={targetMonkey}
            currentCostumeId={
              targetMonkey ? state.monkeyCostumes[targetMonkey.id] || 'business' : 'business'
            }
            unlockedCostumeIds={state.unlockedCostumeIds}
            outfitStage={targetMonkey ? getMonkeyOutfitStage(targetMonkey, balance) : 0}
            onSelectCostume={handleSelectMonkeyCostume}
            onNavigateAchievements={handleNavigate}
            onClose={() => setCostumePickerMonkeyId(null)}
          />
        );
      })()}

      <BackupModal
        isOpen={backupModalOpen}
        state={state}
        onClose={() => setBackupModalOpen(false)}
        onExportSuccess={(title, message) => {
          playSound('chime', state.soundOn);
          addToast({ variant: 'success', title, message });
        }}
        onImportJsonState={handleImportJsonBackup}
        onImportCsvTransactions={handleImportCsvTransactions}
      />

      <OfflineIndicator />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
