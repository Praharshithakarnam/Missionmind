export interface MetricSpec {
  key: string;
  name: string;
  unit: string;
  nominal: number;
  warning: number;
  critical: number;
  catastrophic: number;
  initial: number;
}

export interface ScenarioOption {
  id: 'A' | 'B' | 'C';
  name: string;
  tagline: string;
  summary: string;
  actionTimeMin: number;
  assumptions: string[];
  confidence: string;
  confidenceLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'MODEL-DEPENDENT';
  riskLevel: string;
  crewSafetyScore: number;
  primaryOutcome: string;
  timeToStabilizationMin: number;
  timeToCriticalThreshold: string;
  resourceImpact: string;
}

export interface Scenario {
  id: string;
  name: string;
  shortName: string;
  category: string;
  severity: 'WARNING' | 'CRITICAL' | 'EMERGENCY';
  system: string;
  location: string;
  description: string;
  primaryMetric: MetricSpec;
  secondaryMetric: MetricSpec;
  telemetry: {
    hullIntegrity?: number;
    co2Level?: number;
    temperature?: number;
    crewPPO2?: number;
    leakRate?: number;
    busVoltage?: number;
    timeToHypoxiaWithoutAction?: number;
    timeToBlackout?: number;
    timeToAvionicsShutdown?: number;
    timeToCO2Toxicity?: number;
    [key: string]: any;
  };
  options: ScenarioOption[];
}

export interface TrajectoryPoint {
  time: number;
  timeLabel: string;
  primary: number;
  secondary: number;
  upperLimit: number;
  lowerLimit: number;
  safetyIndex: number;
  statusLabel: string;
}

export interface SimulationResult {
  scenarioId: string;
  optionId: 'A' | 'B' | 'C';
  optionName: string;
  timeHorizonMin: number;
  primaryMetric: MetricSpec;
  secondaryMetric: MetricSpec;
  summary: string;
  assumptions: string[];
  confidence: string;
  confidenceLevel: string;
  riskLevel: string;
  crewSafetyScore: number;
  resourceImpact: string;
  primaryOutcome: string;
  timeToStabilizationMin: number;
  keyMetrics: {
    initial: number;
    minimumProjected: number;
    projectedAtHorizon: number;
    timeToWarningMin: number | null;
    timeToCriticalMin: number | null;
    stabilizationTimeMin: number;
  };
  trajectory: TrajectoryPoint[];
}

export interface AIExplanation {
  query: string;
  scenarioId: string;
  optionId: string;
  optionName: string;
  projectionStatus: string;
  confidence: string;
  confidenceLevel: string;
  riskRating: string;
  safetyScore: number;
  directAnswer: string;
  comparisonNote: string;
  criticalWindowWarning: string;
  assumptions: string[];
  resourceCost: string;
  timeToThreshold: string;
  flightRuleCitation: string;
  provider?: string;
  inferenceMode?: 'ON_DEVICE_NANO' | 'CLOUD_FALLBACK';
  inferenceSource: 'Gemini Nano — On Device' | 'Gemini — Cloud' | 'Local rules fallback (Gemini Nano unavailable)' | string;
  executionDevice?: string;
  latencyMs?: number;
  tokensPerSec?: number;
  appCheckVerified?: boolean;
  routingReason?: string;
  networkBlocked?: boolean;
  // Structured Output per #BuildHybridAI Requirement 7
  structuredOutput?: {
    recommended_action: string;
    why: string;
    confidence: string;
    critical_assumption: string;
    next_question: string;
    ranking_change_explanation?: string;
  };
  mostVulnerableAssumption?: string;
  vulnerabilityReasoning?: string;
}

export interface RoutingDecision {
  selectedEngine: 'ON_DEVICE_NANO' | 'CLOUD_GEMINI';
  source: 'Gemini Nano — On Device' | 'Gemini — Cloud' | 'Local rules fallback (Gemini Nano unavailable)' | string;
  reason: string;
  networkAvailable: boolean;
  localModelAvailable: boolean;
  timestamp: string;
}

export interface RouterHistoryEntry {
  timestamp: string;
  source: 'Gemini Nano — On Device' | 'Gemini — Cloud' | 'Local rules fallback (Gemini Nano unavailable)' | string;
  reason: string;
  latencyMs: number;
  tokensPerSec: number;
}

export interface PredictionVsRealityPoint {
  timeLabel: string;
  timeMin: number;
  predicted: number;
  actual: number;
  variance: number;
  diverged: boolean;
}

export interface WhatIfParameters {
  repairTimeMin: number; // e.g. 35 -> 50
  leakRateMultiplier: number; // e.g. 1.0 -> 1.5
  isolationDelayMin: number; // e.g. 4 -> 8
}

export interface FirebaseHybridAIStatus {
  provider: string;
  mode: 'AUTO' | 'ON_DEVICE_NANO' | 'CLOUD_FALLBACK';
  activeEngine: 'Gemini Nano (Chrome built-in)' | 'Gemini 2.5 Flash Lite (Cloud)' | string;
  isNanoAvailable: boolean;
  nanoUnavailableReason?: string;
  networkStatus: 'ONLINE_HIGH_BANDWIDTH' | 'DEEP_SPACE_BLACKOUT' | 'COMM_DELAY';
  latencyMs: number;
  tokensPerSec: number;
  appCheckVerified: boolean;
  remoteConfigActive: boolean;
  firestoreSynced: boolean;
  statusText: string;
}

export interface AstronautProfile {
  uid: string;
  callsign: string;
  name: string;
  role: string;
  clearanceLevel: number;
  isAuthorizedCommander: boolean;
}

export interface RemoteConfigOverrides {
  minCriticalPressureKpa: number;
  warningPressureKpa: number;
  nominalPressureKpa: number;
  hybridCloudFallbackEnabled: boolean;
  hybridLatencyThresholdMs: number;
  lastUpdatedFromMissionControl: string;
}

export interface CommittedDecision {
  scenarioId: string;
  optionId: 'A' | 'B' | 'C';
  astronautCallsign: string;
  committedAt: string;
  status: string;
}

export interface MissionState {
  activeScenarioId: string;
  committedDecision: CommittedDecision | null;
  committedTimestamp: string | null;
  monitoringActive: boolean;
  telemetryDriftAlert: {
    detectedAt: string;
    alertMessage: string;
    driftValue: number;
    actionRequired: string;
  } | null;
  manualAdjustments: {
    leakRateMultiplier: number;
    timeElapsedMinutes: number;
  };
}
