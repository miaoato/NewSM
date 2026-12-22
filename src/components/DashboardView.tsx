import React, { useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  ALL_SCENES,
  DEV_PRESETS,
  EXPENSE_CATEGORIES,
  formatCurrency,
  getMonkeyOutfitStage,
  getNextUnlockMilestone,
  getPropById,
  getSceneGoalProgress,
  INCOME_CATEGORIES,
  MONKEYS,
  SHOP_PROPS,
  TaskProgressMetrics,
  UNLOCKABLE_COSTUMES,
  UNLOCKABLE_SCENES,
} from '../data/initialData';
import { CostumeId, PageView, PropId, SceneId, Transaction, TransactionType } from '../types/app';
import { MonkeyAction, MonkeyMood, MonkeySvg } from './MonkeySvg';
import { ScenePropSvg } from './ScenePropSvg';

interface DashboardViewProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  panicMode: boolean;
  bananas: number;
  coins: number;
  propInventory: Record<PropId, number>;
  rainbowMonkeyUntil: Record<number, number>;
  pendingSceneProp: PropId | null;
  bananasFedCount: number;
  monkeyInteractedCount: number;
  visitedWardrobe: boolean;
  visitedReports: boolean;
  claimedIds: string[];
  activeSceneId: SceneId;
  unlockedSceneIds: SceneId[];
  unlockedCostumeIds: CostumeId[];
  monkeyCostumes: Record<number, CostumeId>;
  transactions: Transaction[];
  activePresetAmount: number | null;
  onOpenTxModal: (type: TransactionType) => void;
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
  onSetDevBalance: (amount: number) => void;
  onTogglePanicPreview: () => void;
  onTestOutfitUnlock: () => void;
  onDevCompleteNextDailyTask: () => void;
  onDevUnlockAllScenes: () => void;
  onDevResetScenes: () => void;
  onDevCompleteNextOutfitTask: () => void;
  onDevUnlockAllCostumes: () => void;
  onDevResetCostumes: () => void;
  onDevGrantPropsAndCoins: () => void;
  onDevClearRainbow: () => void;
  onResetAll: () => void;
  onConsumeOneBanana: (monkeyName: string) => boolean;
  onClearPendingSceneProp: () => void;
  onConsumePropFromBag: (propId: PropId) => boolean;
  onTriggerMysteryBoxRainbow: (monkeyId: number, monkeyName: string) => void;
  onActivateCoinMagnet: () => void;
  onCalmPanicByTub: (monkeyName: string) => void;
  onTriggerPinataBonus: () => void;
  onTriggerWheelCoins: (monkeyName: string) => void;
  onBananaNotice: (title: string, message: string) => void;
  onClaimReward: (id: string, reward: number, title: string) => void;
  onSelectScene: (sceneId: SceneId) => void;
  onOpenCostumePicker: (monkeyId: number) => void;
  onNavigate: (view: PageView) => void;
  onSelectMonkeyDetail: (id: number) => void;
  onMonkeyClick: () => void;
}

interface MonkeyPosState {
  x: number; // % from left (6..84)
  y: number; // % from bottom (6..34)
  facing: 1 | -1;
  isWalking: boolean;
  nextMoveAt: number;
}

interface FloatingParticle {
  id: string;
  x: number;
  y: number;
  icon: string;
  colorClass: string;
}

const INITIAL_POSITIONS: Record<number, { x: number; y: number }> = {
  1: { x: 44, y: 15 },
  2: { x: 74, y: 12 },
  3: { x: 16, y: 12 },
  4: { x: 60, y: 24 },
  5: { x: 29, y: 25 },
  6: { x: 56, y: 9 },
  7: { x: 82, y: 22 },
};

const PLAYFUL_QUOTES: string[] = [
  '今天也守住錢包了嗎？',
  '少喝一杯手搖飲，離夢想更近一點！',
  '拖我到電腦桌前幫你記帳～',
  '我們會一直陪你存錢喔！',
  '錢錢沒有不見，只是變成猴子的西裝！',
];

const RANDOM_EMOTES: Array<{
  mood: MonkeyMood;
  action: MonkeyAction;
  duration: number;
  particle?: { icon: string; colorClass: string };
}> = [
  { mood: 'starry', action: 'jump', duration: 1900, particle: { icon: 'star', colorClass: 'text-honey-gold' } },
  { mood: 'wink', action: 'wave', duration: 2200, particle: { icon: 'auto_awesome', colorClass: 'text-primary' } },
  { mood: 'love', action: 'dance', duration: 2300, particle: { icon: 'favorite', colorClass: 'text-coral-alert' } },
  { mood: 'starry', action: 'spin', duration: 1100, particle: { icon: 'auto_awesome', colorClass: 'text-honey-gold' } },
  { mood: 'sleepy', action: 'nap', duration: 2900 },
  { mood: 'wink', action: 'stretch', duration: 2100 },
];

const FULL_EMOTES: Array<{
  mood: MonkeyMood;
  action: MonkeyAction;
  duration: number;
  particle?: { icon: string; colorClass: string };
}> = [
  { mood: 'chewing', action: 'dance', duration: 2300 },
  { mood: 'sleepy', action: 'nap', duration: 3000 },
  { mood: 'love', action: 'wave', duration: 2200 },
];

function getActionAnimClass(action: MonkeyAction): string {
  switch (action) {
    case 'jump':
      return 'animate-monkey-jump';
    case 'dance':
      return 'animate-monkey-dance';
    case 'spin':
      return 'animate-monkey-spin';
    case 'nap':
      return 'animate-monkey-nap';
    case 'stretch':
      return 'animate-monkey-stretch';
    case 'fall':
      return 'animate-monkey-tumble';
    case 'pat-butt':
      return 'animate-monkey-pat-butt';
    case 'cry':
      return 'animate-monkey-cry';
    case 'roll':
      return 'animate-monkey-roll';
    case 'sit-dazed':
      return 'animate-monkey-dazed';
    case 'float':
      return 'animate-monkey-float';
    case 'soak':
      return 'animate-monkey-nap';
    case 'wave':
    case 'none':
    default:
      return 'animate-monkey-bob';
  }
}

interface ThrownPhysicsBody {
  vx: number; // % per second
  vy: number; // % per second
  floorY: number; // settled floor target 6..34
  bounces: number;
  hitWall: boolean;
  hitReactionAt: number;
}

