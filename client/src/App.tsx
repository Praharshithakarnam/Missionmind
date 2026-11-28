import React, { useEffect, useState, useCallback } from 'react';
import {
  fetchScenarios,
  fetchScenarioDetails,
  fetchSimulation,
  fetchComparativeSimulations,
  requestExplanation,
  commitDecision,
  perturbTelemetry,
  fetchFirebaseHybridStatus,
  setAppHybridMode,
  setAppNetworkStatus,
  getCurrentCrew,
  switchCrew,
  fetchRemoteConfigOverrides,
  DEFAULT_SCENARIOS
} from './services/api';
import type { Scenario, SimulationResult, AIExplanation, MissionState, ScenarioOption, FirebaseHybridAIStatus, AstronautProfile, RemoteConfigOverrides } from './types';
import { Navbar } from './components/Navbar';
import { EmergencyBanner } from './components/EmergencyBanner';
import { DegradedModeBanner } from './components/DegradedModeBanner';
import { MissionStateView } from './components/MissionStateView';
import { ActionCards } from './components/ActionCards';
import { ConsequenceSimulator } from './components/ConsequenceSimulator';
import { AIExplanationPanel } from './components/AIExplanationPanel';
import { DecisionExecution } from './components/DecisionExecution';
import { MissionLoopModal } from './components/MissionLoopModal';
import { FirebaseHybridModal } from './components/FirebaseHybridModal';
import { parseWhatIfQuery } from './services/whatIfParser';

