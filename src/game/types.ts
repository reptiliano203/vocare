export type GamePhase = 'menu' | 'playing' | 'paused' | 'quiz' | 'victory' | 'gameover';

export type PowerupKind = 'shield' | 'magnet' | 'boots';

export type ObstacleKind =
  | 'pew_low'
  | 'pew_arch'
  | 'pew_tall'
  | 'books_low'
  | 'lectern_tall'
  | 'book_cart';

export type EnvironmentTheme =
  | 'desert_road'
  | 'baptistry_nave'
  | 'cloister_courtyard'
  | 'scriptorium_gallery'
  | 'candle_sanctuary'
  | 'marian_basilica'
  | 'athenian_portico'
  | 'cathedral_catwalk'
  | 'roman_via'
  | 'mission_plaza';

export type MenuSection = 'niveles' | 'temario' | 'skins' | 'como_jugar';

export interface CatequesisQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
  source: string;
}

export interface LevelVisualProfile {
  skyTopHex: number;
  skyHorizonHex: number;
  keyColorHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimColorHex: number;
  rimIntensity: number;
  ambientParticleHex: number;
  ambientParticleVy: number;
  ambientParticleSize: number;
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  targetDistance: number;
  baseSpeed: number;
  maxSpeed: number;
  quizIntervalMeters: number;
  envTheme: EnvironmentTheme;
  skyHex: number;
  fogDensity: number;
  accentHex: string;
  victorySummary: string;
  keyPoints: [string, string, string];
  visuals: LevelVisualProfile;
  questions: CatequesisQuestion[];
}

export interface ActivePowerups {
  shield: number;
  magnet: number;
  boots: number;
  turbo: number;
}

export interface QuizState {
  question: CatequesisQuestion;
  timeLeft: number;
  maxTime: number;
  selectedIndex: number | null;
  outcome: 'pending' | 'correct' | 'wrong' | 'timeout';
}

export interface HudSnapshot {
  phase: GamePhase;
  levelId: number;
  levelTitle: string;
  targetDistance: number;
  score: number;
  bestScore: number;
  distanceMeters: number;
  medals: number;
  totalMedals: number;
  completedLevels: number[];
  seminaristaSkinId: string;
  desidiaSkinId: string;
  objectSkinId: string;
  speedKmh: number;
  multiplier: number;
  maxMultiplier: number;
  multiplierProgress: number;
  chaseDanger: number;
  caughtReason: string;
  activePowerups: ActivePowerups;
  quiz: QuizState | null;
  quizCorrectCount: number;
  quizTotalCount: number;
  ordinationAct: number;
  webglError: string | null;
}

export const LANE_WIDTH = 2.5;
export const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH] as const;
export const CORRIDOR_SEGMENT_LENGTH = 12;
export const CORRIDOR_SEGMENT_COUNT = 11;
