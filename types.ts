export enum AppMode {
  BETTING = 'BETTING',
  LOTECA = 'LOTECA',
  CHAOTIC = 'CHAOTIC',
}

export interface BettingScenario {
  match: string;
  prediction: string;
  confidence: number;
  reasoning: string;
  type: 'Double' | 'Triple' | 'Single';
}

export interface LotecaGame {
  gameNumber: number;
  homeTeam: string;
  awayTeam: string;
  prediction: '1' | 'X' | '2' | '1X' | '12' | 'X2' | 'Triple';
  confidence: number;
}

export interface AnalysisResult {
  rawText?: string;
  bettingScenarios?: BettingScenario[];
  lotecaGames?: LotecaGame[];
}