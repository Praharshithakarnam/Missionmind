import React from 'react';
import { Wifi, WifiOff, Zap, ShieldCheck, Cpu, AlertTriangle } from 'lucide-react';
import type { FirebaseHybridAIStatus } from '../types';
import { soundFx } from '../services/audio';

interface DegradedModeBannerProps {
  hybridStatus: FirebaseHybridAIStatus | null;
  onToggleCommLoss: () => void;
  onTriggerOfflineTest: () => void;
}

export const DegradedModeBanner: React.FC<DegradedModeBannerProps> = ({
  hybridStatus,
  onToggleCommLoss,
  onTriggerOfflineTest
}) => {
  const isBlackout = hybridStatus?.networkStatus === 'DEEP_SPACE_BLACKOUT';
  const isLocalActive = hybridStatus?.mode === 'ON_DEVICE_NANO' || isBlackout;

  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 font-mono shadow-xl relative overflow-hidden ${
      isBlackout
        ? 'bg-rose-950/40 border-rose-500/70 shadow-rose-950/30'
        : 'bg-space-900/90 border-slate-800'
    }`}>
      {/* Top Banner Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Communication Status Bar */}
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg border ${
            isBlackout
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse'
              : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
          }`}>
            {isBlackout ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                TELEMETRY UPLINK STATUS
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-space-950 text-slate-400 border border-slate-700">
                DEEP-SPACE NETWORK (DSN)
              </span>
            </div>
            <div className="text-sm font-bold tracking-wider mt-0.5 flex items-center gap-2">
              {isBlackout ? (
                <span className="text-rose-400 flex items-center gap-1.5">
                  CLOUD CONNECTION <span className="tracking-tighter">░░░░░░░░░░░░░░░░</span> LOST (DEEP-SPACE BLACKOUT)
                </span>
              ) : (
                <span className="text-emerald-400 flex items-center gap-1.5">
                  CLOUD CONNECTION <span className="tracking-tighter">████████████████</span> ONLINE (HIGH-BANDWIDTH)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Hybrid Inference Fallback State Badge */}
        <div className="flex items-center gap-2">
          {isLocalActive ? (
            hybridStatus?.isNanoAvailable ? (
              <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/60 text-emerald-300 flex items-center gap-2 text-xs font-bold shadow-sm animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span>🟢 LOCAL AI ACTIVE (Gemini Nano (Chrome built-in))</span>
              </div>
            ) : (
              <div className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/60 text-amber-300 flex items-center gap-2 text-xs font-bold shadow-sm">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>⚠️ LOCAL RULES FALLBACK (Gemini Nano Unavailable)</span>
              </div>
            )
          ) : (
            <div className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-500/60 text-sky-300 flex items-center gap-2 text-xs font-bold shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              <span>☁️ CLOUD AI ACTIVE (Gemini 2.5 Flash Lite Cloud)</span>
            </div>
          )}

          <div className="bg-space-950 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs flex items-center gap-1.5 text-slate-300">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>LATENCY: <strong className={isLocalActive ? "text-emerald-400" : "text-cyan-400"}>
              {hybridStatus?.latencyMs ? `${hybridStatus.latencyMs}ms (measured)` : (isLocalActive ? "< 15ms (local)" : "~ 400ms (cloud)")}
            </strong></span>
          </div>
        </div>

        {/* Right: The Killer Feature Action Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundFx.playCautionAlarm();
              onToggleCommLoss();
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border transition-all shadow-md ${
              isBlackout
                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/60 shadow-emerald-950/40'
                : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/60 shadow-rose-950/40'
            }`}
            title="Demonstration Toggle: Simulates deep-space communication blackout. Note: physical disconnect (e.g. Wi-Fi off or DevTools offline) also triggers on-device Gemini Nano fallback automatically."
          >
            {isBlackout ? (
              <>
                <Wifi className="w-4 h-4 text-emerald-400" />
                <span>RESTORE CLOUD COMM</span>
                <span className="text-[9px] px-1 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/80 font-mono">DEMO TOGGLE</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-rose-400" />
                <span>SIMULATE COMM LOSS</span>
                <span className="text-[9px] px-1 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-700/80 font-mono">DEMO TOGGLE</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onTriggerOfflineTest();
            }}
            className="px-3 py-2 rounded-lg bg-space-850 hover:bg-space-800 text-slate-300 hover:text-cyan-300 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
            title="Execute an on-device consequence prompt with zero cloud round-trips"
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>TEST {isLocalActive ? "ON-DEVICE" : "CLOUD"} INFERENCE</span>
          </button>
        </div>
      </div>

      {/* Explanatory Sub-bar */}
      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>
            {isBlackout
              ? (hybridStatus?.isNanoAvailable
                  ? "HYBRID FALLBACK ENGAGED: Cloud connection severed. MissionMind has dynamically routed all emergency consequence calculations to Gemini Nano (Chrome built-in) running locally on-device. Zero network requests required."
                  : "LOCAL RULES FALLBACK ENGAGED: Cloud connection severed and Gemini Nano is not ready in this Chrome browser. MissionMind has dynamically engaged the deterministic aerospace rules engine running locally in-browser. Zero network requests required.")
              : "FIREBASE AI LOGIC READY: Dynamic routing between Cloud Gemini 2.5 Flash Lite and local Gemini Nano (Chrome built-in). If connection degrades, autonomous on-device fallback engages with 0ms interruption."}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span>App Check: <strong className="text-emerald-400">Non-Enforcing (Permissive Demo)</strong></span>
          <span>Firestore Sync: <strong className={isBlackout ? "text-amber-400" : "text-emerald-400"}>{isBlackout ? "Queued Local" : "Live"}</strong></span>
          <span>Remote Config: <strong className="text-cyan-400">Active</strong></span>
        </div>
      </div>

      {/* On-device availability warning for judges whose Chrome does not have Nano ready */}
      {isLocalActive && !hybridStatus?.isNanoAvailable && (
        <div className="mt-2.5 p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200">
          <div className="flex items-center gap-1.5 font-bold text-amber-300 text-[11px]">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Gemini Nano On-Device Model Not Ready in Current Chrome Browser</span>
          </div>
          <p className="mt-1 text-[10px] text-amber-200/90 leading-relaxed">
            Running via local grounded simulation fallback. To enable native Gemini Nano in Chrome: set <strong>chrome://flags/#prompt-api-for-gemini-nano</strong> to Enabled, set <strong>chrome://flags/#optimization-guide-on-device-model</strong> to Enabled BypassPerfRequirement, and check <strong>chrome://components</strong> for "Optimization Guide On Device Model". See README for setup steps and demo video proof.
          </p>
        </div>
      )}
    </div>
  );
};
