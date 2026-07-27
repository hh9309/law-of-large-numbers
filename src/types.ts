export type DistributionType =
  | 'bernoulli'
  | 'dice'
  | 'normal'
  | 'uniform'
  | 'poisson'
  | 'student_t'
  | 'gamma'
  | 'beta'
  | 'cauchy';

export interface DistributionInfo {
  id: DistributionType;
  name: string;
  theoreticalMean: number | null;
  theoreticalVariance: number | null;
  description: string;
  hasMean: boolean;
}

export interface PathData {
  id: number;
  color: string;
  label: string;
  runningMeans: number[]; // Sample means at recorded checkpoints
  checkpoints: number[];  // Sample counts corresponding to runningMeans
  finalMean: number;
}

export interface SimulationConfig {
  distribution: DistributionType;
  totalN: number;
  pathsCount: number; // 1 to 10 parallel paths
  speed: number;      // Animation speed or steps per frame
  isLogScale: boolean;
  targetMean: number;
}

export interface GamblerTrial {
  trialIndex: number;
  betAmount: number;
  outcome: 'win' | 'loss';
  playerBalance: number;
  houseBalance: number;
  houseWinRate: number; // Running house win rate
}

export interface DilutionDataPoint {
  n: number;
  headsCount: number;
  headsRatio: number;
  deviationFromHalf: number;
}

export interface ChebyshevEstimateParams {
  epsilon: number;     // Allowable error, e.g. 0.01
  confidence: number;  // Confidence level 1-alpha, e.g. 0.95
  variance: number;    // Variance sigma^2, e.g. 0.25 for coin toss
}

export interface EstimationResult {
  chebyshevN: number;
  cltN: number;
  ratio: number;
  description: string;
}

export interface PythonExecutionResult {
  output: string;
  chartData?: { n: number; mean: number }[];
  executionTimeMs: number;
  error?: string;
}

export interface ReportData {
  generatedAt: string;
  selectedModule: string;
  totalTrialsTested: number;
  chebyshevBoundsSummary: string;
  cauchyBreakdownSummary: string;
  aiInsightSummary: string;
}
