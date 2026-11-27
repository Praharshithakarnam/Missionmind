import React from 'react';
import { UserCheck, AlertTriangle, CheckCircle, RefreshCw, Radio } from 'lucide-react';
import type { ScenarioOption, MissionState } from '../types';
import { soundFx } from '../services/audio';

interface DecisionExecutionProps {
  selectedOption: ScenarioOption;
  missionState: MissionState;
  onCommitDecision: (optionId: 'A' | 'B' | 'C') => void;
  onTriggerPerturbation: () => void;
  onResetMission: () => void;
}

export const DecisionExecution: React.FC<DecisionExecutionProps> = ({
  selectedOption,
  missionState,
  onCommitDecision,
  onTriggerPerturbation,
  onResetMission
}) => {
  const isCommitted = missionState.committedDecision?.optionId === selectedOption.id;
  const isMonitoring = missionState.monitoringActive;
  const hasDriftAlert = !!missionState.telemetryDriftAlert;

  return (
    <div className="bg-space-900/90 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 shadow-xl relative">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold">
              STEP 6 — HUMAN DECISION & CONTINUOUS MONITORING
            </span>
            <span className="text-xs font-mono text-slate-400">
              PHILOSOPHY: HUMAN-IN-THE-LOOP (ASTRONAUT IN CONTROL)
            </span>
          </div>
          <h2 className="text-base font-mono font-bold text-white uppercase tracking-wide mt-1">
            Execution Authorization & Mission Convergence Tracking
          </h2>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          {isMonitoring ? (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              TELEMETRY TRACKING ACTIVE
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400 px-3 py-1 rounded bg-space-850 border border-slate-700">
              AWAITING CREW AUTHORIZATION
            </span>
          )}
        </div>
      </div>

      {/* Main Execution Area */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Authorization Panel (7 columns) */}
        <div className="lg:col-span-7 bg-space-850 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase font-semibold">
              <UserCheck className="w-4 h-4" />
              <span>COMMANDER AUTHORIZATION PROTOCOL</span>
            </div>
            <p className="text-xs text-slate-300 font-mono mt-2 leading-relaxed">
              MissionMind provides consequence projections and explanations, but does not autonomously execute system commands. The spacecraft crew retains absolute authority over emergency actions.
            </p>

            <div className="mt-4 p-3 rounded-lg bg-space-950 border border-slate-800 text-xs font-mono space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>SELECTED ACTION:</span>
                <strong className="text-white">OPTION {selectedOption.id} — {selectedOption.name}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>ESTIMATED STABILIZATION:</span>
                <span className="text-cyan-300">T+{selectedOption.timeToStabilizationMin} MINUTES</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>RESOURCE EXPENDITURE:</span>
                <span className="text-slate-200">{selectedOption.resourceImpact}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>CREW SAFETY RATING:</span>
                <span className="text-emerald-400 font-bold">{selectedOption.crewSafetyScore}%</span>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                <span className="text-amber-400">Firestore: Black Box Sync Armed</span>
                <span className="text-emerald-400">App Check: Attestation Attached (Permissive Demo)</span>
              </div>
            </div>
          </div>

          {/* Action Commit Button */}
          <div className="mt-5 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3">
            {!isCommitted ? (
              <button
                onClick={() => {
                  soundFx.playCommitChime();
                  onCommitDecision(selectedOption.id);
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-space-950 font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all"
              >
                <CheckCircle className="w-4 h-4" />
                <span>AUTHORIZE & EXECUTE OPTION {selectedOption.id}</span>
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="px-4 py-2.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-mono text-xs font-bold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>OPTION {selectedOption.id} COMMITTED & ACTIVE</span>
                </div>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onResetMission();
                  }}
                  className="px-3 py-2 rounded-lg bg-space-800 hover:bg-space-700 text-slate-300 border border-slate-700 font-mono text-xs"
                >
                  Reset Decision
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Continuous Monitoring & Drift Simulator (5 columns) */}
        <div className="lg:col-span-5 bg-space-850 p-4 rounded-xl border border-slate-800 flex flex-col justify-between font-mono">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1 uppercase font-semibold text-cyan-400">
                <Radio className="w-3.5 h-3.5" />
                CONTINUOUS MONITORING LOOP
              </span>
              <span className="text-[10px] text-slate-400">
                10 Hz TELEMETRY SYNC
              </span>
            </div>

            {/* Prediction vs Reality Real-Time Telemetry Tracking (#BuildHybridAI Requirement 9) */}
            <div className="p-3 bg-space-950 rounded-lg border border-slate-800 text-xs space-y-2.5">
              <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                <span>PREDICTION VS. REALITY TELEMETRY TRACKER</span>
                <span className={hasDriftAlert ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
                  {hasDriftAlert ? "DIVERGENCE > 1.5 kPa" : "NOMINAL ENVELOPE"}
                </span>
              </div>

              {/* Step Tracking Line */}
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">PREDICTED:</span>
                  <span className="text-cyan-300 font-bold">
                    62.0 → 59.2 → 56.1 kPa
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">ACTUAL SENSORS:</span>
                  <span className={`font-bold ${hasDriftAlert ? "text-rose-400 animate-pulse" : "text-emerald-300"}`}>
                    {hasDriftAlert ? "62.0 → 58.9 → 54.3 kPa" : "62.0 → 59.2 → 56.1 kPa"}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                  <span className="text-slate-400">MODEL VARIANCE (DELTA):</span>
                  <span className={`font-bold ${hasDriftAlert ? "text-rose-400" : "text-emerald-400"}`}>
                    {hasDriftAlert ? "+1.8 kPa variance (DIVERGENCE)" : "±0.03 kPa (CONVERGED)"}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] pt-1 border-t border-slate-800">
                <span className="text-slate-400">Continuous Loop Status:</span>
                <span className="text-cyan-300">Active at 10 Hz telemetry frequency</span>
              </div>
            </div>

            {/* If Conditions Changed / Model Divergence Alert */}
            {hasDriftAlert ? (
              <div className="mt-3 p-3.5 rounded-lg bg-rose-950/50 border border-rose-500 text-xs text-rose-300 space-y-2 animate-pulse">
                <div className="flex items-center gap-1.5 font-bold text-rose-400">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>⚠️ MODEL DIVERGENCE DETECTED (+1.8 kPa variance) — RE-EVALUATION REQUIRED</span>
                </div>
                <p className="text-[11px] text-slate-200">
                  {missionState.telemetryDriftAlert?.alertMessage}
                </p>
                <div className="pt-1.5 flex items-center justify-between">
                  <span className="text-[10px] text-cyan-300 font-bold">
                    Physics Engine recalculated downstream futures.
                  </span>
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      onTriggerPerturbation();
                    }}
                    className="px-2.5 py-1 rounded bg-rose-500 text-space-950 font-bold text-[10px] uppercase cursor-pointer"
                  >
                    Re-evaluate
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Spacecraft physical state is tracking within 99.7% of the consequence curve.</span>
              </div>
            )}
          </div>

          {/* Test condition perturbation button */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            <button
              onClick={() => {
                soundFx.playCautionAlarm();
                onTriggerPerturbation();
              }}
              className="w-full px-3 py-2.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>TEST: PERTURB CONDITIONS (INJECT DIVERGENCE ANOMALY)</span>
            </button>
            <p className="text-[10px] text-slate-400 text-center mt-1.5">
              Demonstrates Requirement 9: Detects variance when real sensors diverge from predicted curves.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
