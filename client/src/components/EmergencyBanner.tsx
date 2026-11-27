import React from 'react';
import { AlertOctagon, MapPin, Gauge } from 'lucide-react';
import type { Scenario } from '../types';

interface EmergencyBannerProps {
  scenario: Scenario;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({ scenario }) => {
  const isCritical = scenario.severity === 'CRITICAL';

  return (
    <div className={`relative overflow-hidden rounded-xl border p-4 sm:p-5 transition-all ${
      isCritical 
        ? 'bg-rose-950/30 border-rose-600/50 shadow-lg shadow-rose-950/50' 
        : 'bg-amber-950/30 border-amber-500/50 shadow-lg shadow-amber-950/40'
    }`}>
      {/* Top Warning Ribbon */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent animate-pulse" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Step 1 indicator & Emergency Title */}
        <div className="flex items-start gap-3.5">
          <div className={`p-2.5 rounded-lg border flex-shrink-0 animate-pulse ${
            isCritical
              ? 'bg-rose-500/20 border-rose-500 text-rose-400'
              : 'bg-amber-500/20 border-amber-500 text-amber-400'
          }`}>
            <AlertOctagon className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold">
                STEP 1 — EMERGENCY DETECTED
              </span>
              <span className="text-xs font-mono text-slate-400">
                AUTO-TRIP PROTOCOL 07-B
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-mono tracking-wide text-white mt-1 uppercase flex items-center gap-2">
              <span>⚠</span>
              <span>{scenario.name}</span>
            </h1>
            <p className="text-sm text-slate-300 mt-0.5">
              {scenario.description}
            </p>
          </div>
        </div>

        {/* Right: Subsystem & Severity Metadata */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          {/* Location Badge */}
          <div className="bg-space-900/80 px-3.5 py-2 rounded-lg border border-slate-700/60 font-mono">
            <span className="text-[10px] text-slate-400 flex items-center gap-1 uppercase">
              <MapPin className="w-3 h-3 text-cyan-400" />
              LOCATION
            </span>
            <span className="text-xs text-slate-200 font-semibold truncate block mt-0.5">
              {scenario.location}
            </span>
          </div>

          {/* Subsystem Badge */}
          <div className="bg-space-900/80 px-3.5 py-2 rounded-lg border border-slate-700/60 font-mono">
            <span className="text-[10px] text-slate-400 flex items-center gap-1 uppercase">
              <Gauge className="w-3 h-3 text-cyan-400" />
              SYSTEM
            </span>
            <span className="text-xs text-cyan-300 font-semibold truncate block mt-0.5">
              {scenario.system}
            </span>
          </div>

          {/* Severity Tag */}
          <div className={`px-4 py-2 rounded-lg border font-mono text-center flex flex-col justify-center ${
            isCritical
              ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-sm shadow-rose-500/20'
              : 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm shadow-amber-500/20'
          }`}>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300">
              SEVERITY
            </span>
            <span className="text-sm font-black tracking-widest uppercase animate-pulse">
              {scenario.severity}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
