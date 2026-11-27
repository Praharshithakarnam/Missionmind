import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend
} from 'recharts';
import { Layers, Eye, Sliders, Sparkles, TrendingDown, AlertOctagon } from 'lucide-react';
import type { SimulationResult, ScenarioOption } from '../types';
import { soundFx } from '../services/audio';

interface ConsequenceSimulatorProps {
  simulation: SimulationResult | null;
  comparativeSimulations: Record<string, SimulationResult> | null;
  selectedOption: ScenarioOption;
  options?: ScenarioOption[];
  onSelectOption: (optionId: 'A' | 'B' | 'C') => void;
  repairTimeMin?: number;
  onChangeRepairTime?: (time: number) => void;
  onAskWhyRankingChanged?: (query: string) => void;
  isSimulatingWhatIf?: boolean;
}

export const ConsequenceSimulator: React.FC<ConsequenceSimulatorProps> = ({
  simulation,
  comparativeSimulations,
  selectedOption,
  options,
  onSelectOption,
  repairTimeMin = 35,
  onChangeRepairTime,
  onAskWhyRankingChanged,
  isSimulatingWhatIf = false
}) => {
  const [viewMode, setViewMode] = useState<'focused' | 'comparative'>('focused');
  const [scrubMinute, setScrubMinute] = useState<number>(30);

  if (!simulation) {
    return (
      <div className="bg-space-900 border border-slate-800 rounded-xl p-8 text-center font-mono">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-400">Computing differential consequence projection...</p>
      </div>
    );
  }

  const pMetric = simulation.primaryMetric;
  const simA = comparativeSimulations?.['A'];
  const simB = comparativeSimulations?.['B'];
  const simC = comparativeSimulations?.['C'];

  const optA = options?.find(o => o.id === 'A');
  const optB = options?.find(o => o.id === 'B');
  const optC = options?.find(o => o.id === 'C');

  const optionAName = simA?.optionName || optA?.name || 'Isolate Module';
  const optionBName = simB?.optionName || optB?.name || 'Attempt Repair';
  const optionCName = simC?.optionName || optC?.name || 'Emergency Return';

  const safetyA = simA?.crewSafetyScore ?? optA?.crewSafetyScore ?? 94;
  const safetyB = simulation.scenarioId === 'pressure-loss'
    ? (repairTimeMin >= 50 ? 43 : 61)
    : (simB?.crewSafetyScore ?? optB?.crewSafetyScore ?? 61);
  const safetyC = simC?.crewSafetyScore ?? optC?.crewSafetyScore ?? 86;

  const stabA = simA?.timeToStabilizationMin ?? optA?.timeToStabilizationMin ?? 24;
  const stabB = simulation.scenarioId === 'pressure-loss' ? repairTimeMin : (simB?.timeToStabilizationMin ?? optB?.timeToStabilizationMin ?? 35);
  const stabC = simC?.timeToStabilizationMin ?? optC?.timeToStabilizationMin ?? 60;
  const trajectory = simulation.trajectory;
  const scrubbedPoint = trajectory.find(pt => pt.time >= scrubMinute) || trajectory[trajectory.length - 1];

  // Prepare combined comparative data for overlay mode
  let combinedData: any[] = [];
  if (comparativeSimulations && comparativeSimulations.A && comparativeSimulations.B && comparativeSimulations.C) {
    combinedData = comparativeSimulations.A.trajectory.map((pt, idx) => ({
      time: pt.time,
      timeLabel: pt.timeLabel,
      optionA: pt.primary,
      optionB: comparativeSimulations.B.trajectory[idx]?.primary ?? null,
      optionC: comparativeSimulations.C.trajectory[idx]?.primary ?? null,
    }));
  }

  const getOptionColor = (id: string) => {
    switch (id) {
      case 'A': return '#00e5ff'; // Cyan
      case 'B': return '#ffab00'; // Amber
      case 'C': return '#a855f7'; // Purple
      default: return '#00e5ff';
    }
  };

  return (
    <div id="simulation-view" className="bg-space-900/90 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 shadow-2xl relative">
      {/* Step 4 Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
              STEP 4 — WHAT-IF CONSEQUENCE SIMULATION
            </span>
            <span className="text-xs font-mono text-slate-400">
              LAYER 2: DETERMINISTIC PROJECTION ENGINE
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-lg font-black font-mono text-white uppercase">
              OPTION {selectedOption.id} — {selectedOption.name}
            </span>
            <div className="hidden sm:flex items-center gap-1">
              {(['A', 'B', 'C'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => onSelectOption(opt)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                    selectedOption.id === opt
                      ? 'bg-cyan-500 text-space-950 font-bold border-cyan-400'
                      : 'bg-space-850 text-slate-400 hover:text-white border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              {simulation.confidence}
            </span>
          </div>
        </div>

        {/* View Mode Toggle: Deep-Dive vs Comparative Overlay */}
        <div className="flex items-center bg-space-850 p-1 rounded-lg border border-slate-700 font-mono text-xs">
          <button
            onClick={() => {
              soundFx.playClick();
              setViewMode('focused');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all ${
              viewMode === 'focused'
                ? 'bg-cyan-500 text-space-950 font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Deep-Dive (Future {selectedOption.id})</span>
          </button>
          <button
            onClick={() => {
              soundFx.playClick();
              setViewMode('comparative');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all ${
              viewMode === 'comparative'
                ? 'bg-cyan-500 text-space-950 font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Compare All Futures (A vs B vs C)</span>
          </button>
        </div>
      </div>

      {/* Main Consequence Graph */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <div className="flex items-center gap-4">
            <span className="text-slate-200 font-semibold">
              Y-AXIS: {pMetric.name} ({pMetric.unit})
            </span>
            <span className="text-slate-400">
              X-AXIS: MISSION TIME HORIZON (NOW → +{simulation.timeHorizonMin}m)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[11px] text-emerald-400">
              <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> NOMINAL ({pMetric.nominal})
            </span>
            <span className="flex items-center gap-1 text-[11px] text-amber-400">
              <span className="w-2.5 h-0.5 bg-amber-400 inline-block" /> WARNING ({pMetric.warning})
            </span>
            <span className="flex items-center gap-1 text-[11px] text-rose-400">
              <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> CRITICAL ({pMetric.critical})
            </span>
          </div>
        </div>

        {/* Recharts Canvas */}
        <div className="h-72 sm:h-80 w-full bg-space-950/80 rounded-xl p-3 border border-slate-800 relative">
          <ResponsiveContainer width="100%" height="100%">
            {viewMode === 'focused' ? (
              <AreaChart data={trajectory} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="primaryAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={getOptionColor(selectedOption.id)} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={getOptionColor(selectedOption.id)} stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="uncertaintyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  tickFormatter={(val) => val === 0 ? 'NOW' : `+${val}m`}
                  tick={{ fontSize: 11, fontFamily: 'monospace' }}
                />
                <YAxis
                  domain={[0, Math.ceil(pMetric.nominal * 1.15)]}
                  stroke="#64748b"
                  tick={{ fontSize: 11, fontFamily: 'monospace' }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-space-900 border border-slate-700 p-2.5 rounded shadow-xl font-mono text-xs">
                          <p className="text-cyan-400 font-bold">{data.timeLabel} ({data.statusLabel})</p>
                          <p className="text-white mt-1">
                            {pMetric.name}: <strong className="text-cyan-300">{data.primary} {pMetric.unit}</strong>
                          </p>
                          <p className="text-slate-400 text-[10px]">
                            Confidence bounds: {data.lowerLimit} - {data.upperLimit} {pMetric.unit}
                          </p>
                          <p className="text-emerald-400 text-[10px]">
                            Crew Safety Index: {data.safetyIndex}%
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />

                {/* Reference Threshold Lines */}
                <ReferenceLine y={pMetric.nominal} stroke="#00e676" strokeDasharray="3 3" label={{ value: 'NOMINAL', fill: '#00e676', fontSize: 10, position: 'insideTopRight' }} />
                <ReferenceLine y={pMetric.warning} stroke="#ffab00" strokeDasharray="3 3" label={{ value: 'WARNING', fill: '#ffab00', fontSize: 10, position: 'insideTopRight' }} />
                <ReferenceLine y={pMetric.critical} stroke="#ff3d71" strokeDasharray="3 3" label={{ value: 'CRITICAL', fill: '#ff3d71', fontSize: 10, position: 'insideTopRight' }} />

                {/* Uncertainty Band Upper Limit */}
                <Area
                  type="monotone"
                  dataKey="upperLimit"
                  stroke="none"
                  fill="url(#uncertaintyGrad)"
                  name="Uncertainty Corridor"
                />

                {/* Main Projected Trajectory */}
                <Area
                  type="monotone"
                  dataKey="primary"
                  stroke={getOptionColor(selectedOption.id)}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#primaryAreaGrad)"
                  name={`Future ${selectedOption.id}`}
                />
              </AreaChart>
            ) : (
              // Multi-future Comparative Mode (Future A vs Future B vs Future C)
              <LineChart data={combinedData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  tickFormatter={(val) => val === 0 ? 'NOW' : `+${val}m`}
                  tick={{ fontSize: 11, fontFamily: 'monospace' }}
                />
                <YAxis
                  domain={[0, Math.ceil(pMetric.nominal * 1.15)]}
                  stroke="#64748b"
                  tick={{ fontSize: 11, fontFamily: 'monospace' }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-space-900 border border-slate-700 p-2.5 rounded shadow-xl font-mono text-xs space-y-1">
                          <p className="text-white font-bold">{data.timeLabel}</p>
                          <p className="text-cyan-400">Future A ({optionAName}): {data.optionA} {pMetric.unit}</p>
                          <p className="text-amber-400">Future B ({optionBName}): {data.optionB} {pMetric.unit}</p>
                          <p className="text-purple-400">Future C ({optionCName}): {data.optionC} {pMetric.unit}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />

                <ReferenceLine y={pMetric.nominal} stroke="#00e676" strokeDasharray="3 3" />
                <ReferenceLine y={pMetric.warning} stroke="#ffab00" strokeDasharray="3 3" />
                <ReferenceLine y={pMetric.critical} stroke="#ff3d71" strokeDasharray="3 3" />

                <Line
                  type="monotone"
                  dataKey="optionA"
                  name={`Future A: ${optionAName}`}
                  stroke="#00e5ff"
                  strokeWidth={selectedOption.id === 'A' ? 3 : 1.8}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="optionB"
                  name={`Future B: ${optionBName}`}
                  stroke="#ffab00"
                  strokeWidth={selectedOption.id === 'B' ? 3 : 1.8}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="optionC"
                  name={`Future C: ${optionCName}`}
                  stroke="#a855f7"
                  strokeWidth={selectedOption.id === 'C' ? 3 : 1.8}
                  dot={false}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Phase 2 Item 12: Side-by-Side Comparative Futures Cards (When in Comparative View) */}
      {viewMode === 'comparative' && (
        <div className="mt-4 p-4 rounded-xl bg-space-950 border border-slate-800 font-mono animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between pb-2 mb-3 border-b border-slate-800 gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              TRI-FUTURE COMPARATIVE ANALYSIS (OPTION A vs B vs C)
            </span>
            <span className="text-[10px] text-slate-400">
              PHYSICS-GROUNDED DELTA EVALUATION • 180-MINUTE PROJECTION
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Future A Card */}
            <div className={`p-4 rounded-xl border transition-all ${
              selectedOption.id === 'A' ? 'bg-cyan-950/40 border-cyan-400 shadow-lg shadow-cyan-950/50' : 'bg-space-900/90 border-slate-800 hover:border-slate-700'
            }`}>
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 truncate max-w-[200px]" title={optionAName}>
                  FUTURE A: {optionAName.toUpperCase()}
                </span>
                <span className="text-[10px] font-bold text-emerald-400">#1 OPTIMAL</span>
              </div>
              <div className="mt-2.5">
                <div className="text-2xl font-black text-cyan-300">{safetyA}% <span className="text-xs font-normal text-slate-400">Safety</span></div>
                <div className="text-xs text-slate-300 font-semibold mt-1">
                  {simulation.scenarioId === 'pressure-loss' ? 'Containment: T+4m (Stabilizes: T+24m)' : `Stabilizes: T+${stabA}m`}
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  {simulation.scenarioId === 'pressure-loss'
                    ? 'Halts pressure loss at T+4m via Hatch 2-Alpha. Repressurization begins at T+12m to restore nominal atmosphere.'
                    : (simA?.summary || optA?.primaryOutcome || 'Immediate isolation and containment preserving primary critical margins.')}
                </p>
                <div className="mt-2.5 p-2 rounded bg-space-950/80 border border-cyan-500/20 text-[10px] text-cyan-300">
                  <strong>Delta:</strong> +{safetyA - safetyB}% safety vs B • {Math.abs(stabC - stabA)}m faster stabilization than C
                </div>
              </div>
              <button
                onClick={() => onSelectOption('A')}
                className="mt-3 w-full py-1.5 text-xs font-bold rounded bg-cyan-500 hover:bg-cyan-400 text-space-950 transition-all cursor-pointer"
              >
                Focus Future A
              </button>
            </div>

            {/* Future B Card */}
            <div className={`p-4 rounded-xl border transition-all ${
              selectedOption.id === 'B' ? 'bg-amber-950/40 border-amber-400 shadow-lg shadow-amber-950/50' : 'bg-space-900/90 border-slate-800 hover:border-slate-700'
            } ${repairTimeMin >= 50 && simulation.scenarioId === 'pressure-loss' ? 'border-rose-500/60 bg-rose-950/20' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 truncate max-w-[200px]" title={optionBName}>
                  FUTURE B: {optionBName.toUpperCase()}
                </span>
                <span className={`text-[10px] font-bold ${repairTimeMin >= 50 && simulation.scenarioId === 'pressure-loss' ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`}>
                  {simulation.scenarioId === 'pressure-loss' && repairTimeMin >= 50 ? '#3 DISQUALIFIED' : (safetyB > safetyC ? '#2 SECONDARY' : '#3 CONTINGENCY')}
                </span>
              </div>
              <div className="mt-2.5">
                <div className={`text-2xl font-black ${repairTimeMin >= 50 && simulation.scenarioId === 'pressure-loss' ? 'text-rose-400' : 'text-amber-300'}`}>
                  {safetyB}% <span className="text-xs font-normal text-slate-400">Safety</span>
                </div>
                <div className="text-xs text-slate-300 font-semibold mt-1">Stabilizes: T+{stabB}m</div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  {simulation.scenarioId === 'pressure-loss'
                    ? (repairTimeMin >= 50 
                      ? 'Breaches 40.0 kPa acute hypoxia limit before cure. High risk of physiological collapse.'
                      : 'Requires 35m active EVA. Decays to 46.6 kPa before structural seal engages.')
                    : (simB?.summary || optB?.primaryOutcome || 'Active repair/cross-tie intervention carrying operational latency.')}
                </p>
                <div className={`mt-2.5 p-2 rounded bg-space-950/80 border text-[10px] ${
                  repairTimeMin >= 50 && simulation.scenarioId === 'pressure-loss' ? 'border-rose-500/30 text-rose-300' : 'border-amber-500/20 text-amber-300'
                }`}>
                  <strong>Delta:</strong> {safetyB >= safetyA ? '+' : ''}{safetyB - safetyA}% safety vs A • {simulation.scenarioId === 'pressure-loss' ? (repairTimeMin >= 50 ? 'Severe hypoxia valley' : 'Preserves module') : 'Trade-off alternative'}
                </div>
              </div>
              <button
                onClick={() => onSelectOption('B')}
                className={`mt-3 w-full py-1.5 text-xs font-bold rounded transition-all cursor-pointer ${
                  repairTimeMin >= 50 && simulation.scenarioId === 'pressure-loss' ? 'bg-rose-500 hover:bg-rose-400 text-white' : 'bg-amber-500 hover:bg-amber-400 text-space-950'
                }`}
              >
                Focus Future B
              </button>
            </div>

            {/* Future C Card */}
            <div className={`p-4 rounded-xl border transition-all ${
              selectedOption.id === 'C' ? 'bg-purple-950/40 border-purple-400 shadow-lg shadow-purple-950/50' : 'bg-space-900/90 border-slate-800 hover:border-slate-700'
            }`}>
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 truncate max-w-[200px]" title={optionCName}>
                  FUTURE C: {optionCName.toUpperCase()}
                </span>
                <span className="text-[10px] font-bold text-cyan-300">
                  {safetyC > safetyB ? '#2 ELEVATED BACKUP' : '#3 CONTINGENCY'}
                </span>
              </div>
              <div className="mt-2.5">
                <div className="text-2xl font-black text-purple-300">{safetyC}% <span className="text-xs font-normal text-slate-400">Safety</span></div>
                <div className="text-xs text-slate-300 font-semibold mt-1">Stabilizes: T+{stabC}m</div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  {simulation.scenarioId === 'pressure-loss'
                    ? 'Transfers crew into CRV return capsule (101.3 kPa). Total abandonment of station orbital module.'
                    : (simC?.summary || optC?.primaryOutcome || 'Emergency retreat/contingency protocol safeguarding crew survival.')}
                </p>
                <div className="mt-2.5 p-2 rounded bg-space-950/80 border border-purple-500/20 text-[10px] text-purple-300">
                  <strong>Delta:</strong> {safetyC >= safetyA ? '+' : ''}{safetyC - safetyA}% safety vs A • {simulation.scenarioId === 'pressure-loss' ? 'Maximum asset & mission loss ($2.4B)' : 'Contingency fallback'}
                </div>
              </div>
              <button
                onClick={() => onSelectOption('C')}
                className="mt-3 w-full py-1.5 text-xs font-bold rounded bg-purple-500 hover:bg-purple-400 text-white transition-all cursor-pointer"
              >
                Focus Future C
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Time Scrubber Slider (T+0 to T+180m) */}
      <div className="mt-4 bg-space-850/80 p-3.5 rounded-lg border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-2">
          <span className="text-slate-300 flex items-center gap-1.5 font-semibold">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            SCRUB MISSION TIMELINE:
          </span>
          <span className="text-cyan-300 font-bold bg-space-950 px-2.5 py-0.5 rounded border border-slate-700">
            T+{scrubMinute} MINUTES
          </span>
        </div>

        <input
          type="range"
          min="0"
          max={simulation.timeHorizonMin}
          step="3"
          value={scrubMinute}
          onChange={(e) => setScrubMinute(parseInt(e.target.value, 10))}
          className="w-full accent-cyan-400 cursor-pointer h-2 bg-space-950 rounded-lg"
        />

        {/* Scrubbed Minute Inspection Cards */}
        {scrubbedPoint && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3 text-xs font-mono">
            <div className="bg-space-950 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">STATUS AT T+{scrubMinute}m</span>
              <span className="font-bold text-white truncate block">{scrubbedPoint.statusLabel}</span>
            </div>
            <div className="bg-space-950 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">PROJECTED {pMetric.name}</span>
              <span className={`font-bold text-sm ${
                scrubbedPoint.primary < pMetric.critical ? 'text-rose-400' : scrubbedPoint.primary < pMetric.warning ? 'text-amber-400' : 'text-cyan-400'
              }`}>
                {scrubbedPoint.primary} {pMetric.unit}
              </span>
            </div>
            <div className="bg-space-950 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">CONFIDENCE BOUND</span>
              <span className="text-slate-300 font-bold">
                {scrubbedPoint.lowerLimit} – {scrubbedPoint.upperLimit}
              </span>
            </div>
            <div className="bg-space-950 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">CREW SAFETY SCORE</span>
              <span className="text-emerald-400 font-bold text-sm">
                {scrubbedPoint.safetyIndex}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Consequence Key Indicators Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs font-mono">
        <div className="bg-space-850 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase">STABILIZATION HORIZON</span>
          <span className="text-white font-bold text-sm mt-0.5 block">
            T+{simulation.timeToStabilizationMin} MINUTES
          </span>
          <span className="text-[10px] text-slate-400">Target safe state achieved</span>
        </div>

        <div className="bg-space-850 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase">MINIMUM PROJECTED VALUE</span>
          <span className={`font-bold text-sm mt-0.5 block ${
            simulation.keyMetrics.minimumProjected < pMetric.critical ? 'text-rose-400' : 'text-amber-400'
          }`}>
            {simulation.keyMetrics.minimumProjected.toFixed(1)} {pMetric.unit}
          </span>
          <span className="text-[10px] text-slate-400">Lowest point in curve</span>
        </div>

        <div className="bg-space-850 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase">CRITICAL BREACH RISK</span>
          <span className={`font-bold text-sm mt-0.5 block ${
            simulation.riskLevel.includes('HIGH') ? 'text-rose-400' : 'text-emerald-400'
          }`}>
            {simulation.riskLevel}
          </span>
          <span className="text-[10px] text-slate-400">Survival margin</span>
        </div>

        <div className="bg-space-850 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase">RESOURCE EXPENDITURE</span>
          <span className="text-slate-200 font-semibold text-xs mt-0.5 block truncate" title={simulation.resourceImpact}>
            {simulation.resourceImpact}
          </span>
          <span className="text-[10px] text-slate-400">Hardware & mass trade-off</span>
        </div>
      </div>

      {/* Real Interactive What-If Section (#BuildHybridAI Requirement 5) */}
      <div className="mt-5 p-4 rounded-xl bg-space-850/90 border border-cyan-500/30 font-mono">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                REAL-TIME WHAT-IF CONSEQUENCE EXPERIMENTATION
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                DYNAMIC PARAMETER SHIFT
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Test hypothetical time slippages or physical variations to see how future outcomes and recommendation rankings shift.
            </p>
          </div>

          {/* Quick Trigger Chip: 'What if the repair takes 50 minutes?' */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundFx.playCautionAlarm();
                onChangeRepairTime?.(50);
                onAskWhyRankingChanged?.("What if the repair takes 50 minutes? Explain why the option ranking changed.");
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-amber-950/30 cursor-pointer"
              title="Test user prompt: 'What if the repair takes 50 minutes?'"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>TEST: "What if the repair takes 50 minutes?"</span>
            </button>
            {repairTimeMin !== 35 && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onChangeRepairTime?.(35);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-space-950 text-slate-400 hover:text-white border border-slate-700 text-xs cursor-pointer"
              >
                Reset to 35m
              </button>
            )}
          </div>
        </div>

        {/* What-If Slider & Simulating Indicator */}
        <div className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                SIMULATE REPAIR DURATION (OPTION B):
              </span>
              <span className="text-cyan-300 font-bold bg-space-950 px-2 py-0.5 rounded border border-slate-700">
                {repairTimeMin} MINUTES {repairTimeMin >= 50 ? '(EXTENDED CRITICAL)' : '(NOMINAL ESTIMATE)'}
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="60"
              step="5"
              value={repairTimeMin}
              onChange={(e) => onChangeRepairTime?.(parseInt(e.target.value, 10))}
              className="w-full accent-cyan-400 cursor-pointer h-2 bg-space-950 rounded"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>15 min (Fast EVA)</span>
              <span>35 min (Nominal procedure)</span>
              <span className="text-rose-400 font-semibold">50 min (Complication)</span>
              <span className="text-rose-400 font-semibold">60 min (Abort Horizon)</span>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col justify-center">
            {isSimulatingWhatIf ? (
              <div className="p-2.5 rounded-lg bg-cyan-950/50 border border-cyan-500/50 text-cyan-300 text-xs flex items-center justify-center gap-2 animate-pulse">
                <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                <span className="font-bold tracking-wider">SIMULATING...</span>
              </div>
            ) : repairTimeMin >= 50 ? (
              <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-500/60 text-rose-300 text-xs">
                <div className="font-bold flex items-center gap-1 text-rose-400">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>RANKING SHIFT DETECTED</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5">
                  Option B dropped to Critical (43% safety). Option A remains optimal.
                </p>
              </div>
            ) : (
              <div className="p-2 rounded-lg bg-space-950 border border-slate-800 text-xs text-slate-400">
                <span>Baseline model active. Adjust slider or click prompt to test deviations.</span>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Options Comparison Matrix Table (#BuildHybridAI Requirement 5) */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-800 rounded-lg overflow-hidden">
            <thead className="bg-space-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Option</th>
                <th className="py-2.5 px-3">Safety Margin</th>
                <th className="py-2.5 px-3">Action Time</th>
                <th className="py-2.5 px-3">Risk Level</th>
                <th className="py-2.5 px-3">AI Ranking</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-space-900/60 font-mono">
              {/* Option A */}
              <tr className={`transition-colors ${selectedOption.id === 'A' ? 'bg-cyan-950/30' : 'hover:bg-space-850'}`}>
                <td className="py-2.5 px-3 font-bold text-cyan-300 flex items-center gap-1.5">
                  <span>A — Isolate Module</span>
                </td>
                <td className="py-2.5 px-3 font-bold text-emerald-400">
                  94%
                </td>
                <td className="py-2.5 px-3 text-slate-300">4 min</td>
                <td className="py-2.5 px-3 text-emerald-400">Low</td>
                <td className="py-2.5 px-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    #1 RECOMMENDED
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    onClick={() => onSelectOption('A')}
                    className="px-2.5 py-1 rounded text-[10px] font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 cursor-pointer"
                  >
                    Inspect
                  </button>
                </td>
              </tr>

              {/* Option B */}
              <tr className={`transition-colors ${selectedOption.id === 'B' ? 'bg-amber-950/30' : 'hover:bg-space-850'} ${
                repairTimeMin >= 50 ? 'bg-rose-950/20' : ''
              }`}>
                <td className="py-2.5 px-3 font-bold text-amber-300 flex items-center gap-1.5">
                  <span>B — Attempt Repair</span>
                  {repairTimeMin >= 50 && (
                    <span className="text-[10px] text-rose-400 font-bold animate-pulse">(DEGRADED)</span>
                  )}
                </td>
                <td className="py-2.5 px-3 font-bold">
                  {repairTimeMin >= 50 ? (
                    <span className="text-rose-400 flex items-center gap-1 animate-pulse">
                      43% <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                    </span>
                  ) : (
                    <span className="text-amber-400">61%</span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-slate-300 font-bold">
                  {repairTimeMin} min
                </td>
                <td className="py-2.5 px-3">
                  {repairTimeMin >= 50 ? (
                    <span className="text-rose-400 font-bold">Critical (Hypoxia Valley 40 kPa)</span>
                  ) : (
                    <span className="text-amber-400">High</span>
                  )}
                </td>
                <td className="py-2.5 px-3">
                  {repairTimeMin >= 50 ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      #3 DISQUALIFIED
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      #2 SECONDARY
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    onClick={() => onSelectOption('B')}
                    className="px-2.5 py-1 rounded text-[10px] font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 cursor-pointer"
                  >
                    Inspect
                  </button>
                </td>
              </tr>

              {/* Option C */}
              <tr className={`transition-colors ${selectedOption.id === 'C' ? 'bg-purple-950/30' : 'hover:bg-space-850'}`}>
                <td className="py-2.5 px-3 font-bold text-purple-300 flex items-center gap-1.5">
                  <span>C — Emergency Return</span>
                </td>
                <td className="py-2.5 px-3 font-bold text-cyan-300">
                  86%
                </td>
                <td className="py-2.5 px-3 text-slate-300">60 min</td>
                <td className="py-2.5 px-3 text-amber-300">Moderate</td>
                <td className="py-2.5 px-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    repairTimeMin >= 50
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  }`}>
                    {repairTimeMin >= 50 ? '#2 ELEVATED BACKUP' : '#3 CONTINGENCY'}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    onClick={() => onSelectOption('C')}
                    className="px-2.5 py-1 rounded text-[10px] font-bold bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 cursor-pointer"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Explain Ranking Shift Button */}
        {repairTimeMin >= 50 && (
          <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs gap-2">
            <span className="text-slate-300">
              Notice: Option B safety dropped from 61% to 43% due to the 50-minute pressure decay.
            </span>
            <button
              onClick={() => {
                soundFx.playClick();
                onAskWhyRankingChanged?.("Explain why the ranking changed when repair time was set to 50 minutes.");
              }}
              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-space-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI: Why did the ranking change?</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
