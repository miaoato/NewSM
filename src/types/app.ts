export type PageView = 'dashboard' | 'wardrobe' | 'transactions' | 'achievements' | 'shop' | 'reports';

export type TransactionType = 'income' | 'expense';

export type OutfitPieceId = 'pants' | 'shirt' | 'blazer' | 'tie' | 'briefcase';

export interface OutfitThreshold {
  stage: number; // 0: 原始猴子, 1..5: 對應各套服裝的五段進階裝備
  pieceId?: OutfitPieceId;
  label: string;
  threshold: number;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  timePart?: string;
  expenseAccount?: string;
  incomeAccount?: string;
  currency?: string;
  invoiceNumber?: string;
  tags?: string;
  timeLabel: string;
  note?: string;
  icon: string;
}

export interface MonkeyDefinition {
  id: number;
  code: string; // e.g. '01'
  colorName: string; // e.g. '紫猴'
  role: string;
  name: string;
  fullName: string;
  unlockThreshold: number;
  fullOutfitThreshold: number;
  outfitStages: OutfitThreshold[];
  quote: string;
  officeSpeech: string;
  shortDesc: string;
  furColor: string;
  strokeColor: string;
  accentColor: string;
}

export type CostumeId =
  | 'business'
  | 'hawaii'
  | 'astronaut'
  | 'chef'
  | 'detective'
  | 'ninja'
  | 'kimono'
  | 'wizard'
  | 'explorer'
  | 'pirate'
  | 'royal';

export interface CostumeDefinition {
  id: CostumeId;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  linkedTaskId?: string;
  accentBg: string;
  accentText: string;
}

export type PropId =
  | 'mystery-box'
  | 'helium-balloon'
  | 'trampoline'
  | 'disco-ball'
  | 'matcha-tub'
  | 'coin-magnet'
  | 'banana-pinata'
  | 'bubble-machine'
  | 'campfire'
  | 'hamster-wheel';

export interface PropDefinition {
  id: PropId;
  name: string;
  subtitle: string;
  description: string;
  effectText: string;
  priceCoins: number;
  icon: string;
  placement: 'floor' | 'ceiling';
  consumable: boolean;
  accentBg: string;
  accentText: string;
}

export interface AchievementDefinition {
  id: string;
  kind: 'daily' | 'career' | 'outfit' | 'activity';
  title: string;
  description: string;
  rewardBananas: number;
  rewardCoins?: number;
  rewardPropId?: PropId;
  icon: string;
  unlockSceneId?: SceneId;
  unlockCostumeId?: CostumeId;
}

export type SceneId =
  | 'office'
  | 'times-square'
  | 'paris-cafe'
  | 'hawaii'
  | 'kyoto-sakura'
  | 'swiss-alps'
  | 'aurora-camp'
  | 'coral-aquarium'
  | 'amusement-park'
  | 'zen-onsen'
  | 'space-station';

export interface SceneDefinition {
  id: SceneId;
  name: string;
  subtitle: string;
  goalTitle: string;
  goalDescription: string;
  imageSrc: string;
  linkedDailyId?: string;
  icon: string;
  accentBg: string;
  accentText: string;
}

export interface ToastItem {
  id: string;
  variant: 'success' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface AppState {
  transactions: Transaction[];
  soundOn: boolean;
  panicMode: boolean;
  bananas: number;
  coins: number;
  propInventory: Record<PropId, number>;
  rainbowMonkeyUntil: Record<number, number>;
  dailyExpenseRewardDate: string;
  dailyExpenseRewardCount: number;
  doubleCoinBonusCharges: number;
  bananasFedCount: number;
  monkeyInteractedCount: number;
  visitedWardrobe: boolean;
  visitedReports: boolean;
  claimedIds: string[];
  selectedMonkeyId: number;
  peakBalance: number;
  activeSceneId: SceneId;
  unlockedSceneIds: SceneId[];
  unlockedCostumeIds: CostumeId[];
  monkeyCostumes: Record<number, CostumeId>;
  overrideBalance: number | null;
  overrideIncome: number | null;
  overrideExpense: number | null;
}