const LANDING_REACTIONS: Array<{
  id: string;
  mood: MonkeyMood;
  action: MonkeyAction;
  duration: number;
  quotes: string[];
  wallQuotes?: string[];
  particle: { icon: string; colorClass: string };
}> = [
  {
    id: 'pat-butt',
    mood: 'wink',
    action: 'pat-butt',
    duration: 2700,
    quotes: ['拍拍屁股站起來！我可是練過的～', '呼！拍掉灰塵，繼續幫你顧錢包！'],
    wallQuotes: ['咚！撞牆反彈回來，拍拍屁股照樣一尾活猴！'],
    particle: { icon: 'auto_awesome', colorClass: 'text-honey-gold' },
  },
  {
    id: 'cry',
    mood: 'crying',
    action: 'cry',
    duration: 3000,
    quotes: ['嗚嗚⋯屁股跌得好痛，要吃香蕉秀秀！', '哇啊⋯被甩得好委屈，快安慰我～'],
    wallQuotes: ['嗚哇！撞到牆壁額頭好痛啦⋯給一根香蕉就不哭！'],
    particle: { icon: 'water_drop', colorClass: 'text-primary' },
  },
  {
    id: 'roll',
    mood: 'dizzy',
    action: 'roll',
    duration: 2900,
    quotes: ['咕嚕咕嚕～躺下來滾個兩圈超紓壓！', '變身保齡球猴，滾啊滾啊停不下來～'],
    wallQuotes: ['反彈落地順便滾兩圈，頭有點暈暈的～'],
    particle: { icon: 'cyclone', colorClass: 'text-secondary' },
  },
  {
    id: 'dazed',
    mood: 'dizzy',
    action: 'sit-dazed',
    duration: 2700,
    quotes: ['眼冒金星⋯看到好多根香蕉在頭頂飛！', '天旋地轉中⋯讓我坐著緩口氣！'],
    wallQuotes: ['咚！撞得金星直冒，牆壁好硬喔～'],
    particle: { icon: 'star', colorClass: 'text-honey-gold' },
  },
  {
    id: 'acrobat',
    mood: 'starry',
    action: 'spin',
    duration: 1300,
    quotes: ['帥氣空中轉體落地！特技滿分 10 分！', '漂亮著陸！完全難不倒理財猴！'],
    particle: { icon: 'grade', colorClass: 'text-honey-gold' },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  balance,
  totalIncome,
  totalExpense,
  panicMode,
  bananas,
  coins,
  propInventory,
  rainbowMonkeyUntil,
  pendingSceneProp,
  bananasFedCount,
  monkeyInteractedCount,
  visitedWardrobe,
  visitedReports,
  claimedIds,
  activeSceneId,
  unlockedSceneIds,
  unlockedCostumeIds,
  monkeyCostumes,
  transactions,
  activePresetAmount,
  onOpenTxModal,
  onAddTransaction,
  onDeleteTransaction,
  onSetDevBalance,
  onTogglePanicPreview,
  onTestOutfitUnlock,
  onDevCompleteNextDailyTask,
  onDevUnlockAllScenes,
  onDevResetScenes,
  onDevCompleteNextOutfitTask,
  onDevUnlockAllCostumes,
  onDevResetCostumes,
  onDevGrantPropsAndCoins,
  onDevClearRainbow,
  onResetAll,
  onConsumeOneBanana,
  onClearPendingSceneProp,
  onConsumePropFromBag,
  onTriggerMysteryBoxRainbow,
  onActivateCoinMagnet,
  onCalmPanicByTub,
  onTriggerPinataBonus,
  onTriggerWheelCoins,
  onBananaNotice,
  onClaimReward,
  onSelectScene,
  onOpenCostumePicker,
  onNavigate,
  onSelectMonkeyDetail,
  onMonkeyClick,
}) => {
  const [speechBubble, setSpeechBubble] = useState<{ id: number; text: string } | null>(null);
  const [devOpen, setDevOpen] = useState(false);
  const [bgError, setBgError] = useState(false);
  const [propBagOpen, setPropBagOpen] = useState(false);
  const [placedProp, setPlacedProp] = useState<{
    id: string;
    propId: PropId;
    x: number;
    y: number;
    opened: boolean;
  } | null>(null);
  const [discoUntil, setDiscoUntil] = useState(0);
  const [bubbleUntil, setBubbleUntil] = useState(0);
  const [campfireUntil, setCampfireUntil] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const usedNativeFsRef = useRef(false);

  const handleQuickSwitchScene = () => {
    const unlockedList = ALL_SCENES.filter((s) => unlockedSceneIds.includes(s.id));
    if (unlockedList.length <= 1) {
      onBananaNotice('尚未解鎖其他場景', '完成每日任務即可解鎖更多世界場景，之後就能一鍵快速切換！');
      return;
    }
    const curIdx = unlockedList.findIndex((s) => s.id === activeSceneId);
    const nextScene = unlockedList[(curIdx + 1) % unlockedList.length];
    onSelectScene(nextScene.id);
  };

  const handleExitFullscreen = () => {
    setIsFullscreen(false);
    usedNativeFsRef.current = false;
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen exit errors
    }
    try {
      const ori = screen.orientation as unknown as { unlock?: () => void };
      ori?.unlock?.();
    } catch {
      // Ignore orientation unlock errors
    }
  };

  const handleToggleFullscreen = () => {
    if (isFullscreen) {
      handleExitFullscreen();
      return;
    }
    setIsFullscreen(true);
    setPropBagOpen(false);
    try {
      const el = officeRef.current as
        | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> })
        | null;
      if (el?.requestFullscreen) {
        el.requestFullscreen()
          .then(() => {
            usedNativeFsRef.current = true;
            try {
              const ori = screen.orientation as unknown as {
                lock?: (mode: string) => Promise<void>;
              };
              ori?.lock?.('landscape')?.catch?.(() => {});
            } catch {
              // Ignore orientation lock restriction
            }
          })
          .catch(() => {});
      } else if (el?.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch {
      // Fallback CSS fullscreen already covers the viewport
    }
  };

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleExitFullscreen();
    };
    const onFsChange = () => {
      if (!document.fullscreenElement && usedNativeFsRef.current) {
        handleExitFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [isFullscreen]);

  useEffect(() => {
    setBgError(false);
  }, [activeSceneId]);
  const [wanderingEnabled, setWanderingEnabled] = useState(true);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [fleeingMonkeys, setFleeingMonkeys] = useState<
    Array<{ id: string; monkeyId: number; x: number; y: number; runningOut: boolean }>
  >([]);
  const prevBalanceRef = useRef<number>(balance);
  const [sceneFilter, setSceneFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [activeBanana, setActiveBanana] = useState<{
    x: number;
    y: number;
    inPlay: boolean;
    isDragging: boolean;
  } | null>(null);
  const [fullUntilMap, setFullUntilMap] = useState<Record<number, number>>({});
  const [monkeyEmotes, setMonkeyEmotes] = useState<
    Record<number, { mood: MonkeyMood; action: MonkeyAction; until: number }>
  >({});
  const [nowTick, setNowTick] = useState(() => Date.now());

  const officeRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const dragSessionRef = useRef<{
    id: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    hasMoved: boolean;
    samples: Array<{ t: number; x: number; y: number }>;
  } | null>(null);
  const thrownMonkeysRef = useRef<Record<number, ThrownPhysicsBody>>({});
  const [flyingIds, setFlyingIds] = useState<Record<number, boolean>>({});
  const bananaDragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    hasMoved: boolean;
  } | null>(null);

  const [monkeyPositions, setMonkeyPositions] = useState<Record<number, MonkeyPosState>>(() => {
    const now = Date.now();
    const initial: Record<number, MonkeyPosState> = {};
    for (const m of MONKEYS) {
      const base = INITIAL_POSITIONS[m.id] || { x: 45, y: 15 };
      initial[m.id] = {
        x: base.x,
        y: base.y,
        facing: m.id % 2 === 0 ? -1 : 1,
        isWalking: false,
        nextMoveAt: now + 900 + m.id * 550,
      };
    }
    return initial;
  });

  // Inline quick-add form state (§二.D)
  const [quickType, setQuickType] = useState<TransactionType>('expense');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickCategory, setQuickCategory] = useState(EXPENSE_CATEGORIES[0].label);
  const [quickDate, setQuickDate] = useState('2026-12-16');
  const [quickNote, setQuickNote] = useState('');

  const quickCategories = quickType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const spawnParticle = (x: number, y: number, icon: string, colorClass: string) => {
    const id = `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setParticles((prev) => [...prev.slice(-14), { id, x, y, icon, colorClass }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 1150);
  };

  const monkeyPositionsRef = useRef(monkeyPositions);
  monkeyPositionsRef.current = monkeyPositions;

  const activeBananaRef = useRef(activeBanana);
  activeBananaRef.current = activeBanana;

  const fullUntilRef = useRef(fullUntilMap);
  fullUntilRef.current = fullUntilMap;

  const draggingIdRef = useRef(draggingId);
  draggingIdRef.current = draggingId;

  const eatingLockRef = useRef(false);

  const placedPropRef = useRef(placedProp);
  placedPropRef.current = placedProp;
  const propLockRef = useRef(false);

  // Tick timer cleanly when any monkey is full, performing an emote, rainbow, or disco active
  useEffect(() => {
    const now = Date.now();
    const hasActiveTimer =
      Object.values(fullUntilMap).some((t) => t > now) ||
      Object.values(monkeyEmotes).some((e) => e.until > now) ||
      Object.values(rainbowMonkeyUntil).some((t) => t > now) ||
      discoUntil > now ||
      bubbleUntil > now ||
      campfireUntil > now;
    if (!hasActiveTimer) return;
    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, 600);
    return () => clearInterval(timer);
  }, [fullUntilMap, monkeyEmotes, rainbowMonkeyUntil, discoUntil, bubbleUntil, campfireUntil]);

  // Targeted stage-drop cry reaction & single-monkey fleeing animation on balance drop
  useEffect(() => {
    const prevBal = prevBalanceRef.current;
    prevBalanceRef.current = balance;
    if (balance >= prevBal || panicMode) return;

    const now = Date.now();
    const droppedMonkeys = MONKEYS.filter(
      (m) => prevBal >= m.unlockThreshold && balance < m.unlockThreshold,
    );
    const strippedMonkeys = MONKEYS.filter((m) => {
      const prevStage = getMonkeyOutfitStage(m, prevBal);
      const nextStage = getMonkeyOutfitStage(m, balance);
      return nextStage >= 0 && prevStage > nextStage;
    });

    if (droppedMonkeys.length > 0) {
      const entries = droppedMonkeys.map((m) => {
        const pos = monkeyPositionsRef.current[m.id] || INITIAL_POSITIONS[m.id] || { x: 50, y: 15 };
        return {
          id: `flee-${m.id}-${now}`,
          monkeyId: m.id,
          x: pos.x,
          y: pos.y,
          runningOut: false,
        };
      });
      setFleeingMonkeys((prev) => [...prev, ...entries]);
      const entryIds = new Set(entries.map((e) => e.id));
      setTimeout(() => {
        setFleeingMonkeys((prev) =>
          prev.map((item) => (entryIds.has(item.id) ? { ...item, runningOut: true } : item)),
        );
      }, 40);
      setTimeout(() => {
        setFleeingMonkeys((prev) => prev.filter((item) => !entryIds.has(item.id)));
      }, 1950);
    }

    if (strippedMonkeys.length > 0) {
      setMonkeyEmotes((prev) => {
        const next = { ...prev };
        strippedMonkeys.forEach((m) => {
          next[m.id] = { mood: 'crying', action: 'cry', until: now + 2800 };
        });
        return next;
      });
      const top = strippedMonkeys[strippedMonkeys.length - 1];
      const topPos = monkeyPositionsRef.current[top.id] || INITIAL_POSITIONS[top.id] || { x: 50, y: 15 };
      const topStage = getMonkeyOutfitStage(top, balance);
      spawnParticle(topPos.x, topPos.y + 18, 'water_drop', 'text-primary');
      setSpeechBubble({
        id: top.id,
        text:
          topStage === 0
            ? '嗚嗚⋯我快脫光光了，再少一點我就要逃跑啦！'
            : `嗚嗚⋯我的裝備掉一件了（剩第 ${topStage} / 5 階）⋯`,
      });
      setNowTick(now);
      setTimeout(() => {
        setSpeechBubble((cur) => (cur?.id === top.id ? null : cur));
      }, 2800);
    }
  }, [balance, panicMode]);

  const handleDeployProp = (propId: PropId) => {
    if (balance < 10000) {
      onBananaNotice('需要至少 1 隻猴子在場', '存超過 1 萬迎來理財猴後就能把道具放在場景中一起玩囉！');
      return;
    }
    if (!onConsumePropFromBag(propId)) return;
    setPropBagOpen(false);
    const now = Date.now();

    if (propId === 'coin-magnet') {
      onActivateCoinMagnet();
      spawnParticle(50, 42, 'monetization_on', 'text-honey-gold');
      setPlacedProp({ id: `prop-${now}`, propId, x: 50, y: 20, opened: false });
      setTimeout(() => setPlacedProp((cur) => (cur?.id === `prop-${now}` ? null : cur)), 2800);
      return;
    }

    if (propId === 'disco-ball') {
      setDiscoUntil(now + 15000);
      setPlacedProp({ id: `prop-${now}`, propId, x: 50, y: 80, opened: true });
      const unlocked = MONKEYS.filter((m) => balance >= m.unlockThreshold);
      setMonkeyEmotes((prev) => {
        const next = { ...prev };
        unlocked.forEach((m) => {
          next[m.id] = { mood: 'starry', action: 'dance', until: now + 15000 };
        });
        return next;
      });
      setNowTick(now);
      spawnParticle(50, 68, 'auto_awesome', 'text-honey-gold');
      setTimeout(() => setPlacedProp((cur) => (cur?.id === `prop-${now}` ? null : cur)), 15000);
      return;
    }

    if (propId === 'banana-pinata') {
      setPlacedProp({ id: `prop-${now}`, propId, x: 50, y: 72, opened: true });
      onTriggerPinataBonus();
      const unlocked = MONKEYS.filter((m) => balance >= m.unlockThreshold);
      setMonkeyEmotes((prev) => {
        const next = { ...prev };
        unlocked.forEach((m) => {
          next[m.id] = { mood: 'starry', action: 'jump', until: now + 3500 };
        });
        return next;
      });
      if (unlocked[0]) {
        setSpeechBubble({ id: unlocked[0].id, text: '哇啊！是香蕉雨～補了 3 根超香香蕉！' });
        setTimeout(() => setSpeechBubble((cur) => (cur?.id === unlocked[0].id ? null : cur)), 3200);
      }
      spawnParticle(36, 56, 'star', 'text-honey-gold');
      spawnParticle(50, 60, 'celebration', 'text-coral-alert');
      spawnParticle(64, 54, 'eco', 'text-primary');
      setNowTick(now);
      setTimeout(() => setPlacedProp((cur) => (cur?.id === `prop-${now}` ? null : cur)), 4200);
      return;
    }

    // Floor interactive prop — attracts the nearest unlocked monkey!
    propLockRef.current = false;
    const dropX = Math.round(28 + Math.random() * 44);
    const dropY = Math.round(11 + Math.random() * 14);
    setPlacedProp({ id: `prop-${now}`, propId, x: dropX, y: dropY, opened: false });
    spawnParticle(dropX, dropY + 12, 'auto_awesome', 'text-honey-gold');
  };

  // Auto-deploy prop when triggered from ShopView ("去場景玩")
  useEffect(() => {
    if (!pendingSceneProp) return;
    onClearPendingSceneProp();
    handleDeployProp(pendingSceneProp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSceneProp]);

  // Floor prop attraction loop (one curious monkey runs to open/use the prop!)
  useEffect(() => {
    if (!placedProp || placedProp.opened || balance < 10000) return;
    if (
      placedProp.propId === 'disco-ball' ||
      placedProp.propId === 'coin-magnet' ||
      placedProp.propId === 'banana-pinata'
    ) {
      return;
    }

    const timer = setInterval(() => {
      const prop = placedPropRef.current;
      if (!prop || prop.opened || propLockRef.current) return;

      const unlocked = MONKEYS.filter(
        (m) => balance >= m.unlockThreshold && draggingIdRef.current !== m.id && !thrownMonkeysRef.current[m.id],
      );
      if (unlocked.length === 0) return;

      const curPositions = monkeyPositionsRef.current;
      let nearest = unlocked[0];
      let bestDist = Infinity;
      for (const m of unlocked) {
        const p = curPositions[m.id];
        if (!p) continue;
        const d = Math.hypot(p.x + 5 - prop.x, p.y + 4 - prop.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = m;
        }
      }

      const cur = curPositions[nearest.id];
      if (!cur) return;

      const targetX = clamp(prop.x - 5, 5, 85);
      const targetY = clamp(prop.y - 3, 6, 34);
      const dx = targetX - cur.x;
      const dy = targetY - cur.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 4.5) {
        propLockRef.current = true;
        const now = Date.now();
        setPlacedProp((prev) => (prev && prev.id === prop.id ? { ...prev, opened: true } : prev));
        setMonkeyPositions((prev) => ({
          ...prev,
          [nearest.id]: { ...prev[nearest.id], isWalking: false, nextMoveAt: now + 4500 },
        }));

        if (prop.propId === 'mystery-box') {
          onTriggerMysteryBoxRainbow(nearest.id, nearest.name);
          setMonkeyEmotes((prev) => ({
            ...prev,
            [nearest.id]: { mood: 'starry', action: 'spin', until: now + 1800 },
          }));
          setSpeechBubble({ id: nearest.id, text: '哇！彩虹噴霧～我變彩虹猴 1 小時啦！🌈' });
          spawnParticle(prop.x, prop.y + 18, 'auto_awesome', 'text-coral-alert');
          spawnParticle(prop.x - 5, prop.y + 22, 'star', 'text-honey-gold');
          spawnParticle(prop.x + 5, prop.y + 20, 'favorite', 'text-primary');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 2600);
        } else if (prop.propId === 'helium-balloon') {
          setMonkeyEmotes((prev) => ({
            ...prev,
            [nearest.id]: { mood: 'love', action: 'float', until: now + 12000 },
          }));
          setSpeechBubble({ id: nearest.id, text: '輕飄飄的～像在太空散步一樣！🎈' });
          spawnParticle(prop.x, prop.y + 24, 'favorite', 'text-coral-alert');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 12000);
        } else if (prop.propId === 'trampoline') {
          thrownMonkeysRef.current[nearest.id] = {
            vx: (Math.random() - 0.5) * 45,
            vy: 98,
            floorY: clamp(Math.round(prop.y), 8, 28),
            bounces: 0,
            hitWall: false,
            hitReactionAt: 0,
          };
          setFlyingIds((prev) => ({ ...prev, [nearest.id]: true }));
          setMonkeyEmotes((prev) => ({
            ...prev,
            [nearest.id]: { mood: 'starry', action: 'spin', until: now + 1600 },
          }));
          setSpeechBubble({ id: nearest.id, text: '咻──跳床彈超高後空翻！' });
          spawnParticle(prop.x, prop.y + 20, 'star', 'text-honey-gold');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 4500);
        } else if (prop.propId === 'matcha-tub') {
          onCalmPanicByTub(nearest.name);
          setMonkeyEmotes((prev) => ({
            ...prev,
            [nearest.id]: { mood: 'sleepy', action: 'soak', until: now + 8000 },
          }));
          setSpeechBubble({ id: nearest.id, text: '啊～柚子抹茶湯好舒服，壓力全消！🍵' });
          spawnParticle(prop.x, prop.y + 20, 'spa', 'text-primary');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 8000);
        } else if (prop.propId === 'bubble-machine') {
          setBubbleUntil(now + 12000);
          const allUnlocked = MONKEYS.filter((m) => balance >= m.unlockThreshold);
          setMonkeyEmotes((prev) => {
            const next = { ...prev };
            allUnlocked.forEach((m) => {
              next[m.id] = { mood: 'love', action: 'jump', until: now + 12000 };
            });
            return next;
          });
          setSpeechBubble({ id: nearest.id, text: '滿天彩色泡泡～大家一起抓泡泡囉！' });
          spawnParticle(prop.x, prop.y + 22, 'bubble_chart', 'text-secondary');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 12000);
        } else if (prop.propId === 'campfire') {
          setCampfireUntil(now + 11000);
          const allUnlocked = MONKEYS.filter((m) => balance >= m.unlockThreshold);
          setMonkeyPositions((prev) => {
            const next = { ...prev };
            const total = allUnlocked.length;
            allUnlocked.forEach((m, idx) => {
              const offset = total === 1 ? 0 : (idx - (total - 1) / 2) * 10;
              const targetCampX = clamp(prop.x + offset, 8, 84);
              const targetCampY = clamp(prop.y - 2 + Math.abs(offset) * 0.14, 7, 30);
              next[m.id] = {
                ...next[m.id],
                x: targetCampX,
                y: targetCampY,
                facing: targetCampX < prop.x ? 1 : -1,
                isWalking: false,
                nextMoveAt: now + 10000,
              };
            });
            return next;
          });
          setMonkeyEmotes((prev) => {
            const next = { ...prev };
            allUnlocked.forEach((m) => {
              next[m.id] = { mood: 'sleepy', action: 'soak', until: now + 10500 };
            });
            return next;
          });
          setSpeechBubble({ id: nearest.id, text: '大家一起圍著營火取暖烤香蕉，超幸福！' });
          spawnParticle(prop.x, prop.y + 22, 'local_fire_department', 'text-coral-alert');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 11000);
        } else if (prop.propId === 'hamster-wheel') {
          onTriggerWheelCoins(nearest.name);
          setMonkeyEmotes((prev) => ({
            ...prev,
            [nearest.id]: { mood: 'dizzy', action: 'spin', until: now + 3800 },
          }));
          setSpeechBubble({ id: nearest.id, text: '呼呼～狂奔發電甩出 +25 金幣！頭好暈～' });
          spawnParticle(prop.x, prop.y + 22, 'monetization_on', 'text-honey-gold');
          setTimeout(() => setPlacedProp((p) => (p?.id === prop.id ? null : p)), 4800);
        }

        setNowTick(now);
        setTimeout(() => {
          setSpeechBubble((curBubble) => (curBubble?.id === nearest.id ? null : curBubble));
        }, 3200);
        return;
      }

      const speed = 4.2;
      const move = Math.min(speed, dist);
      setMonkeyPositions((prev) => ({
        ...prev,
        [nearest.id]: {
          ...prev[nearest.id],
          x: clamp(cur.x + (dx / dist) * move, 5, 85),
          y: clamp(cur.y + (dy / dist) * move, 6, 34),
          facing: dx < -0.2 ? -1 : dx > 0.2 ? 1 : cur.facing,
          isWalking: true,
        },
      }));
    }, 160);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedProp, balance]);

  // Random playful expression & action generator loop
  useEffect(() => {
    if (balance < 10000 || panicMode) return;

    const emoteTimer = setInterval(() => {
      if (activeBananaRef.current?.inPlay) return;
      const now = Date.now();
      const positions = monkeyPositionsRef.current;
      const unlocked = MONKEYS.filter(
        (m) =>
          balance >= m.unlockThreshold &&
          draggingIdRef.current !== m.id &&
          !positions[m.id]?.isWalking,
      );
      if (unlocked.length === 0) return;

      const chosen = unlocked[Math.floor(Math.random() * unlocked.length)];
      const isFull = (fullUntilRef.current[chosen.id] || 0) > now;
      const pick = isFull
        ? FULL_EMOTES[Math.floor(Math.random() * FULL_EMOTES.length)]
        : RANDOM_EMOTES[Math.floor(Math.random() * RANDOM_EMOTES.length)];

      setMonkeyEmotes((prev) => {
        const cleaned: Record<number, { mood: MonkeyMood; action: MonkeyAction; until: number }> = {};
        for (const [key, val] of Object.entries(prev)) {
          if (val.until > now) cleaned[Number(key)] = val;
        }
        cleaned[chosen.id] = {
          mood: pick.mood,
          action: pick.action,
          until: now + pick.duration,
        };
        return cleaned;
      });
      setNowTick(now);

      const pos = positions[chosen.id];
      if (!isFull && 'particle' in pick && pick.particle && pos && Math.random() > 0.45) {
        spawnParticle(pos.x + 5, pos.y + 18, pick.particle.icon, pick.particle.colorClass);
      }
    }, 2100);

    return () => clearInterval(emoteTimer);
  }, [balance, panicMode]);

  // Clear active banana if balance drops below 10,000
  useEffect(() => {
    if (balance < 10000 && activeBanana) {
      setActiveBanana(null);
    }
  }, [balance, activeBanana]);

  // Autonomous wandering loop (skips monkeys currently chasing a banana)
  useEffect(() => {
    if (!wanderingEnabled || balance < 10000) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const bananaInPlay = Boolean(activeBananaRef.current?.inPlay);

      setMonkeyPositions((prev) => {
        let changed = false;
        const next: Record<number, MonkeyPosState> = { ...prev };

        for (const m of MONKEYS) {
          if (balance < m.unlockThreshold) continue;
          if (draggingId === m.id) continue;
          if (thrownMonkeysRef.current[m.id]) continue;

          const isFull = (fullUntilRef.current[m.id] || 0) > now;
          if (bananaInPlay && !isFull) continue; // Hungry monkeys are handled by the chase loop

          const cur = prev[m.id];
          if (!cur) continue;

          if (now >= cur.nextMoveAt) {
            changed = true;
            const stepX = (Math.random() - 0.5) * (panicMode ? 36 : 26);
            const stepY = (Math.random() - 0.5) * (panicMode ? 18 : 14);
            const targetX = clamp(Math.round(cur.x + stepX), 8, 84);
            const targetY = clamp(Math.round(cur.y + stepY), 6, 34);
            const facing: 1 | -1 = targetX < cur.x ? -1 : targetX > cur.x ? 1 : cur.facing;
            const walkDuration = panicMode ? 700 : 1400;
            const pauseAfter = panicMode ? 400 + Math.random() * 600 : 1800 + Math.random() * 2600;

            next[m.id] = {
              x: targetX,
              y: targetY,
              facing,
              isWalking: true,
              nextMoveAt: now + walkDuration + pauseAfter,
            };

            setTimeout(() => {
              setMonkeyPositions((latest) => {
                const item = latest[m.id];
                if (!item || !item.isWalking) return latest;
                return {
                  ...latest,
                  [m.id]: { ...item, isWalking: false },
                };
              });
            }, walkDuration);
          }
        }

        return changed ? next : prev;
      });
    }, 650);

    return () => clearInterval(interval);
  }, [wanderingEnabled, balance, draggingId, panicMode]);

  // Banana chase loop: only hungry monkeys chase; full monkeys ignore it!
  useEffect(() => {
    if (!activeBanana?.inPlay || balance < 10000) return;

    const chaseInterval = setInterval(() => {
      const banana = activeBananaRef.current;
      if (!banana || !banana.inPlay || eatingLockRef.current) return;

      const now = Date.now();
      const currentPositions = monkeyPositionsRef.current;
      const nextPositions: Record<number, MonkeyPosState> = { ...currentPositions };
      let winnerMonkey: (typeof MONKEYS)[number] | null = null;
      let winnerPos: { x: number; y: number } | null = null;

      for (const m of MONKEYS) {
        if (balance < m.unlockThreshold) continue;
        if (draggingIdRef.current === m.id) continue;
        if (thrownMonkeysRef.current[m.id]) continue;

        const isFull = (fullUntilRef.current[m.id] || 0) > now;
        if (isFull) continue; // Already full -> does NOT chase!

        const cur = currentPositions[m.id];
        if (!cur) continue;

        // Target monkey center (cur.x + 5, cur.y + 4) toward banana (banana.x, banana.y)
        const targetX = clamp(banana.x - 5, 5, 85);
        const targetY = clamp(banana.y - 3, 6, 38);

        const dx = targetX - cur.x;
        const dy = targetY - cur.y;
        const distToTarget = Math.hypot(dx, dy);

        const stepSpeed = 3.8 + ((m.id % 3) * 0.45);
        let nextX = cur.x;
        let nextY = cur.y;

        if (distToTarget > 0.6) {
          const move = Math.min(stepSpeed, distToTarget);
          nextX = clamp(cur.x + (dx / distToTarget) * move, 5, 85);
          nextY = clamp(cur.y + (dy / distToTarget) * move, 6, 38);
        }

        const facing: 1 | -1 = dx < -0.5 ? -1 : dx > 0.5 ? 1 : cur.facing;
        nextPositions[m.id] = {
          x: nextX,
          y: nextY,
          facing,
          isWalking: true,
          nextMoveAt: now + 1800,
        };

        // Check catch distance if banana is reachable on the floor/lower zone (y <= 48)
        const centerDist = Math.hypot(nextX + 5 - banana.x, nextY + 5 - banana.y);
        if (!winnerMonkey && banana.y <= 48 && centerDist <= 8.5) {
          winnerMonkey = m;
          winnerPos = { x: nextX, y: nextY };
        }
      }

      if (winnerMonkey && winnerPos) {
        eatingLockRef.current = true;
        // Stop walking animations cleanly
        for (const m of MONKEYS) {
          if (nextPositions[m.id]) {
            nextPositions[m.id] = {
              ...nextPositions[m.id],
              isWalking: false,
              nextMoveAt: now + 2200,
            };
          }
        }
        setMonkeyPositions(nextPositions);
        setActiveBanana(null);

        const eatenOk = onConsumeOneBanana(winnerMonkey.fullName);
        if (eatenOk) {
          setFullUntilMap((prev) => ({ ...prev, [winnerMonkey!.id]: now + 45000 }));
          setMonkeyEmotes((prev) => ({
            ...prev,
            [winnerMonkey!.id]: { mood: 'chewing', action: 'dance', until: now + 3200 },
          }));
          setNowTick(now);
          spawnParticle(winnerPos.x + 5, winnerPos.y + 18, 'favorite', 'text-coral-alert');
          spawnParticle(winnerPos.x + 8, winnerPos.y + 22, 'star', 'text-honey-gold');
          setSpeechBubble({
            id: winnerMonkey.id,
            text: '搶到了！這根香蕉超甜超好吃～ 🍌',
          });
          const winId = winnerMonkey.id;
          setTimeout(() => {
            setSpeechBubble((cur) => (cur?.id === winId ? null : cur));
          }, 2800);
        }
        eatingLockRef.current = false;
      } else {
        setMonkeyPositions(nextPositions);
      }
    }, 140);

    return () => clearInterval(chaseInterval);
  }, [activeBanana?.inPlay, balance, onConsumeOneBanana]);

  // 60fps Throw Inertia, Wall Bounce & Diverse Landing Reaction physics loop
  const hasFlyingMonkeys = Object.keys(flyingIds).length > 0;
  useEffect(() => {
    if (!hasFlyingMonkeys) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (nowPerf: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (nowPerf - lastTime) / 1000));
      lastTime = nowPerf;
      const nowMs = Date.now();
      const bodies = thrownMonkeysRef.current;
      const activeIds = Object.keys(bodies).map(Number);

      if (activeIds.length === 0) {
        setFlyingIds({});
        return;
      }

      let anySettled = false;
      const nextPositions: Record<number, MonkeyPosState> = { ...monkeyPositionsRef.current };

      for (const mId of activeIds) {
        const body = bodies[mId];
        const cur = nextPositions[mId];
        if (!body || !cur) {
          delete bodies[mId];
          anySettled = true;
          continue;
        }

        // Gravity & air drag
        body.vy -= 148 * dt;
        body.vx *= Math.pow(0.965, dt * 60);

        let nextX = cur.x + body.vx * dt;
        let nextY = cur.y + body.vy * dt;
        let facing: 1 | -1 = body.vx < -4 ? -1 : body.vx > 4 ? 1 : cur.facing;

        // Left / Right scene boundary bounce
        if (nextX <= 3) {
          nextX = 3;
          body.vx = Math.abs(body.vx) * 0.68;
          facing = 1;
          if (!body.hitWall || nowMs - body.hitReactionAt > 250) {
            body.hitWall = true;
            body.hitReactionAt = nowMs;
            spawnParticle(5, Math.min(82, nextY + 14), 'star', 'text-coral-alert');
            setSpeechBubble({ id: mId, text: '咚！撞到左邊牆壁反彈了！' });
            setMonkeyEmotes((prev) => ({
              ...prev,
              [mId]: { mood: 'dizzy', action: 'fall', until: nowMs + 650 },
            }));
          }
        } else if (nextX >= 87) {
          nextX = 87;
          body.vx = -Math.abs(body.vx) * 0.68;
          facing = -1;
          if (!body.hitWall || nowMs - body.hitReactionAt > 250) {
            body.hitWall = true;
            body.hitReactionAt = nowMs;
            spawnParticle(93, Math.min(82, nextY + 14), 'star', 'text-coral-alert');
            setSpeechBubble({ id: mId, text: '咚！撞到右邊邊框彈回來啦！' });
            setMonkeyEmotes((prev) => ({
              ...prev,
              [mId]: { mood: 'dizzy', action: 'fall', until: nowMs + 650 },
            }));
          }
        }

        // Ceiling boundary bounce
        if (nextY >= 74) {
          nextY = 74;
          body.vy = -Math.abs(body.vy) * 0.55;
          if (!body.hitWall || nowMs - body.hitReactionAt > 250) {
            body.hitWall = true;
            body.hitReactionAt = nowMs;
            spawnParticle(nextX + 5, 84, 'star', 'text-honey-gold');
            setSpeechBubble({ id: mId, text: '哇！頂到天花板掉下來了！' });
          }
        }

        // Floor collision & rebound vs final landing reaction
        if (nextY <= body.floorY && body.vy < 0) {
          nextY = body.floorY;
          if (body.bounces === 0 && Math.abs(body.vy) > 46) {
            body.vy = Math.abs(body.vy) * 0.42;
            body.vx *= 0.72;
            body.bounces += 1;
            spawnParticle(nextX + 5, nextY + 4, 'auto_awesome', 'text-honey-gold');
            nextPositions[mId] = {
              ...cur,
              x: nextX,
              y: nextY,
              facing,
              isWalking: false,
            };
          } else {
            // Settled on floor -> pick varied landing recovery skit!
            const hitWall = body.hitWall;
            const pool = hitWall
              ? LANDING_REACTIONS.filter((r) => r.id !== 'acrobat')
              : LANDING_REACTIONS;
            const reaction = pool[Math.floor(Math.random() * pool.length)];

            // Slight roll displacement on floor if reaction is 'roll'
            const finalX =
              reaction.id === 'roll'
                ? clamp(nextX + (body.vx >= 0 ? 5 : -5), 6, 84)
                : nextX;

            delete bodies[mId];
            anySettled = true;

            nextPositions[mId] = {
              x: finalX,
              y: body.floorY,
              facing,
              isWalking: false,
              nextMoveAt: nowMs + reaction.duration + 1200,
            };

            setMonkeyEmotes((prev) => ({
              ...prev,
              [mId]: {
                mood: reaction.mood,
                action: reaction.action,
                until: nowMs + reaction.duration,
              },
            }));
            setNowTick(nowMs);
            spawnParticle(
              finalX + 5,
              body.floorY + 14,
              reaction.particle.icon,
              reaction.particle.colorClass,
            );

            const quoteList =
              hitWall && reaction.wallQuotes ? reaction.wallQuotes : reaction.quotes;
            const line = quoteList[Math.floor(Math.random() * quoteList.length)];
            setSpeechBubble({ id: mId, text: line });
            setTimeout(() => {
              setSpeechBubble((prev) => (prev?.id === mId ? null : prev));
            }, reaction.duration);
          }
        } else {
          nextPositions[mId] = {
            ...cur,
            x: nextX,
            y: nextY,
            facing,
            isWalking: false,
          };
        }
      }

      setMonkeyPositions(nextPositions);
      if (anySettled) {
        const remaining: Record<number, boolean> = {};
        for (const k of Object.keys(thrownMonkeysRef.current)) {
          remaining[Number(k)] = true;
        }
        setFlyingIds(remaining);
      }

      if (Object.keys(thrownMonkeysRef.current).length > 0) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [hasFlyingMonkeys]);

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearLongPress();
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, monkeyId: number) => {
    e.stopPropagation();
    // Ignore right-click / secondary mouse buttons so contextmenu handles costume switching cleanly
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const pos = monkeyPositions[monkeyId];
    if (!pos) return;

    clearLongPress();
    longPressTriggeredRef.current = false;

    const targetEl = e.currentTarget;
    const pointerId = e.pointerId;
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      const curSession = dragSessionRef.current;
      if (!curSession || curSession.id !== monkeyId || curSession.hasMoved) return;

      longPressTriggeredRef.current = true;
      dragSessionRef.current = null;
      setDraggingId(null);
      try {
        targetEl.releasePointerCapture(pointerId);
      } catch {
        // Ignore if already released
      }
      onOpenCostumePicker(monkeyId);
    }, 480);

    // Cancel any active flight if user grabs monkey mid-air
    if (thrownMonkeysRef.current[monkeyId]) {
      delete thrownMonkeysRef.current[monkeyId];
      setFlyingIds((prev) => {
        const copy = { ...prev };
        delete copy[monkeyId];
        return copy;
      });
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(monkeyId);
    setMonkeyPositions((prev) => ({
      ...prev,
      [monkeyId]: { ...prev[monkeyId], isWalking: false },
    }));

    dragSessionRef.current = {
      id: monkeyId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: pos.x,
      startY: pos.y,
      hasMoved: false,
      samples: [{ t: performance.now(), x: pos.x, y: pos.y }],
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>, monkeyId: number) => {
    const session = dragSessionRef.current;
    if (!session || session.id !== monkeyId || !officeRef.current) return;

    const dxPx = e.clientX - session.startClientX;
    const dyPx = e.clientY - session.startClientY;
    if (!session.hasMoved && Math.hypot(dxPx, dyPx) > 6) {
      clearLongPress();
      session.hasMoved = true;
      setSpeechBubble({ id: monkeyId, text: '哇！飛起來啦～要丟我去哪裡？' });
    }

    if (!session.hasMoved) return;

    const rect = officeRef.current.getBoundingClientRect();
    const dxPct = (dxPx / rect.width) * 100;
    const dyPct = (-dyPx / rect.height) * 100;

    const nextX = clamp(session.startX + dxPct, 3, 87);
    const nextY = clamp(session.startY + dyPct, 4, 74);
    const facing: 1 | -1 = dxPx < -2 ? -1 : dxPx > 2 ? 1 : monkeyPositions[monkeyId]?.facing || 1;

    const nowPerf = performance.now();
    session.samples.push({ t: nowPerf, x: nextX, y: nextY });
    session.samples = session.samples.filter((s) => nowPerf - s.t <= 95);

    setMonkeyPositions((prev) => ({
      ...prev,
      [monkeyId]: {
        ...prev[monkeyId],
        x: nextX,
        y: nextY,
        facing,
        isWalking: false,
      },
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>, monkeyId: number) => {
    clearLongPress();
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      dragSessionRef.current = null;
      setDraggingId(null);
      return;
    }

    const session = dragSessionRef.current;
    if (!session || session.id !== monkeyId) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }

    dragSessionRef.current = null;
    setDraggingId(null);

    const now = Date.now();

    if (!session.hasMoved) {
      setMonkeyPositions((prev) => ({
        ...prev,
        [monkeyId]: {
          ...prev[monkeyId],
          isWalking: false,
          nextMoveAt: now + 2600,
        },
      }));
      // Treat as interactive tap/click with fun random emote reaction
      onMonkeyClick();
      const monkey = MONKEYS.find((m) => m.id === monkeyId);
      const pos = monkeyPositions[monkeyId];
      if (pos) {
        spawnParticle(pos.x + 5, pos.y + 18, 'favorite', 'text-coral-alert');
      }
      const clickEmotes: Array<{ mood: MonkeyMood; action: MonkeyAction }> = [
        { mood: 'love', action: 'wave' },
        { mood: 'starry', action: 'jump' },
        { mood: 'wink', action: 'dance' },
        { mood: 'starry', action: 'spin' },
      ];
      const react = clickEmotes[Math.floor(Math.random() * clickEmotes.length)];
      setMonkeyEmotes((prev) => ({
        ...prev,
        [monkeyId]: { ...react, until: now + 2100 },
      }));
      setNowTick(now);

      const randomLine =
        Math.random() > 0.45 && monkey
          ? monkey.officeSpeech
          : PLAYFUL_QUOTES[Math.floor(Math.random() * PLAYFUL_QUOTES.length)];
      setSpeechBubble({
        id: monkeyId,
        text: panicMode ? '救命啊！裝備都飛走了！' : randomLine,
      });
      setTimeout(() => {
        setSpeechBubble((cur) => (cur?.id === monkeyId ? null : cur));
      }, 2600);
    } else {
      onMonkeyClick();
      const curPos = monkeyPositionsRef.current[monkeyId] || { x: session.startX, y: session.startY };
      const samples = session.samples;
      const first = samples[0];
      const last = samples[samples.length - 1];
      let vx = 0;
      let vy = 0;
      if (first && last && last.t - first.t >= 12) {
        const dtSec = (last.t - first.t) / 1000;
        vx = clamp((last.x - first.x) / dtSec, -220, 220);
        vy = clamp((last.y - first.y) / dtSec, -220, 220);
      }

      const speed = Math.hypot(vx, vy);
      const isThrownOrElevated = speed >= 26 || curPos.y > 35;

      if (isThrownOrElevated) {
        const floorTarget = clamp(Math.round(curPos.y > 34 ? 14 + Math.random() * 14 : curPos.y), 6, 34);
        thrownMonkeysRef.current[monkeyId] = {
          vx,
          vy: Math.max(vy, curPos.y > 35 && vy > -10 ? 12 : vy),
          floorY: floorTarget,
          bounces: 0,
          hitWall: false,
          hitReactionAt: 0,
        };
        setFlyingIds((prev) => ({ ...prev, [monkeyId]: true }));
        setMonkeyEmotes((prev) => ({
          ...prev,
          [monkeyId]: { mood: 'surprised', action: 'fall', until: now + 1800 },
        }));
        setSpeechBubble({ id: monkeyId, text: '呀啊──飛出去了！！' });
      } else {
        setMonkeyPositions((prev) => ({
          ...prev,
          [monkeyId]: {
            ...prev[monkeyId],
            isWalking: false,
            nextMoveAt: now + 2600,
          },
        }));
        spawnParticle(curPos.x + 5, curPos.y + 16, 'auto_awesome', 'text-honey-gold');
        setSpeechBubble({ id: monkeyId, text: '這裡視野真不錯！' });
        setTimeout(() => {
          setSpeechBubble((cur) => (cur?.id === monkeyId ? null : cur));
        }, 1800);
      }
    }
  };

  const handleRallyMonkeys = () => {
    onMonkeyClick();
    const active = MONKEYS.filter((m) => balance >= m.unlockThreshold);
    const now = Date.now();
    setMonkeyPositions((prev) => {
      const next = { ...prev };
      const count = active.length;
      active.forEach((m, idx) => {
        const spread = count === 1 ? 45 : 14 + (idx / Math.max(1, count - 1)) * 66;
        const rowY = idx % 2 === 0 ? 12 : 22;
        next[m.id] = {
          x: Math.round(spread),
          y: rowY,
          facing: spread < 45 ? 1 : -1,
          isWalking: true,
          nextMoveAt: now + 4200,
        };
        spawnParticle(spread + 4, rowY + 18, 'star', 'text-honey-gold');
      });
      return next;
    });

    setTimeout(() => {
      setMonkeyPositions((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          next[Number(key)] = { ...next[Number(key)], isWalking: false };
        }
        return next;
      });
    }, 1400);
  };

  const handleSpawnBanana = () => {
    if (activeBanana) {
      onMonkeyClick();
      setActiveBanana(null);
      return;
    }

    if (bananas < 1) {
      onBananaNotice('香蕉庫存不足', '請先到「成就任務」完成任務領取金黃香蕉（每次餵食消耗 1 根）！');
      return;
    }

    const now = Date.now();
    const unlocked = MONKEYS.filter((m) => balance >= m.unlockThreshold);
    const hungryMonkeys = unlocked.filter((m) => (fullUntilMap[m.id] || 0) <= now);
    if (hungryMonkeys.length === 0) {
      onBananaNotice('大家都吃飽囉！', '目前辦公室裡的猴子全都吃飽了，等牠們消化一下再餵吧！');
      if (unlocked.length > 0) {
        const pick = unlocked[Math.floor(Math.random() * unlocked.length)];
        setSpeechBubble({ id: pick.id, text: '好飽喔～等消化一下再吃！💤' });
        setTimeout(() => setSpeechBubble((cur) => (cur?.id === pick.id ? null : cur)), 2400);
      }
      return;
    }

    onMonkeyClick();
    eatingLockRef.current = false;
    setActiveBanana({ x: 50, y: 78, inPlay: false, isDragging: false });
  };

  const handleBananaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!activeBanana) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    bananaDragRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: activeBanana.x,
      startY: activeBanana.y,
      hasMoved: false,
    };
    setActiveBanana((prev) => (prev ? { ...prev, isDragging: true } : null));
  };

  const handleBananaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = bananaDragRef.current;
    if (!session || !officeRef.current) return;

    const dxPx = e.clientX - session.startClientX;
    const dyPx = e.clientY - session.startClientY;
    if (!session.hasMoved && Math.hypot(dxPx, dyPx) > 6) {
      session.hasMoved = true;
    }
    if (!session.hasMoved) return;

    const rect = officeRef.current.getBoundingClientRect();
    const dxPct = (dxPx / rect.width) * 100;
    const dyPct = (-dyPx / rect.height) * 100;

    const nextX = clamp(session.startX + dxPct, 6, 94);
    const nextY = clamp(session.startY + dyPct, 8, 86);

    setActiveBanana((prev) =>
      prev
        ? {
            x: nextX,
            y: nextY,
            inPlay: prev.inPlay || nextY <= 70 || Math.hypot(dxPx, dyPx) > 14,
            isDragging: true,
          }
        : null,
    );
  };

  const handleBananaPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = bananaDragRef.current;
    if (!session) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
    bananaDragRef.current = null;

    setActiveBanana((prev) => {
      if (!prev) return null;
      if (!session.hasMoved) {
        // Quick tap on the docked banana drops it right onto the office floor
        return { x: 50, y: 24, inPlay: true, isDragging: false };
      }
      // Dropped banana settles onto the reachable floor if released high up
      return {
        x: prev.x,
        y: prev.y > 44 ? 26 : prev.y,
        inPlay: true,
        isDragging: false,
      };
    });
  };

  const handleQuickTypeSwitch = (nextType: TransactionType) => {
    setQuickType(nextType);
    const cats = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setQuickCategory(cats[0].label);
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(quickAmount);
    if (!numericAmount || numericAmount <= 0) return;

    const catObj = quickCategories.find((c) => c.label === quickCategory) || quickCategories[0];
    onAddTransaction({
      type: quickType,
      title: quickNote.trim() || catObj.label,
      amount: numericAmount,
      category: catObj.label,
      icon: catObj.icon,
      date: quickDate,
      note: quickNote.trim() || undefined,
    });
    setQuickAmount('');
    setQuickNote('');
  };

  const nextMilestone = getNextUnlockMilestone(balance);
  let progressPct = 100;
  if (nextMilestone) {
    const span = Math.max(1, nextMilestone.threshold - nextMilestone.prevThreshold);
    progressPct = Math.min(
      100,
      Math.max(0, Math.round(((balance - nextMilestone.prevThreshold) / span) * 100)),
    );
  }

  const unlockedMonkeys = MONKEYS.filter((m) => balance >= m.unlockThreshold);

  return (
    <div className="flex flex-col gap-6">
      {/* B. 財務狀態區 */}
      <section aria-label="財務狀態總覽" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <article className="lg:col-span-7 bg-card-surface text-on-surface rounded-2xl border border-outline-variant p-5 md:p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-on-surface-variant">
                目前總存款餘額
              </span>
              <span className="font-display text-3xl md:text-[44px] md:leading-[52px] font-bold text-primary tabular-nums tracking-tight">
                {formatCurrency(balance)}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenTxModal('income')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container font-semibold text-sm hover:opacity-95 active:translate-y-0.5 transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">add_circle</span>
                <span>記收入</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenTxModal('expense')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-error text-on-error border-b-4 border-on-error-container font-semibold text-sm hover:opacity-95 active:translate-y-0.5 transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">remove_circle</span>
                <span>記支出</span>
              </button>
            </div>
          </div>

          {/* 存款進度條 */}
          <div className="bg-surface-container-low rounded-xl border border-outline-variant p-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-secondary" aria-hidden="true">
                  workspace_premium
                </span>
                <span className="text-sm font-semibold text-on-surface">
                  {nextMilestone
                    ? `距離解鎖「${nextMilestone.label}」還差 ${formatCurrency(nextMilestone.threshold - balance)}`
                    : '已解鎖全部 7 隻理財猴與全套豪華裝備！'}
                </span>
              </div>
              <span className="text-xs font-semibold text-primary tabular-nums">
                {progressPct}%
              </span>
            </div>

            <div className="w-full h-4 rounded-full bg-surface-container overflow-hidden border border-outline-variant">
              <div
                className="h-full rounded-full bg-sage-primary transition-all duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant tabular-nums">
              <span>{nextMilestone ? formatCurrency(nextMilestone.prevThreshold) : 'NT$ 8,700,000'}</span>
              <span>{nextMilestone ? `目標 ${formatCurrency(nextMilestone.threshold)}` : '七猴制霸'}</span>
            </div>
          </div>
        </article>

        {/* 總收入 & 總支出雙卡片 */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 items-stretch">
          <article className="bg-card-surface text-on-surface rounded-2xl border border-outline-variant p-5 md:p-6 shadow-sm flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-on-surface-variant">總收入</span>
              <span className="font-display text-2xl md:text-4xl font-bold text-primary tabular-nums">
                + {formatCurrency(totalIncome)}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">trending_up</span>
            </div>
          </article>

          <article className="bg-card-surface text-on-surface rounded-2xl border border-outline-variant p-5 md:p-6 shadow-sm flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-on-surface-variant">總支出</span>
              <span className="font-display text-2xl md:text-4xl font-bold text-error tabular-nums">
                - {formatCurrency(totalExpense)}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-error-container text-on-error-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">trending_down</span>
            </div>
          </article>
        </div>
      </section>

      {/* C. 猴子辦公室與世界場景（核心視覺） */}
      <section
        aria-label="猴子辦公室遊戲場景"
        className="bg-card-surface rounded-2xl border-2 border-light-wood p-4 md:p-6 shadow-sm flex flex-col gap-3.5"
      >
        {(() => {
          const currentScene = ALL_SCENES.find((s) => s.id === activeSceneId) || ALL_SCENES[0];
          const unlockedWorldCount = UNLOCKABLE_SCENES.filter((s) =>
            unlockedSceneIds.includes(s.id),
          ).length;

          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                    {currentScene.icon}
                  </span>
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    {currentScene.name}
                  </h2>
                  <span className="inline-flex items-center px-3 py-0.5 rounded-md bg-secondary-container text-on-secondary-container text-xs font-semibold">
                    {panicMode
                      ? '猴子崩潰警戒中'
                      : balance < 10000
                        ? '空房間等待夥伴'
                        : `${unlockedMonkeys.length} / 7 隻猴子互動中`}
                  </span>
                </div>

                {/* Interactive Office Controls */}
                <div className="flex items-center gap-2 flex-wrap">
                  {balance >= 10000 && (
                    <>
                      <button
                        type="button"
                        onClick={handleSpawnBanana}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-b-2 text-xs font-semibold transition-transform active:translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
                          activeBanana
                            ? 'bg-secondary text-on-secondary border-cocoa-text'
                            : 'bg-honey-gold text-on-honey-gold border-secondary hover:opacity-95'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                          <path
                            d="M5 17 C9 19, 17 15, 19 6 C19.5 4.5, 18 4, 17.2 5 C15 11, 10 14, 5.5 14.5 C4.2 14.7, 4 16.5, 5 17 Z"
                            fill="#FFF3B0"
                            stroke="#594A3C"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>{activeBanana ? `收起香蕉 (${bananas})` : `餵香蕉 (1 / 剩 ${bananas})`}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPropBagOpen((v) => !v)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-b-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          propBagOpen
                            ? 'bg-secondary text-on-secondary border-cocoa-text'
                            : 'bg-secondary-container text-on-secondary-container border-secondary/40 hover:opacity-90'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">backpack</span>
                        <span>
                          道具袋 ({Object.values(propInventory).reduce((a, b) => a + b, 0)})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRallyMonkeys}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container hover:opacity-90 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">groups</span>
                        <span>集合點名</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setWanderingEnabled((v) => !v)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          {wanderingEnabled ? 'directions_walk' : 'pause_circle'}
                        </span>
                        <span>{wanderingEnabled ? '自由走動中' : '已暫停走動'}</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleQuickSwitchScene}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant hover:bg-surface-container-high text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">swap_horiz</span>
                    <span>快速切換 ({unlockedWorldCount}/10)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container border border-secondary/40 hover:opacity-90 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">fullscreen</span>
                    <span>全畫面</span>
                  </button>

                  <button
                    type="button"
                    onClick={onTogglePanicPreview}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      panicMode
                        ? 'bg-error text-on-error'
                        : 'bg-error-container text-on-error-container hover:opacity-90'
                    }`}
                  >
                    {panicMode ? '安撫猴子' : '預覽崩潰狀態'}
                  </button>
                </div>
              </div>
            </>
          );
        })()}

        {/* 道具袋展開抽屜 */}
        {propBagOpen && (
          <div className="bg-surface-container-low rounded-xl border border-outline-variant p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-secondary" aria-hidden="true">backpack</span>
                <span>點選道具放入場景（目前金幣：{coins} 枚）</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPropBagOpen(false);
                  onNavigate('shop');
                }}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                前往道具商店選購 &rarr;
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {SHOP_PROPS.map((prop) => {
                const count = propInventory[prop.id] || 0;
                return (
                  <button
                    key={prop.id}
                    type="button"
                    disabled={count <= 0}
                    onClick={() => handleDeployProp(prop.id)}
                    className={`rounded-xl border p-2 flex flex-col items-center gap-1 text-center transition-colors ${
                      count > 0
                        ? 'bg-card-surface border-sage-primary hover:bg-primary-container/25 cursor-pointer'
                        : 'bg-surface-container border-outline-variant opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <ScenePropSvg
                      propId={prop.id}
                      opened={prop.id === 'mystery-box' || prop.id === 'banana-pinata'}
                      className="w-10 h-10"
                    />
                    <span className="text-[11px] font-bold text-on-surface truncate w-full">{prop.name}</span>
                    <span className="text-[10px] font-semibold text-secondary tabular-nums">剩 {count} 個</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 橫向大型遊戲場景容器 */}
        {(() => {
          const activeScene = ALL_SCENES.find((s) => s.id === activeSceneId) || ALL_SCENES[0];
          const isDiscoActive = discoUntil > nowTick;
          const isBubbleActive = bubbleUntil > nowTick;
          const isCampfireActive = campfireUntil > nowTick;
          return (
        <div
          ref={officeRef}
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 w-screen h-[100dvh] rounded-none border-0 bg-cocoa-text overflow-hidden select-none'
              : 'relative w-full aspect-[16/9] min-h-[300px] sm:min-h-[360px] max-h-[560px] rounded-2xl overflow-hidden border-2 border-light-wood bg-surface-container select-none'
          }
        >
          {/* 全畫面懸浮控制列（支援手機橫向旋轉與安全邊界） */}
          {isFullscreen && (
            <div className="absolute top-3 inset-x-3 z-50 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card-surface/90 backdrop-blur-sm border border-outline-variant shadow-md">
                <span className="material-symbols-outlined text-base text-primary" aria-hidden="true">
                  {activeScene.icon}
                </span>
                <span className="text-xs sm:text-sm font-bold text-on-surface whitespace-nowrap">
                  {activeScene.name}
                </span>
                <span className="hidden sm:inline text-[11px] font-semibold text-on-surface-variant">
                  {balance < 10000 ? '空房間' : `${unlockedMonkeys.length}/7 隻`}
                </span>
              </div>

              <span className="landscape:hidden sm:hidden pointer-events-none px-2.5 py-1 rounded-lg bg-on-surface/70 text-card-surface text-[11px] font-semibold shadow">
                橫轉手機視野更寬廣
              </span>

              <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap">
                {balance >= 10000 && (
                  <>
                    <button
                      type="button"
                      onClick={handleSpawnBanana}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-honey-gold/95 text-on-honey-gold border border-secondary text-xs font-bold shadow cursor-pointer"
                    >
                      <span>{activeBanana ? '收起香蕉' : `餵香蕉 (${bananas})`}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPropBagOpen((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-card-surface/90 text-on-surface border border-outline-variant text-xs font-bold shadow cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm text-secondary" aria-hidden="true">backpack</span>
                      <span>道具 ({Object.values(propInventory).reduce((a, b) => a + b, 0)})</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleQuickSwitchScene}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-card-surface/90 text-on-surface border border-outline-variant text-xs font-bold shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">swap_horiz</span>
                  <span>快速切換</span>
                </button>
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-error text-on-error text-xs font-bold shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">fullscreen_exit</span>
                  <span>退出</span>
                </button>
              </div>
            </div>
          )}

          {/* 全畫面快速道具列 */}
          {isFullscreen && propBagOpen && (
            <div className="absolute top-14 right-3 z-50 w-[min(92vw,420px)] max-h-[55vh] overflow-y-auto rounded-2xl bg-card-surface/95 backdrop-blur-sm border-2 border-light-wood p-3 shadow-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-on-surface">點選道具立即放入場景</span>
                <button
                  type="button"
                  onClick={() => setPropBagOpen(false)}
                  className="w-6 h-6 rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {SHOP_PROPS.map((prop) => {
                  const count = propInventory[prop.id] || 0;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      disabled={count <= 0}
                      onClick={() => handleDeployProp(prop.id)}
                      className={`rounded-xl border p-1.5 flex flex-col items-center gap-0.5 text-center ${
                        count > 0
                          ? 'bg-card-surface border-sage-primary hover:bg-primary-container/25 cursor-pointer'
                          : 'bg-surface-container border-outline-variant opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <ScenePropSvg
                        propId={prop.id}
                        opened={prop.id === 'mystery-box' || prop.id === 'banana-pinata'}
                        className="w-9 h-9"
                      />
                      <span className="text-[10px] font-bold text-on-surface truncate w-full">{prop.name}</span>
                      <span className="text-[10px] font-semibold text-secondary tabular-nums">×{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!bgError ? (
            <img
              src={activeScene.imageSrc}
              alt={`${activeScene.name}（${activeScene.subtitle}）`}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setBgError(true)}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-surface-container-low via-cream-bg to-light-wood/50 pointer-events-none" />
          )}

          {/* 迪斯可球彩光濾鏡 */}
          {isDiscoActive && (
            <div
              className="absolute inset-0 z-10 pointer-events-none animate-pulse"
              style={{
                background:
                  'radial-gradient(circle at 25% 35%, rgba(255,117,143,0.28), transparent 48%), radial-gradient(circle at 75% 30%, rgba(125,211,252,0.28), transparent 48%), radial-gradient(circle at 50% 80%, rgba(255,224,102,0.26), transparent 52%)',
              }}
            />
          )}

          {/* 夢幻泡泡機氛圍層 */}
          {isBubbleActive && (
            <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
              {[
                { left: '14%', bottom: '28%', size: 22, color: 'rgba(186,230,253,0.58)' },
                { left: '28%', bottom: '56%', size: 16, color: 'rgba(251,207,232,0.58)' },
                { left: '42%', bottom: '40%', size: 26, color: 'rgba(221,214,254,0.55)' },
                { left: '58%', bottom: '62%', size: 18, color: 'rgba(254,240,138,0.56)' },
                { left: '72%', bottom: '34%', size: 24, color: 'rgba(186,230,253,0.58)' },
                { left: '84%', bottom: '52%', size: 20, color: 'rgba(251,207,232,0.56)' },
                { left: '36%', bottom: '74%', size: 14, color: 'rgba(167,243,208,0.56)' },
                { left: '66%', bottom: '78%', size: 18, color: 'rgba(221,214,254,0.56)' },
              ].map((b, i) => (
                <span
                  key={i}
                  style={{
                    left: b.left,
                    bottom: b.bottom,
                    width: b.size,
                    height: b.size,
                    background: b.color,
                    border: '1.5px solid rgba(255,255,255,0.85)',
                    animationDelay: `${i * 0.22}s`,
                  }}
                  className="absolute rounded-full animate-prop-float"
                />
              ))}
            </div>
          )}

          {/* 暖暖營火氛圍暖光 */}
          {isCampfireActive && (
            <div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 82%, rgba(251,146,60,0.28), rgba(253,224,71,0.12) 40%, transparent 72%)',
              }}
            />
          )}

          {/* 放置中的互動道具 */}
          {placedProp && (
            <div
              style={{
                left: `${placedProp.x}%`,
                bottom: `${placedProp.y}%`,
                transform: 'translate(-50%, 0)',
                zIndex:
                  placedProp.propId === 'disco-ball' || placedProp.propId === 'banana-pinata'
                    ? 35
                    : Math.round(28 - placedProp.y * 0.4),
              }}
              className={`absolute pointer-events-none flex flex-col items-center ${
                placedProp.propId === 'helium-balloon' ||
                placedProp.propId === 'disco-ball' ||
                placedProp.propId === 'banana-pinata'
                  ? 'animate-prop-float'
                  : ''
              }`}
            >
              <span className="mb-0.5 px-2 py-0.5 rounded-md bg-card-surface/95 border border-outline-variant text-[10px] font-bold text-on-surface whitespace-nowrap shadow-sm">
                {getPropById(placedProp.propId).name}
                {placedProp.opened && placedProp.propId === 'mystery-box' ? '・彩虹噴射！' : ''}
                {placedProp.opened && placedProp.propId === 'banana-pinata' ? '・香蕉雨 +3！' : ''}
                {placedProp.opened && placedProp.propId === 'hamster-wheel' ? '・發電 +25 金幣！' : ''}
              </span>
              <ScenePropSvg
                propId={placedProp.propId}
                opened={placedProp.opened}
                className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md"
              />
            </div>
          )}

          {/* 危機警報橫幅 */}
          {panicMode && (
            <div className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-error text-on-error shadow-md flex items-center gap-2 max-w-[92%] pointer-events-none">
              <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">warning</span>
              <span className="text-xs sm:text-sm font-semibold">
                存款大幅縮水！猴子脫掉裝備、準備逃離辦公室！
              </span>
            </div>
          )}

          {/* 空房間提示（存款 < NT$10,000 時顯示） */}
          {balance < 10000 && (
            <div className="absolute inset-0 z-20 bg-on-surface/25 flex items-center justify-center p-4">
              <div className="bg-card-surface rounded-2xl border-2 border-light-wood p-5 sm:p-6 max-w-md text-center shadow-lg flex flex-col items-center gap-3.5">
                <div className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">savings</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-lg sm:text-xl font-bold text-on-surface">
                    辦公室目前空蕩蕩的⋯
                  </h3>
                  <p className="text-sm sm:text-base font-semibold text-primary">
                    存超過 1 萬，迎來你的 1 號理財猴！
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTxModal('income')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container font-semibold text-sm hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">add_circle</span>
                  <span>馬上存一筆</span>
                </button>
              </div>
            </div>
          )}

          {/* Floating Reaction Particles */}
          {particles.map((pt) => (
            <span
              key={pt.id}
              style={{ left: `${pt.x}%`, bottom: `${pt.y}%` }}
              className={`absolute z-30 pointer-events-none animate-float-up ${pt.colorClass}`}
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-2xl drop-shadow-sm">{pt.icon}</span>
            </span>
          ))}

          {/* 可拖移的 1 根金黃香蕉 */}
          {activeBanana && (
            <div
              role="button"
              tabIndex={0}
              aria-label="拖移香蕉進辦公室餵猴子"
              onPointerDown={handleBananaPointerDown}
              onPointerMove={handleBananaPointerMove}
              onPointerUp={handleBananaPointerUp}
              onPointerCancel={handleBananaPointerUp}
              style={{
                left: `${activeBanana.x}%`,
                bottom: `${activeBanana.y}%`,
                transform: 'translate(-50%, 50%)',
              }}
              className={`absolute z-45 touch-none select-none flex flex-col items-center gap-1 ${
                activeBanana.isDragging ? 'cursor-grabbing scale-115' : 'cursor-grab animate-monkey-bob'
              }`}
            >
              {!activeBanana.inPlay && (
                <span className="px-2.5 py-1 rounded-lg bg-card-surface/95 border border-secondary text-on-surface text-[11px] sm:text-xs font-semibold shadow-md whitespace-nowrap pointer-events-none">
                  按住拖進場景（或輕點放下）餵猴子！
                </span>
              )}
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-honey-gold/90 border-2 border-cocoa-text shadow-lg flex items-center justify-center">
                <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-sm" aria-hidden="true">
                  <path
                    d="M12 43 C22 52, 46 43, 52 16 C53 12, 49 10, 46 13 C41 28, 28 36, 14 37 C10 37.5, 9 41, 12 43 Z"
                    fill="#FFE066"
                    stroke="#594A3C"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M47 13 L51 9"
                    stroke="#594A3C"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M21 41 C30 41, 40 34, 45 23"
                    fill="none"
                    stroke="#FFF8D6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          )}

          {/* 獨立 7 隻彩虹猴子角色層（支援隨機走動、滑鼠/觸控拖移與搶香蕉） */}
          {unlockedMonkeys.map((monkey) => {
            const pos = monkeyPositions[monkey.id] || {
              x: INITIAL_POSITIONS[monkey.id]?.x || 45,
              y: INITIAL_POSITIONS[monkey.id]?.y || 15,
              facing: 1,
              isWalking: false,
              nextMoveAt: Date.now() + 2000,
            };
            const stage = getMonkeyOutfitStage(monkey, balance);
            const isSpeaking = speechBubble?.id === monkey.id;
            const isDragged = draggingId === monkey.id;
            const isFlying = Boolean(flyingIds[monkey.id]);
            const isFull = (fullUntilMap[monkey.id] || 0) > nowTick;
            const isChasing = Boolean(activeBanana?.inPlay) && !isFull && !isDragged && !isFlying;
            const activeEmote = monkeyEmotes[monkey.id];
            const hasEmote = Boolean(activeEmote && activeEmote.until > nowTick);

            const currentMood: MonkeyMood = panicMode
              ? 'panic'
              : isDragged
                ? 'surprised'
                : isChasing
                  ? 'greedy'
                  : hasEmote
                    ? activeEmote.mood
                    : isFull
                      ? 'sleepy'
                      : 'happy';

            const currentAction: MonkeyAction =
              panicMode || isDragged || isChasing || pos.isWalking
                ? 'none'
                : hasEmote
                  ? activeEmote.action
                  : isFlying
                    ? 'fall'
                    : 'none';

            const animClass = isDragged
              ? ''
              : panicMode
                ? 'animate-monkey-panic'
                : pos.isWalking || isChasing
                  ? 'animate-monkey-walk'
                  : hasEmote
                    ? getActionAnimClass(activeEmote.action)
                    : isFlying
                      ? 'animate-monkey-tumble'
                      : 'animate-monkey-bob';

            const zIndex = isDragged || isFlying ? 40 : Math.round(30 - pos.y * 0.4);

            return (
              <div
                key={monkey.id}
                role="button"
                tabIndex={0}
                aria-label={`可拖移甩丟並右鍵或長按換裝的${monkey.fullName}`}
                onPointerDown={(e) => handlePointerDown(e, monkey.id)}
                onPointerMove={(e) => handlePointerMove(e, monkey.id)}
                onPointerUp={(e) => handlePointerUp(e, monkey.id)}
                onPointerCancel={(e) => handlePointerUp(e, monkey.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  clearLongPress();
                  dragSessionRef.current = null;
                  setDraggingId(null);
                  onOpenCostumePicker(monkey.id);
                }}
                onDoubleClick={() => onSelectMonkeyDetail(monkey.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMonkeyDetail(monkey.id);
                  }
                }}
                style={{
                  left: `${pos.x}%`,
                  bottom: `${pos.y}%`,
                  zIndex,
                  WebkitTouchCallout: 'none',
                  transition:
                    isDragged || isFlying
                      ? 'none'
                      : isChasing
                        ? 'left 0.16s linear, bottom 0.16s linear'
                        : `left ${panicMode ? '0.7s' : '1.4s'} ease-in-out, bottom ${panicMode ? '0.7s' : '1.4s'} ease-in-out`,
                }}
                className={`group absolute w-20 sm:w-28 md:w-32 touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl ${
                  isDragged ? 'cursor-grabbing scale-110' : 'cursor-grab'
                }`}
              >
                {isSpeaking && (
                  <div className="absolute -top-14 left-1/2 -translate-x-1/2 w-44 sm:w-52 bg-card-surface text-on-surface border border-outline-variant rounded-xl px-3 py-1.5 shadow-md text-center z-50 pointer-events-none">
                    <span className="text-xs font-semibold block">{speechBubble?.text}</span>
                  </div>
                )}

                {!isSpeaking && isChasing && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-honey-gold text-on-honey-gold border border-secondary text-[11px] font-bold shadow-sm whitespace-nowrap z-40 pointer-events-none">
                    給我香蕉！
                  </div>
                )}

                <div
                  style={{
                    transform: pos.facing === -1 && !isDragged ? 'scaleX(-1)' : 'scaleX(1)',
                  }}
                  className={animClass}
                >
                  <MonkeySvg
                    monkey={monkey}
                    outfitStage={stage}
                    costumeId={monkeyCostumes[monkey.id] || 'business'}
                    panicMode={panicMode}
                    isDragged={isDragged}
                    isRainbow={(rainbowMonkeyUntil[monkey.id] || 0) > nowTick}
                    mood={currentMood}
                    action={currentAction}
                  />
                </div>

                <span className="block mt-0.5 px-2 py-0.5 rounded-lg bg-card-surface/95 border border-outline-variant text-center shadow-sm pointer-events-none">
                  <span className="text-[11px] sm:text-xs font-semibold text-on-surface whitespace-nowrap">
                    {monkey.code}·{monkey.colorName}
                    {(rainbowMonkeyUntil[monkey.id] || 0) > nowTick
                      ? ` · 彩虹${Math.max(1, Math.ceil(((rainbowMonkeyUntil[monkey.id] || 0) - nowTick) / 60000))}分`
                      : isFull
                        ? ' · 吃飽了'
                        : ''}
                  </span>
                </span>
              </div>
            );
          })}

          {/* 脫光逃跑中的個別猴子（不影響其餘留守猴子） */}
          {fleeingMonkeys.map((flee) => {
            const monkey = MONKEYS.find((m) => m.id === flee.monkeyId);
            if (!monkey) return null;
            return (
              <div
                key={flee.id}
                aria-hidden="true"
                style={{
                  left: `${flee.runningOut ? 112 : flee.x}%`,
                  bottom: `${flee.y}%`,
                  opacity: flee.runningOut ? 0 : 1,
                  zIndex: 42,
                  transition: 'left 1.55s ease-in, opacity 1.55s ease-in',
                }}
                className="absolute w-20 sm:w-28 md:w-32 pointer-events-none select-none"
              >
                <div className="absolute -top-14 left-1/2 -translate-x-1/2 w-44 sm:w-52 bg-error-container text-on-error-container border border-error rounded-xl px-3 py-1.5 shadow-md text-center z-50">
                  <span className="text-xs font-bold block">脫光光了，我先逃跑啦──！</span>
                </div>
                <div className="animate-monkey-panic">
                  <MonkeySvg
                    monkey={monkey}
                    outfitStage={0}
                    costumeId={monkeyCostumes[monkey.id] || 'business'}
                    panicMode={true}
                    mood="crying"
                    action="none"
                  />
                </div>
                <span className="block mt-0.5 px-2 py-0.5 rounded-lg bg-error-container/95 border border-error text-center shadow-sm">
                  <span className="text-[11px] sm:text-xs font-bold text-on-error-container whitespace-nowrap">
                    {monkey.code}·撤離中…
                  </span>
                </span>
              </div>
            );
          })}
        </div>
          );
        })()}

        <p className="text-xs text-on-surface-variant flex items-center justify-between flex-wrap gap-2">
          <span>操作提示：滑鼠右鍵或觸控長按猴子可換穿全套服裝；用力抓丟猴子會撞牆反彈並做出可愛反應；拖移香蕉可吸引餓肚子猴子追搶。</span>
          <button
            type="button"
            onClick={() => onNavigate('wardrobe')}
            className="font-semibold text-primary hover:underline cursor-pointer"
          >
            前往七猴圖鑑 &rarr;
          </button>
        </p>
      </section>

      {/* D & E. 新增記帳區 & 最近交易紀錄 */}
      <section aria-label="新增記帳與近期交易" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* D. 新增記帳區（直覺內嵌表單） */}
        <article className="lg:col-span-5 bg-card-surface rounded-2xl border border-outline-variant p-5 md:p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">edit_note</span>
                <h2 className="font-title text-lg font-bold text-on-surface">新增記帳</h2>
              </div>
              <span className="text-xs font-semibold text-on-surface-variant">即時影響猴子辦公室</span>
            </header>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant">
              <button
                type="button"
                onClick={() => handleQuickTypeSwitch('income')}
                className={`py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  quickType === 'income'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                收入
              </button>
              <button
                type="button"
                onClick={() => handleQuickTypeSwitch('expense')}
                className={`py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  quickType === 'expense'
                    ? 'bg-error text-on-error shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                支出
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="dash-amount" className="text-xs font-semibold text-on-surface-variant">
                    金額（NT$）
                  </label>
                  <input
                    id="dash-amount"
                    type="number"
                    min={1}
                    required
                    value={quickAmount}
                    onChange={(e) => setQuickAmount(e.target.value)}
                    placeholder="1500"
                    className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 font-display text-lg font-bold text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="dash-date" className="text-xs font-semibold text-on-surface-variant">
                    日期
                  </label>
                  <input
                    id="dash-date"
                    type="date"
                    required
                    value={quickDate}
                    onChange={(e) => setQuickDate(e.target.value)}
                    className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">分類選擇</span>
                <div className="flex flex-wrap gap-1.5">
                  {quickCategories.map((cat) => (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => setQuickCategory(cat.label)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        quickCategory === cat.label
                          ? quickType === 'income'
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

              <div className="flex flex-col gap-1">
                <label htmlFor="dash-note" className="text-xs font-semibold text-on-surface-variant">
                  備註
                </label>
                <input
                  id="dash-note"
                  type="text"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="例如：手搖飲、薪資入帳..."
                  className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl font-semibold text-sm border-b-4 hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer mt-1 ${
                  quickType === 'income'
                    ? 'bg-primary text-on-primary border-on-primary-container'
                    : 'bg-error text-on-error border-on-error-container'
                }`}
              >
                記帳！
              </button>
            </form>
          </div>
        </article>

        {/* E. 最近交易紀錄 */}
        <article className="lg:col-span-7 bg-card-surface rounded-2xl border border-outline-variant p-5 md:p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-lg font-bold text-on-surface">最近交易紀錄</h2>
              <p className="text-xs text-on-surface-variant">顯示最新收支動態，可隨時刪除調整</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-semibold text-primary hover:underline whitespace-nowrap cursor-pointer"
            >
              查看完整紀錄
            </button>
          </header>

          {transactions.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-3xl opacity-50" aria-hidden="true">receipt_long</span>
              <p className="text-sm">尚無交易紀錄，快從左側新增第一筆吧！</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {transactions.slice(0, 5).map((tx) => {
                const isInc = tx.type === 'income';
                return (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant hover:border-outline transition-colors"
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
                          {tx.note && tx.note !== tx.title ? ` · ${tx.note}` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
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
                        className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/60 inline-flex items-center justify-center transition-colors cursor-pointer"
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

      {/* 短期目標・每日任務解鎖十大世界場景 */}
      <section
        id="scene-goals"
        aria-label="每日任務與世界場景解鎖"
        className="bg-card-surface rounded-2xl border border-outline-variant p-5 md:p-6 shadow-sm flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="material-symbols-outlined text-xl text-secondary" aria-hidden="true">explore</span>
              <h2 className="font-headline text-xl font-bold text-on-surface">
                每日任務解鎖・十大世界場景
              </h2>
              <span className="px-2.5 py-0.5 rounded-md bg-honey-gold/40 text-on-honey-gold text-xs font-semibold tabular-nums">
                已收集 {UNLOCKABLE_SCENES.filter((s) => unlockedSceneIds.includes(s.id)).length} / 10
              </span>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              達成對應的每日任務並領取獎勵，即可永久解鎖手繪世界場景，帶理財猴出國渡假或展開星際冒險！
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant">
            {(
              [
                { key: 'all', label: '全部 (10)' },
                {
                  key: 'unlocked',
                  label: `已解鎖 (${UNLOCKABLE_SCENES.filter((s) => unlockedSceneIds.includes(s.id)).length})`,
                },
                {
                  key: 'locked',
                  label: `未解鎖 (${UNLOCKABLE_SCENES.filter((s) => !unlockedSceneIds.includes(s.id)).length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSceneFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  sceneFilter === tab.key
                    ? 'bg-card-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {(() => {
            const taskMetrics: TaskProgressMetrics = {
              balance,
              totalIncome,
              totalExpense,
              transactions,
              bananasFedCount,
              monkeyInteractedCount,
              visitedWardrobe,
              visitedReports,
              unlockedSceneCount: unlockedSceneIds.length,
            };

            return UNLOCKABLE_SCENES.filter((scene) => {
              const isUnlocked = unlockedSceneIds.includes(scene.id);
              if (sceneFilter === 'unlocked') return isUnlocked;
              if (sceneFilter === 'locked') return !isUnlocked;
              return true;
            }).map((scene) => {
              const isUnlocked = unlockedSceneIds.includes(scene.id);
              const isActive = activeSceneId === scene.id;
              const progress = getSceneGoalProgress(scene.id, taskMetrics);
              const linkedTask = scene.linkedDailyId
                ? ACHIEVEMENTS.find((a) => a.id === scene.linkedDailyId)
                : undefined;
              const canClaimTask = Boolean(
                linkedTask && progress.met && !claimedIds.includes(linkedTask.id),
              );

              return (
                <article
                  key={scene.id}
                  className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-shadow ${
                    isActive
                      ? 'border-2 border-primary bg-primary-container/15 shadow-md'
                      : isUnlocked
                        ? 'border-sage-primary bg-surface-container-low shadow-sm'
                        : 'border-outline-variant bg-surface-container-low'
                  }`}
                >
                  <div>
                    {/* 場景手繪插畫預覽 */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-outline-variant bg-surface-container">
                      <img
                        src={scene.imageSrc}
                        alt={scene.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className={`w-full h-full object-cover transition-all ${
                          isUnlocked ? '' : 'grayscale opacity-65'
                        }`}
                      />
                      <span
                        className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold shadow-sm ${scene.accentBg} ${scene.accentText}`}
                      >
                        {scene.subtitle}
                      </span>
                      {!isUnlocked ? (
                        <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-lg bg-card-surface/90 text-on-surface-variant flex items-center justify-center shadow-sm">
                          <span className="material-symbols-outlined text-base" aria-hidden="true">lock</span>
                        </span>
                      ) : (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-primary text-on-primary text-[11px] font-semibold shadow-sm">
                          {isActive ? '使用中' : '已解鎖'}
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">
                          {scene.icon}
                        </span>
                        <h3 className="font-title text-base font-bold text-on-surface">{scene.name}</h3>
                      </div>

                      <div className="bg-card-surface rounded-xl border border-outline-variant px-3 py-2 flex flex-col gap-1">
                        <span className="text-xs font-bold text-secondary">
                          {scene.goalTitle}
                        </span>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                          {scene.goalDescription}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 flex flex-col gap-2.5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                        <span className="text-on-surface-variant">{progress.progressText}</span>
                        <span className={isUnlocked ? 'text-primary' : 'text-secondary'}>
                          {isUnlocked ? '100%' : `${progress.pct}%`}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isUnlocked ? 'bg-sage-primary' : 'bg-honey-gold'
                          }`}
                          style={{ width: `${isUnlocked ? 100 : progress.pct}%` }}
                        />
                      </div>
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScene(scene.id);
                          officeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        disabled={isActive}
                        className={`w-full py-2 rounded-xl text-xs font-semibold transition-transform ${
                          isActive
                            ? 'bg-primary-container text-on-primary-container cursor-default'
                            : 'bg-primary text-on-primary border-b-4 border-on-primary-container hover:opacity-95 active:translate-y-0.5 cursor-pointer'
                        }`}
                      >
                        {isActive ? '目前正在此場景中' : `切換至「${scene.name}」`}
                      </button>
                    ) : canClaimTask && linkedTask ? (
                      <button
                        type="button"
                        onClick={() =>
                          onClaimReward(linkedTask.id, linkedTask.rewardBananas, linkedTask.title)
                        }
                        className="w-full py-2 px-3 rounded-xl bg-honey-gold text-on-honey-gold border-b-4 border-secondary text-xs font-bold hover:opacity-95 active:translate-y-0.5 transition-transform cursor-pointer"
                      >
                        領取每日任務解鎖（+{linkedTask.rewardBananas} 🍌）
                      </button>
                    ) : linkedTask?.id === 'daily-wardrobe' && !visitedWardrobe ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('wardrobe')}
                        className="w-full py-2 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-semibold hover:opacity-90 cursor-pointer"
                      >
                        前往「猴子圖鑑」完成任務
                      </button>
                    ) : linkedTask?.id === 'daily-reports' && !visitedReports ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('reports')}
                        className="w-full py-2 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-semibold hover:opacity-90 cursor-pointer"
                      >
                        前往「收支報表」完成任務
                      </button>
                    ) : (
                      <div className="w-full py-2 rounded-xl bg-surface-container text-on-surface-variant text-xs font-semibold text-center">
                        達成每日任務後可領取解鎖
                      </div>
                    )}
                  </div>
                </article>
              );
            });
          })()}
        </div>
      </section>

      {/* 四、開發者測試工具（可折疊，不干擾主要操作） */}
      <section className="bg-surface-container-low rounded-2xl border border-outline-variant overflow-hidden">
        <button
          type="button"
          onClick={() => setDevOpen((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-surface-container transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
            <span className="material-symbols-outlined text-base" aria-hidden="true">tune</span>
            <span>開發者測試工具（快速設定餘額、每日任務與場景解鎖測試、狀態預覽與重置）</span>
          </div>
          <span className="material-symbols-outlined text-base text-on-surface-variant" aria-hidden="true">
            {devOpen ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {devOpen && (
          <div className="px-5 pb-5 pt-3 border-t border-outline-variant flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-on-surface-variant">快速設定餘額按鈕：</span>
              <div className="flex flex-wrap items-center gap-2">
                {DEV_PRESETS.map((p) => {
                  const isActive = activePresetAmount === p.amount;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onSetDevBalance(p.amount)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors tabular-nums cursor-pointer ${
                        isActive
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-card-surface text-on-surface border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1 border-t border-outline-variant/60">
              <span className="text-xs font-semibold text-on-surface-variant">
                每日任務與場景解鎖測試（目前 {UNLOCKABLE_SCENES.filter((s) => unlockedSceneIds.includes(s.id)).length} / 10 個已解鎖）：
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onDevCompleteNextDailyTask}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-honey-gold text-on-honey-gold border border-secondary text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">task_alt</span>
                  <span>完成下 1 項每日任務（解鎖並切換新場景）</span>
                </button>

                <button
                  type="button"
                  onClick={onDevUnlockAllScenes}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">public</span>
                  <span>一鍵解鎖全部 10 個場景</span>
                </button>

                <button
                  type="button"
                  onClick={onDevResetScenes}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">replay</span>
                  <span>重置場景與每日任務</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1 border-t border-outline-variant/60">
              <span className="text-xs font-semibold text-on-surface-variant">
                全套服裝任務與造型測試（目前 {UNLOCKABLE_COSTUMES.filter((c) => unlockedCostumeIds.includes(c.id)).length} / 10 套已解鎖）：
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onDevCompleteNextOutfitTask}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-honey-gold text-on-honey-gold border border-secondary text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">checkroom</span>
                  <span>完成下 1 項服裝任務（解鎖並試穿）</span>
                </button>

                <button
                  type="button"
                  onClick={onDevUnlockAllCostumes}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">style</span>
                  <span>一鍵解鎖全部 10 套服裝</span>
                </button>

                <button
                  type="button"
                  onClick={onDevResetCostumes}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">replay</span>
                  <span>重置服裝造型</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1 border-t border-outline-variant/60">
              <span className="text-xs font-semibold text-on-surface-variant">
                道具商店與彩虹猴測試（目前金幣：{coins} 枚）：
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onDevGrantPropsAndCoins}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-honey-gold text-on-honey-gold border border-secondary text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">redeem</span>
                  <span>贈送 +200 金幣與全部 6 種道具各 1 個</span>
                </button>
                <button
                  type="button"
                  onClick={onDevClearRainbow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">replay</span>
                  <span>清除彩虹猴變身狀態</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-outline-variant/60">
              <button
                type="button"
                onClick={onTogglePanicPreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">visibility</span>
                <span>{panicMode ? '預覽猴子狀態：崩潰中' : '預覽猴子狀態：正常 / 崩潰切換'}</span>
              </button>

              <button
                type="button"
                onClick={onTestOutfitUnlock}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">checkroom</span>
                <span>測試裝備解鎖（進階下一階）</span>
              </button>

              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold hover:opacity-90 cursor-pointer ml-auto"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">restart_alt</span>
                <span>重置所有資料</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
