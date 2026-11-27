import React, { useState } from 'react';
import { ShieldCheck, Clock, Sliders, Box, Code, Copy, Check } from 'lucide-react';
import type { Scenario } from '../types';
import { soundFx } from '../services/audio';

interface MissionStateViewProps {
  scenario: Scenario;
  leakRateMultiplier: number;
  onChangeLeakMultiplier: (multiplier: number) => void;
  onPerturbTelemetry: () => void;
  selectedOptionId: string;
}

export const MissionStateView: React.FC<MissionStateViewProps> = ({
  scenario,
  leakRateMultiplier,
  onChangeLeakMultiplier,
  onPerturbTelemetry,
  selectedOptionId
}) => {
  const [showTelemetryJson, setShowTelemetryJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const p = scenario.primaryMetric;
  const s = scenario.secondaryMetric;
  const telem = scenario.telemetry;

  // Percentage of nominal
  const primaryPct = Math.min(100, Math.max(0, Math.round((p.initial / p.nominal) * 100)));
  const secondaryPct = Math.min(100, Math.max(0, Math.round((s.initial / s.nominal) * 100)));

  // Phase 2 Item 8: High-fidelity structured mission state payload (Inspired by aerospace telemetry standards)
  const structuredTelemetryPayload = {
    schemaVersion: "AEROSPACE-TELEMETRY-SCHEMA-v2",
    schemaStandard: "Inspired by CCSDS and NASA spaceflight telemetry standards",
    missionId: "ARTEMIS-GATEWAY-HAB",
    incidentId: scenario.id,
    severity: scenario.severity,
    compartmentTopology: {
      activeSector: "NODE-2 / AIRLOCK",
      status: selectedOptionId === 'A' ? "ISOLATED" : "PRESSURE_BREACH",
      hatchStatus: selectedOptionId === 'A' ? "SEALED_AIRTIGHT" : "UNSEALED",
      adjacentModules: [
        { id: "SM-01", name: "Service Module", status: "NOMINAL", ppo2: 21.0 },
        { id: "HAB-01", name: "Habitation Core", status: "PRESSURIZED", ppo2: 21.0 },
        { id: "CRV-01", name: "Return Vehicle", status: "STANDBY", ppo2: 21.0 }
      ]
    },
    sensors: {
      primary: {
        id: "SNS-ECLSS-01A",
        name: p.name,
        currentValue: p.initial,
        nominal: p.nominal,
        warningThreshold: p.warning,
        criticalThreshold: p.critical,
        catastrophicThreshold: p.catastrophic,
        unit: p.unit,
        driftRate: -(0.45 * leakRateMultiplier),
        sensorConfidence: 0.994
      },
      secondary: {
        id: "SNS-ECLSS-02B",
        name: s.name,
        currentValue: s.initial,
        nominal: s.nominal,
        warningThreshold: s.warning,
        criticalThreshold: s.critical,
        unit: s.unit,
        sensorConfidence: 0.989
      },
      structural: {
        hullIntegrityPct: telem.hullIntegrity || 84,
        unmitigatedTimeRemainingMin: telem.timeToHypoxiaWithoutAction || telem.timeToBlackout || 38
      }
    },
    dynamicPerturbations: {
      leakRateMultiplier,
      timeElapsedMinutes: 0
    }
  };

  const handleCopyJson = () => {
    soundFx.playClick();
    navigator.clipboard.writeText(JSON.stringify(structuredTelemetryPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-space-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
            STEP 2 — CURRENT MISSION STATE
          </span>
          <span className="text-xs font-mono text-slate-400">
            LAYER 1: MISSION INTELLIGENCE & TELEMETRY
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <button
            onClick={() => {
              soundFx.playClick();
              setShowTelemetryJson(!showTelemetryJson);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[11px] font-semibold transition-all cursor-pointer"
          >
            <Code className="w-3.5 h-3.5" />
            <span>{showTelemetryJson ? 'Hide State Schema' : 'Inspect Structured State JSON'}</span>
          </button>
          <div className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>EMERGENCY: ACTIVE</span>
          </div>
          <div className="text-slate-400 hidden sm:block">
            AVAILABLE RESPONSES: <strong className="text-white">3</strong>
          </div>
        </div>
      </div>

      {/* Phase 2 Item 8: Structured State JSON Modal/Panel */}
      {showTelemetryJson && (
        <div className="mt-4 p-4 rounded-xl bg-space-950 border border-cyan-500/40 font-mono text-xs animate-fadeIn">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
            <span className="text-cyan-400 font-bold flex items-center gap-1.5 uppercase">
              <Code className="w-4 h-4" />
              STRUCTURED TELEMETRY STATE (INSPIRED BY AEROSPACE TELEMETRY STANDARDS)
            </span>
            <button
              onClick={handleCopyJson}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-space-850 hover:bg-space-800 text-slate-300 hover:text-white border border-slate-700 text-[10px] cursor-pointer transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mb-2">
            Structured physical mission state feeding the deterministic consequence engine and Firebase AI Logic. Decoupled from generative calculation.
          </p>
          <pre className="p-3 bg-space-900 rounded-lg border border-slate-800 text-[11px] text-cyan-300 overflow-x-auto max-h-64">
            {JSON.stringify(structuredTelemetryPayload, null, 2)}
          </pre>
        </div>
      )}

      {/* Main Grid: Telemetry Gauges + Spacecraft Module Schematic */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
        {/* Left Telemetry Gauges (7 columns) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Primary Metric Gauge */}
          <div className="bg-space-850/80 p-3.5 rounded-lg border border-slate-700/80 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  PRIMARY SENSOR ({p.name})
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-3xl font-black font-mono text-rose-400">
                    {p.initial.toFixed(1)}
                  </span>
                  <span className="text-sm font-mono text-slate-400">{p.unit}</span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                BELOW NOMINAL
              </span>
            </div>

            {/* Gauge progress bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>0</span>
                <span className="text-rose-400">CRIT: {p.critical}</span>
                <span className="text-amber-400">WARN: {p.warning}</span>
                <span className="text-emerald-400">NOM: {p.nominal}</span>
              </div>
              <div className="h-2 w-full bg-space-950 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-amber-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${primaryPct}%` }}
                />
              </div>
            </div>
            <p className="text-[11px] font-mono text-slate-400 mt-2">
              Normal range: 98 - 103 kPa. Rate of decay: -{(0.45 * leakRateMultiplier).toFixed(2)} kPa/min.
            </p>
          </div>

          {/* Secondary Metric Gauge */}
          <div className="bg-space-850/80 p-3.5 rounded-lg border border-slate-700/80 relative">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  SECONDARY SENSOR ({s.name})
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-3xl font-black font-mono text-amber-300">
                    {s.initial.toFixed(1)}
                  </span>
                  <span className="text-sm font-mono text-slate-400">{s.unit}</span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                DEGRADED
              </span>
            </div>

            {/* Secondary progress bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>0</span>
                <span className="text-amber-400">CRIT: {s.critical}</span>
                <span className="text-emerald-400">NOM: {s.nominal}</span>
              </div>
              <div className="h-2 w-full bg-space-950 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${secondaryPct}%` }}
                />
              </div>
            </div>
            <p className="text-[11px] font-mono text-slate-400 mt-2">
              Current buffer: sufficient for ~{telem.timeToHypoxiaWithoutAction || 38} mins unmitigated.
            </p>
          </div>

          {/* Tertiary Metrics Row */}
          <div className="bg-space-850/60 p-3 rounded-lg border border-slate-700/60 font-mono">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                HULL INTEGRITY
              </span>
              <span className="text-white font-bold">{telem.hullIntegrity || 84}%</span>
            </div>
            <div className="w-full bg-space-950 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-cyan-400 h-full rounded-full"
                style={{ width: `${telem.hullIntegrity || 84}%` }}
              />
            </div>
          </div>

          <div className="bg-space-850/60 p-3 rounded-lg border border-slate-700/60 font-mono">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                TIME TO CRITICAL THRESHOLD
              </span>
              <span className="text-rose-400 font-bold animate-pulse">
                {telem.timeToHypoxiaWithoutAction || telem.timeToBlackout || 38} MIN
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Time remaining without crew intervention
            </p>
          </div>
        </div>

        {/* Right Spacecraft Cutaway Schematic & Perturbation Testing (5 columns) */}
        <div className="lg:col-span-5 bg-space-850/80 rounded-lg border border-slate-700/80 p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1">
                <Box className="w-3.5 h-3.5 text-cyan-400" />
                SPACECRAFT MODULE TOPOLOGY
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                ACTIVE SECTOR: NODE-2
              </span>
            </div>

            {/* 2D Cutaway Spacecraft Schematic Diagram */}
            <div className="bg-space-950/90 rounded border border-slate-800 p-3 font-mono text-center">
              <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                {/* Module 1: Service Module */}
                <div className="p-2 rounded border border-slate-700 bg-space-900/60">
                  <div className="text-slate-400 font-semibold">SM-01</div>
                  <div className="text-[9px] text-slate-400">Service</div>
                  <div className="mt-1 text-[8px] text-emerald-400">NOMINAL</div>
                </div>

                {/* Module 2: Habitation Core */}
                <div className="p-2 rounded border border-slate-700 bg-space-900/60">
                  <div className="text-slate-300 font-semibold">HAB-01</div>
                  <div className="text-[9px] text-slate-400">Habitation</div>
                  <div className="mt-1 text-[8px] text-emerald-400">PRESSURIZED</div>
                </div>

                {/* Module 3: Compromised Node 2 / Airlock */}
                <div className={`p-2 rounded border transition-all ${
                  selectedOptionId === 'A'
                    ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300'
                    : 'border-rose-500 bg-rose-950/40 text-rose-300 animate-pulse'
                }`}>
                  <div className="font-bold">NODE-2 / AL</div>
                  <div className="text-[9px]">Airlock</div>
                  <div className="mt-1 text-[8px] font-bold">
                    {selectedOptionId === 'A' ? 'ISOLATED' : 'BREACH'}
                  </div>
                </div>

                {/* Module 4: CRV Capsule */}
                <div className={`p-2 rounded border ${
                  selectedOptionId === 'C'
                    ? 'border-purple-400 bg-purple-950/40 text-purple-300'
                    : 'border-slate-700 bg-space-900/60 text-slate-300'
                }`}>
                  <div className="font-semibold">CRV-01</div>
                  <div className="text-[9px] text-slate-400">Return Capsule</div>
                  <div className="mt-1 text-[8px] text-cyan-400">STANDBY</div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[9px] text-slate-400 pt-1.5 border-t border-slate-800">
                <span>Hatch 2-Alpha: <strong className="text-amber-400">UNSEALED</strong></span>
                <span>Vent Loop: <strong className="text-cyan-400">DIRECT</strong></span>
              </div>
            </div>
          </div>

          {/* Dynamic Telemetry Perturbation / Re-simulate trigger */}
          <div className="mt-3 pt-2.5 border-t border-slate-800 font-mono">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span className="flex items-center gap-1">
                <Sliders className="w-3 h-3 text-cyan-400" />
                SIMULATE LEAK RATE DRIFT:
              </span>
              <span className="text-cyan-300 font-bold">{leakRateMultiplier.toFixed(1)}x</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={leakRateMultiplier}
                onChange={(e) => onChangeLeakMultiplier(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-space-950 rounded"
              />
              <button
                onClick={() => {
                  soundFx.playCautionAlarm();
                  onPerturbTelemetry();
                }}
                className="px-2.5 py-1 text-[10px] font-mono uppercase bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded whitespace-nowrap transition-all"
                title="Inject sudden telemetry variance to test the continuous re-evaluation loop"
              >
                Inject Anomaly
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
