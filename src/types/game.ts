/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HeroClass = 'knight' | 'mage' | 'light_monk';
export type GameMode = 'normal' | 'challenge';

export type GameScreen = 
  | 'TITLE_MENU'
  | 'PROFILE_SELECT'
  | 'HUB_MAP'
  | 'HUB_SHOP'
  | 'HUB_CHARACTER'
  | 'CARD_SELECT'
  | 'QUESTION'
  | 'RESULT_FEEDBACK'
  | 'PARALLEL_WORLD'
  | 'CHAPTER_STORY'
  | 'BOSS_VICTORY'
  | 'GAME_OVER';

export interface CharacterProfile {
  characterId: string;
  name: string;
  classGroup: string; // e.g. "Grade 6A1"
  heroClass: HeroClass;
  createdAt: number;
}

export interface CharacterStats {
  level: number;
  exp: number;
  gold: number;
  hp: number;
  maxHp: number;
}

export interface SystemTitle {
  level: number;
  minExp: number;
  title: string;
}

export interface ItemDefinition {
  id: string;
  name: string;
  category: 'active' | 'passive';
  price: number;
  description: string;
  icon: string;
  maxPurchases?: number; // 1 for passive items
  effectDescription: string;
}

export interface QuestionOption {
  optionId: 'A' | 'B' | 'C' | 'D';
  latex: string;
  text?: string;
}

export interface QuestionVariant {
  variantId: string;
  questionLatex: string;
  storyContext?: string;
  options: QuestionOption[];
  correctOptionId: 'A' | 'B' | 'C' | 'D';
  explanationHint?: string;
  // Optional metadata for vocabulary-based stages (Chapter 1 from Grade 6 HTML bank)
  isVocabQuestion?: boolean;
  vocabWord?: string;
  vocabPos?: string;
  vocabDefinition?: string;
  vocabLetterCount?: number;
}

export interface QuestionDefinition {
  questionId: string;
  chapterId: number;
  stageId: number;
  topic: string;
  difficulty: 1 | 2 | 3;
  isBoss?: boolean;
  variants: QuestionVariant[];
}

export interface StageDefinition {
  stageId: number;
  chapterId: number;
  title: string;
  subtitle: string;
  description: string;
  isBoss: boolean;
  bossName?: string;
  bossTitle?: string;
  bossImage?: string;
  questionId: string;
  category?: string;
}

export interface ChapterDefinition {
  chapterId: number;
  name: string;
  shortName: string;
  description: string;
  bgImage: string;
  stagesCount: number;
  storyIntro: string[];
  storyCompletion: string[];
}

export interface FailedQuestionRecord {
  questionId: string;
  variantId: string;
  sourceChapterId: number;
  sourceStageId: number;
  status: 'pending' | 'resolved';
  firstFailedAt: number;
}

export interface StageRecordEntry {
  exp: number;
  gold: number;
  mode: GameMode;
  completedAt: number;
  bestTimeMs?: number;
  lastTimeMs?: number;
}

export type BattleLogOutcome =
  | 'correct'
  | 'wrong'
  | 'timeout'
  | 'shield_saved'
  | 'skipped'
  | 'parallel_correct'
  | 'parallel_wrong';

export interface BattleLogEntry {
  id: string;
  timestamp: number;
  stageKey: string;
  stageTitle: string;
  questionLatex: string;
  isVocabQuestion?: boolean;
  vocabDefinition?: string;
  selectedOptionId: 'A' | 'B' | 'C' | 'D' | null;
  selectedOptionLatex: string;
  correctOptionId: 'A' | 'B' | 'C' | 'D';
  correctOptionLatex: string;
  outcome: BattleLogOutcome;
  cardType: 'light' | 'dark';
  gameMode: GameMode;
  isBoss: boolean;
  isParallelWorld: boolean;
  critMultiplier: number;
  critTierLabel: string;
  modeMultiplier: number;
  streakAfter: number;
  strikeCalculation: string;
  rewardCalculation: string;
  expDelta: number;
  goldDelta: number;
  hpDelta: number;
  elapsedMs?: number;
  explanationHint?: string;
}

export interface CharacterRecords {
  totalAnswered: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
  sessionStartedAt: number;
  stageHistory: Record<string, StageRecordEntry>;
  speedrunClears?: number;
  fastClears?: number;
  fastestClearMs?: number | null;
  totalSpeedrunBonusGold?: number;
  battleLog?: BattleLogEntry[];
}

export interface UnlockedAchievementRecord {
  achievementId: string;
  unlockedAt: number;
}

export interface DailyQuestProgress {
  questId: string;
  progress: number;
  target: number;
  claimed: boolean;
}

export interface DailyQuestState {
  dateKey: string; // Local calendar key YYYY-MM-DD
  quests: Record<string, DailyQuestProgress>;
  bonusChestClaimed: boolean;
  chaptersClearedToday: number[];
  dailyChallengeSolved: boolean;
  correctToday: number;
  streakToday: number;
  challengeModeClearedToday: number;
  loginStreak?: number;
  bestLoginStreak?: number;
  lastActiveDateKey?: string;
}

export interface CharacterTalents {
  ranks: Record<string, number>;
  respecCount?: number;
}

export interface CharacterData {
  profile: CharacterProfile;
  stats: CharacterStats;
  gameMode?: GameMode;
  speedrunMode?: boolean;
  records?: CharacterRecords;
  dailyQuests?: DailyQuestState;
  achievements?: Record<string, UnlockedAchievementRecord>;
  talents?: CharacterTalents;
  titles: {
    systemTitleId: string;
    customTitle: string | null;
    customTitlesList?: string[];
  };
  inventory: {
    activeItems: Record<string, number>;
    passiveItems: Record<string, boolean>;
    activeEffects: Record<string, boolean>;
  };
  journey: {
    chapterId: number;
    stageId: number;
    completedStages: string[]; // Format: `${chapterId}-${stageId}`
    unlockedStages: string[];  // Format: `${chapterId}-${stageId}`
    failedQuestions: FailedQuestionRecord[];
  };
  questionVariantsAssigned: Record<string, string>; // questionId -> variantId
  questionVariantsCustom?: Record<string, QuestionVariant>; // Cached dynamic variants
  session: {
    currentChapterId: number;
    currentStageId: number;
    selectedCardType: 'light' | 'dark' | null;
    attemptId: string | null;
    deadlineTimestamp: number | null;
    isSecondChance: boolean;
    isShieldProtected: boolean;
    isParallelWorld: boolean;
    parallelIndex: number;
  };
}

export interface GameSaveSchema {
  schemaVersion: number;
  activeCharacterId: string | null;
  characters: Record<string, CharacterData>;
  backupCharacter?: CharacterData | null;
}