export const App: React.FC = () => {
  const [scenarios, setScenarios] = useState<Scenario[]>(DEFAULT_SCENARIOS);
  const [activeScenario, setActiveScenario] = useState<Scenario>(DEFAULT_SCENARIOS[0]);
  const [selectedOptionId, setSelectedOptionId] = useState<'A' | 'B' | 'C'>('A');

  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [comparativeSimulations, setComparativeSimulations] = useState<Record<string, SimulationResult> | null>(null);
  const [explanation, setExplanation] = useState<AIExplanation | null>(null);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState<boolean>(false);

  // Dynamic What-If parameters (#BuildHybridAI Requirement 5 & 11)
  const [repairTimeMin, setRepairTimeMin] = useState<number>(35);
  const [isSimulatingWhatIf, setIsSimulatingWhatIf] = useState<boolean>(false);
  const [activeHypothesis, setActiveHypothesis] = useState<string | null>(null);

  const [leakRateMultiplier, setLeakRateMultiplier] = useState<number>(1.0);
  const [isLoopModalOpen, setIsLoopModalOpen] = useState<boolean>(false);
  const [isFirebaseModalOpen, setIsFirebaseModalOpen] = useState<boolean>(false);

  const [hybridStatus, setHybridStatus] = useState<FirebaseHybridAIStatus | null>(null);
  const [currentCrew, setCurrentCrew] = useState<AstronautProfile>(getCurrentCrew());
  const [remoteConfig, setRemoteConfig] = useState<RemoteConfigOverrides | null>(null);

  const [missionState, setMissionState] = useState<MissionState>({
    activeScenarioId: 'pressure-loss',
    committedDecision: null,
    committedTimestamp: null,
    monitoringActive: false,
    telemetryDriftAlert: null,
    manualAdjustments: { leakRateMultiplier: 1.0, timeElapsedMinutes: 0 }
  });

  // Load scenarios, remote config & Firebase status on mount
  useEffect(() => {
    async function init() {
      const [list, status, config] = await Promise.all([
        fetchScenarios(),
        fetchFirebaseHybridStatus(),
        fetchRemoteConfigOverrides()
      ]);
      if (list && list.length > 0) {
        setScenarios(list);
        const active = list.find(s => s.id === 'pressure-loss') || list[0];
        setActiveScenario(prev => (prev.id === active.id ? prev : active));
      }
      setHybridStatus(status);
      setRemoteConfig(config);
    }
    init();
  }, []);

  // Update simulation & explanation when scenario or option changes
  const updateSimulationAndExplanation = useCallback(async (
    scenarioId: string,
    optionId: 'A' | 'B' | 'C',
    query?: string,
    overrides?: { repairTimeMin?: number; leakRateMultiplier?: number; isolationDelayMin?: number }
  ) => {
    setIsLoadingExplanation(true);
    try {
      const [simResult, compResults, explResult, status] = await Promise.all([
        fetchSimulation(scenarioId, optionId, 180, overrides),
        fetchComparativeSimulations(scenarioId, 180, overrides),
        requestExplanation(scenarioId, optionId, query, overrides),
        fetchFirebaseHybridStatus()
      ]);

      setSimulation(simResult);
      setComparativeSimulations(compResults);
      setExplanation(explResult);
      setHybridStatus(status);
    } catch (err) {
      console.error('Error fetching simulation/explanation:', err);
    } finally {
      setIsLoadingExplanation(false);
    }
  }, []);

  useEffect(() => {
    if (activeScenario) {
      updateSimulationAndExplanation(
        activeScenario.id,
        selectedOptionId,
        undefined,
        { repairTimeMin, leakRateMultiplier }
      );
    }
  }, [activeScenario, selectedOptionId, updateSimulationAndExplanation]);

  // Handle Scenario Switch
  const handleSelectScenario = async (scenarioId: string) => {
    const found = scenarios.find(s => s.id === scenarioId) || scenarios[0];
    const details = await fetchScenarioDetails(scenarioId);
    setActiveScenario(details || found);
    setSelectedOptionId('A');
    setRepairTimeMin(35);
    setLeakRateMultiplier(1.0);
    setMissionState(prev => ({
      ...prev,
      activeScenarioId: scenarioId,
      committedDecision: null,
      monitoringActive: false,
      telemetryDriftAlert: null
    }));
  };

  // Handle Option Select (A, B, C)
  const handleSelectOption = (optionId: 'A' | 'B' | 'C') => {
    setSelectedOptionId(optionId);
    const simEl = document.getElementById('simulation-view');
    if (simEl) {
      simEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  // Handle What-If Repair Time adjustment (#BuildHybridAI Requirement 5)
  const handleChangeRepairTime = (time: number) => {
    setRepairTimeMin(time);
    setIsSimulatingWhatIf(true);
    setTimeout(() => {
      setIsSimulatingWhatIf(false);
    }, 350);
    updateSimulationAndExplanation(
      activeScenario.id,
      selectedOptionId,
      time >= 50
        ? "What if the repair takes 50 minutes? Explain why the option ranking changed."
        : undefined,
      { repairTimeMin: time, leakRateMultiplier }
    );
  };

  const handleAskWhyRankingChanged = (q: string) => {
    updateSimulationAndExplanation(
      activeScenario.id,
      selectedOptionId,
      q,
      { repairTimeMin, leakRateMultiplier }
    );
  };

  // Handle Custom AI Inquiry & Natural-Language What-If (Phase 2 Requirement 11)
  const handleQueryExplanation = (query: string) => {
    const parsed = parseWhatIfQuery(query);
    let nextRepairTime = repairTimeMin;
    let nextLeakMult = leakRateMultiplier;
    let targetOption = selectedOptionId;

    if (parsed.hasWhatIf) {
      setIsSimulatingWhatIf(true);
      setTimeout(() => setIsSimulatingWhatIf(false), 400);

      if (parsed.overrides.repairTimeMin !== undefined) {
        nextRepairTime = parsed.overrides.repairTimeMin;
        setRepairTimeMin(nextRepairTime);
      }
      if (parsed.overrides.leakRateMultiplier !== undefined) {
        nextLeakMult = parsed.overrides.leakRateMultiplier;
        setLeakRateMultiplier(nextLeakMult);
      }
      if (parsed.targetOptionId) {
        targetOption = parsed.targetOptionId;
        setSelectedOptionId(targetOption);
      }
      setActiveHypothesis(parsed.detectedHypothesis);
    }

    updateSimulationAndExplanation(
      activeScenario.id,
      targetOption,
      query,
      {
        repairTimeMin: nextRepairTime,
        leakRateMultiplier: nextLeakMult,
        isolationDelayMin: parsed.overrides.isolationDelayMin
      }
    );
  };

  const handleResetWhatIf = () => {
    setActiveHypothesis(null);
    setRepairTimeMin(35);
    setLeakRateMultiplier(1.0);
    setSelectedOptionId('A');
    updateSimulationAndExplanation(
      activeScenario.id,
      'A',
      undefined,
      { repairTimeMin: 35, leakRateMultiplier: 1.0 }
    );
  };

  // Degraded Mode: Communication Loss Simulation (#BuildHybridAI Killer Feature Requirement 3)
  const handleToggleCommLoss = async () => {
    const next = hybridStatus?.networkStatus === 'DEEP_SPACE_BLACKOUT'
      ? 'ONLINE_HIGH_BANDWIDTH'
      : 'DEEP_SPACE_BLACKOUT';
    setAppNetworkStatus(next);
    const updated = await fetchFirebaseHybridStatus();
    setHybridStatus(updated);
    if (activeScenario) {
      updateSimulationAndExplanation(
        activeScenario.id,
        selectedOptionId,
        next === 'DEEP_SPACE_BLACKOUT'
          ? "Telemetry blackout detected. Execute emergency consequence analysis on-device via Gemini Nano."
          : undefined,
        { repairTimeMin, leakRateMultiplier }
      );
    }
  };

  const handleTriggerOfflineTest = () => {
    updateSimulationAndExplanation(
      activeScenario.id,
      selectedOptionId,
      "Audit fastest containment trajectory under autonomous local execution.",
      { repairTimeMin, leakRateMultiplier }
    );
  };

  // Astronaut commits decision (Saved to Firebase Firestore)
  const handleCommitDecision = async (optionId: 'A' | 'B' | 'C') => {
    const state = await commitDecision(activeScenario.id, optionId);
    setMissionState(state);
  };

  // Condition Perturbation / Telemetry Drift
  const handleTriggerPerturbation = async () => {
    const updatedState = await perturbTelemetry(
      `ALERT: Secondary leak detected along Hatch 2 seal. Outflow rate +35%. Recalculating consequence models.`
    );
    setMissionState(updatedState);
    setLeakRateMultiplier(1.35);
    updateSimulationAndExplanation(
      activeScenario.id,
      selectedOptionId,
      "Why did the consequence curve shift after the secondary leak?",
      { repairTimeMin, leakRateMultiplier: 1.35 }
    );
  };

  // Reset mission state
  const handleResetMission = () => {
    setMissionState(prev => ({
      ...prev,
      committedDecision: null,
      monitoringActive: false,
      telemetryDriftAlert: null
    }));
  };

  // Hybrid Mode Changes
  const handleSelectHybridMode = async (mode: 'AUTO' | 'ON_DEVICE_NANO' | 'CLOUD_FALLBACK') => {
    setAppHybridMode(mode);
    const updated = await fetchFirebaseHybridStatus();
    setHybridStatus(updated);
    if (activeScenario) {
      updateSimulationAndExplanation(activeScenario.id, selectedOptionId);
    }
  };

  // Network Simulation Changes
  const handleSelectNetworkStatus = async (status: 'ONLINE_HIGH_BANDWIDTH' | 'DEEP_SPACE_BLACKOUT' | 'COMM_DELAY') => {
    setAppNetworkStatus(status);
    const updated = await fetchFirebaseHybridStatus();
    setHybridStatus(updated);
    if (activeScenario) {
      updateSimulationAndExplanation(activeScenario.id, selectedOptionId);
    }
  };

  // Crew Switcher
  const handleSwitchCrew = (profileId: string) => {
    const updated = switchCrew(profileId);
    setCurrentCrew({ ...updated });
  };

  const selectedOption: ScenarioOption =
    activeScenario?.options?.find(o => o.id === selectedOptionId) ||
    activeScenario?.options?.[0] ||
    DEFAULT_SCENARIOS[0].options[0];

  return (
    <div className="min-h-screen bg-space-950 text-slate-100 flex flex-col font-sans hud-grid">
      {/* Top Navigation & Status Bar */}
      <Navbar
        scenarios={scenarios}
        activeScenario={activeScenario}
        onSelectScenario={handleSelectScenario}
        onOpenLoopModal={() => setIsLoopModalOpen(true)}
        onOpenFirebaseModal={() => setIsFirebaseModalOpen(true)}
        hybridStatus={hybridStatus}
        currentCrew={currentCrew}
        monitoringActive={missionState.monitoringActive}
        hasAlert={!!missionState.telemetryDriftAlert}
      />

      {/* Main Mission Control Console Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Prototype Disclaimer Banner */}
        <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-200/90 font-mono">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] uppercase border border-amber-500/40">
              PROTOTYPE NOTICE
            </span>
            <span>
              MissionMind is an experimental aerospace decision-support prototype developed for the Google #BuildHybridAI 2026 hackathon. It is not certified flight avionics and must not be used for actual spaceflight or life-critical operations.
            </span>
          </div>
          <span className="hidden md:inline text-[10px] text-amber-400/80 uppercase tracking-wider shrink-0 font-bold">
            DEMONSTRATION PROTOTYPE
          </span>
        </div>

        {/* Step 1: Emergency Banner */}
        <EmergencyBanner scenario={activeScenario} />

        {/* #BuildHybridAI Killer Feature: Degraded Mode & Communication Loss Simulation */}
        <DegradedModeBanner
          hybridStatus={hybridStatus}
          onToggleCommLoss={handleToggleCommLoss}
          onTriggerOfflineTest={handleTriggerOfflineTest}
        />

        {/* Step 2: Current Mission State & Telemetry */}
        <MissionStateView
          scenario={activeScenario}
          leakRateMultiplier={leakRateMultiplier}
          onChangeLeakMultiplier={(val) => {
            setLeakRateMultiplier(val);
            updateSimulationAndExplanation(
              activeScenario.id,
              selectedOptionId,
              undefined,
              { repairTimeMin, leakRateMultiplier: val }
            );
          }}
          onPerturbTelemetry={handleTriggerPerturbation}
          selectedOptionId={selectedOptionId}
        />

        {/* Step 3: Decisions & Available Actions */}
        <ActionCards
          options={activeScenario.options}
          selectedOptionId={selectedOptionId}
          onSelectOption={handleSelectOption}
          committedOptionId={missionState.committedDecision?.optionId}
        />

        {/* Phase 2 Item 11: Active Natural-Language What-If Hypothesis Banner */}
        {activeHypothesis && (
          <div className="bg-amber-950/40 border border-amber-500/60 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 font-mono animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <div>
                <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider block">
                  ACTIVE NATURAL-LANGUAGE WHAT-IF HYPOTHESIS:
                </span>
                <span className="text-sm text-slate-100 font-semibold">
                  "{activeHypothesis}"
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 bg-space-950 px-2.5 py-1 rounded border border-slate-800">
                Deterministic Solver Updated • Ranking Recalculated
              </span>
              <button
                onClick={handleResetWhatIf}
                className="px-3 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50 text-xs font-bold transition-all cursor-pointer"
              >
                Reset to Baseline (35m)
              </button>
            </div>
          </div>
        )}

        {/* Step 4: What-If Consequence Simulator */}
        <ConsequenceSimulator
          simulation={simulation}
          comparativeSimulations={comparativeSimulations}
          selectedOption={selectedOption}
          options={activeScenario.options}
          onSelectOption={handleSelectOption}
          repairTimeMin={repairTimeMin}
          onChangeRepairTime={handleChangeRepairTime}
          onAskWhyRankingChanged={handleAskWhyRankingChanged}
          isSimulatingWhatIf={isSimulatingWhatIf}
        />

        {/* Step 5: AI Explanation Layer (Firebase AI Logic) */}
        <AIExplanationPanel
          explanation={explanation}
          selectedOption={selectedOption}
          onRequestQuery={handleQueryExplanation}
          isLoading={isLoadingExplanation}
        />

        {/* Step 6: Human Decision & Continuous Monitoring */}
        <DecisionExecution
          selectedOption={selectedOption}
          missionState={missionState}
          onCommitDecision={handleCommitDecision}
          onTriggerPerturbation={handleTriggerPerturbation}
          onResetMission={handleResetMission}
        />
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800/80 bg-space-900/60 py-6 px-4 font-mono text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold tracking-wider">MISSIONMIND</span>
            <span>— #BuildHybridAI 2026 Spaceflight Decision Support</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Powered by Firebase AI Logic (Gemini Nano (Chrome built-in) + Gemini 2.5 Flash Lite (Cloud)) • App Check (Permissive Demo) • Remote Config • Firestore
          </p>
        </div>
        <p className="text-[10px] text-slate-400/80 mt-2 max-w-5xl mx-auto">
          Experimental decision-support prototype for demonstration purposes only. Not certified avionics or spaceflight flight software.
        </p>
      </footer>

      {/* MissionMind Continuous Loop Architecture Modal */}
      <MissionLoopModal
        isOpen={isLoopModalOpen}
        onClose={() => setIsLoopModalOpen(false)}
      />

      {/* Firebase AI Logic Hybrid Inference Console Modal */}
      <FirebaseHybridModal
        isOpen={isFirebaseModalOpen}
        onClose={() => setIsFirebaseModalOpen(false)}
        status={hybridStatus}
        currentCrew={currentCrew}
        remoteConfig={remoteConfig}
        onSelectHybridMode={handleSelectHybridMode}
        onSelectNetworkStatus={handleSelectNetworkStatus}
        onSwitchCrew={handleSwitchCrew}
      />
    </div>
  );
};

export default App;
