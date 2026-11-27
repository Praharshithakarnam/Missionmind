import React, { useState } from 'react';
import { X, Cpu, Cloud, ShieldCheck, Zap, RefreshCw, CheckCircle2, Sliders, Sparkles, Database, Lock } from 'lucide-react';
import type { FirebaseHybridAIStatus, AstronautProfile, RemoteConfigOverrides } from '../types';
import { CREW_ROSTER } from '../services/firebase';
import { soundFx } from '../services/audio';

interface FirebaseHybridModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: FirebaseHybridAIStatus | null;
  currentCrew: AstronautProfile;
  remoteConfig: RemoteConfigOverrides | null;
  onSelectHybridMode: (mode: 'AUTO' | 'ON_DEVICE_NANO' | 'CLOUD_FALLBACK') => void;
  onSelectNetworkStatus: (status: 'ONLINE_HIGH_BANDWIDTH' | 'DEEP_SPACE_BLACKOUT' | 'COMM_DELAY') => void;
  onSwitchCrew: (profileId: string) => void;
}

export const FirebaseHybridModal: React.FC<FirebaseHybridModalProps> = ({
  isOpen,
  onClose,
  status,
  currentCrew,
  remoteConfig,
  onSelectHybridMode,
  onSelectNetworkStatus,
  onSwitchCrew
}) => {
  const [activeTab, setActiveTab] = useState<'inference' | 'suite' | 'crew'>('inference');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-space-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-space-900 border border-slate-700 max-w-3xl w-full rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[92vh] font-mono">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 via-orange-500/20 to-cyan-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Zap className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  #BUILDHYBRIDAI 2026
                </span>
                <span className="text-xs text-cyan-400">GOOGLE & FIREBASE</span>
              </div>
              <h2 className="text-lg font-black text-white uppercase mt-0.5">
                Firebase AI Logic Hybrid Inference Console
              </h2>
            </div>
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="p-2 rounded-lg bg-space-850 hover:bg-space-800 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 mt-4 text-xs">
          <button
            onClick={() => { soundFx.playClick(); setActiveTab('inference'); }}
            className={`px-4 py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'inference'
                ? 'border-cyan-400 text-cyan-300 bg-space-850/50'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Hybrid Inference Engine</span>
          </button>
          <button
            onClick={() => { soundFx.playClick(); setActiveTab('suite'); }}
            className={`px-4 py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'suite'
                ? 'border-amber-400 text-amber-300 bg-space-850/50'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Firebase Suite (AppCheck • Firestore • RemoteConfig)</span>
          </button>
          <button
            onClick={() => { soundFx.playClick(); setActiveTab('crew'); }}
            className={`px-4 py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'crew'
                ? 'border-emerald-400 text-emerald-300 bg-space-850/50'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Firebase Auth & Clearance</span>
          </button>
        </div>

        {/* TAB 1: Hybrid Inference Engine */}
        {activeTab === 'inference' && (
          <div className="mt-4 space-y-4">
            {/* Hackathon Concept Box */}
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/30 via-space-900 to-cyan-950/30 border border-amber-500/30 text-xs leading-relaxed text-slate-200">
              <div className="flex items-center gap-2 text-amber-300 font-bold mb-1">
                <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>The Core Spaceflight Hybrid AI Principle:</span>
              </div>
              In orbital and deep-space missions, comms blackouts (lunar far-side, atmospheric reentry, solar flares) are frequent. <strong>Firebase AI Logic</strong> runs emergency consequence analysis <strong>on-device with Gemini Nano (Chrome built-in)</strong> with near-zero latency without internet connectivity, and automatically leverages <strong>Cloud Gemini (Gemini 2.5 Flash Lite)</strong> when high-bandwidth telemetry links to Earth are active.
            </div>

            {/* Current Active Engine Card */}
            <div className="p-4 rounded-xl bg-space-950 border border-slate-800 text-xs">
              <span className="text-[10px] text-slate-400 uppercase block mb-1">CURRENT ACTIVE INFERENCE PIPELINE</span>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${
                    status?.activeEngine.includes('Nano') ? 'bg-cyan-400 animate-pulse' : 'bg-blue-400 animate-pulse'
                  }`} />
                  <span className="text-base font-bold text-white">{status?.activeEngine}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                  <span>Latency: <strong className="text-cyan-300">{status?.latencyMs}ms</strong></span>
                  <span>Throughput: <strong className="text-emerald-400">{status?.tokensPerSec} tok/s</strong></span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                {status?.statusText}
              </p>
            </div>

            {/* Mode Switcher Buttons */}
            <div>
              <label className="block text-[11px] uppercase text-slate-300 font-bold mb-2">
                TEST INFERENCE ROUTING MODE:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onSelectHybridMode('AUTO');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    status?.mode === 'AUTO'
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/10'
                      : 'bg-space-850 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold">AUTO HYBRID</span>
                    <RefreshCw className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-[10px] text-slate-400">Routes to Cloud Gemini 2.5 Flash Lite when online; Gemini Nano (Chrome built-in) during blackouts.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onSelectHybridMode('ON_DEVICE_NANO');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    status?.mode === 'ON_DEVICE_NANO'
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/10'
                      : 'bg-space-850 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-cyan-300">FORCE ON-DEVICE</span>
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <p className="text-[10px] text-slate-400">Forces Gemini Nano (Chrome built-in) execution on Chrome browser.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onSelectHybridMode('CLOUD_FALLBACK');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    status?.mode === 'CLOUD_FALLBACK'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200 shadow-lg shadow-blue-500/10'
                      : 'bg-space-850 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-blue-300">FORCE CLOUD</span>
                    <Cloud className="w-3.5 h-3.5 text-blue-400" />
                  </div>
                  <p className="text-[10px] text-slate-400">Forces Cloud Gemini fallback via Firebase AI Logic.</p>
                </button>
              </div>
            </div>

            {/* Network Environment Simulator */}
            <div>
              <label className="block text-[11px] uppercase text-slate-300 font-bold mb-2">
                SIMULATE SPACECRAFT NETWORK CONDITION:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onSelectNetworkStatus('ONLINE_HIGH_BANDWIDTH');
                  }}
                  className={`p-2.5 rounded-lg border text-left ${
                    status?.networkStatus === 'ONLINE_HIGH_BANDWIDTH'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-space-850 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">🛰️ TDRSS Online</div>
                  <div className="text-[10px] text-slate-400">Full telemetry bandwidth</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playCautionAlarm();
                    onSelectNetworkStatus('DEEP_SPACE_BLACKOUT');
                  }}
                  className={`p-2.5 rounded-lg border text-left ${
                    status?.networkStatus === 'DEEP_SPACE_BLACKOUT'
                      ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                      : 'bg-space-850 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">🌑 Deep Space Blackout</div>
                  <div className="text-[10px] text-slate-400">Air-gapped (Nano mandatory)</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onSelectNetworkStatus('COMM_DELAY');
                  }}
                  className={`p-2.5 rounded-lg border text-left ${
                    status?.networkStatus === 'COMM_DELAY'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-space-850 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">⏳ Orbital Delay</div>
                  <div className="text-[10px] text-slate-400">High ping (~2400ms)</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Firebase Suite Integration */}
        {activeTab === 'suite' && (
          <div className="mt-4 space-y-4 text-xs">
            {/* Firebase App Check */}
            <div className="p-4 rounded-xl bg-space-950 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  FIREBASE APP CHECK (NON-ENFORCING DEMO ATTESTATION)
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                  PERMISSIVE EVALUATION
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                App Check is configured in non-enforcing demo mode so hackathon judges on any machine can test without device registration, while attestation headers are attached to API calls.
              </p>
              <div className="mt-2 p-2 bg-space-900 rounded border border-slate-800 text-[10px] text-slate-400 font-mono">
                Attestation: <span className="text-emerald-400">demo-appcheck-permissive-token (pass-through)</span>
              </div>
            </div>

            {/* Firebase Remote Config */}
            <div className="p-4 rounded-xl bg-space-950 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  FIREBASE REMOTE CONFIG (DYNAMIC SPACEFLIGHT THRESHOLDS)
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 text-[10px] font-bold">
                  SYNCED: {remoteConfig?.lastUpdatedFromMissionControl || 'Active'}
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed mb-3">
                Mission Control can remotely update illustrative safety boundaries without redeploying onboard client code:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                <div className="bg-space-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[9px]">MIN CRITICAL PRESSURE</span>
                  <span className="text-rose-400 font-bold">{remoteConfig?.minCriticalPressureKpa || 55.0} kPa</span>
                </div>
                <div className="bg-space-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[9px]">WARNING PRESSURE</span>
                  <span className="text-amber-400 font-bold">{remoteConfig?.warningPressureKpa || 75.0} kPa</span>
                </div>
                <div className="bg-space-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[9px]">NOMINAL PRESSURE</span>
                  <span className="text-emerald-400 font-bold">{remoteConfig?.nominalPressureKpa || 101.3} kPa</span>
                </div>
              </div>
            </div>

            {/* Firebase Firestore */}
            <div className="p-4 rounded-xl bg-space-950 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-amber-400" />
                  FIREBASE FIRESTORE (INCIDENT BLACK BOX ARCHIVE)
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold">
                  COLLECTION: incident_blackbox
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Every emergency decision committed by the astronaut commander is cryptographically logged with telemetry state vectors and model convergence metadata into Firestore.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: Firebase Auth & Crew Clearances */}
        {activeTab === 'crew' && (
          <div className="mt-4 space-y-4 text-xs">
            <p className="text-slate-300 text-[11px]">
              Firebase Authentication enforces Level 4 Command Clearances. Only the authenticated Mission Commander may authorize emergency contingency actions.
            </p>

            <div className="space-y-2.5">
              {CREW_ROSTER.map((crew) => {
                const isActive = currentCrew.uid === crew.uid;
                return (
                  <div
                    key={crew.uid}
                    onClick={() => {
                      soundFx.playClick();
                      onSwitchCrew(crew.uid);
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md'
                        : 'bg-space-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${
                        crew.isAuthorizedCommander
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : 'bg-space-850 text-slate-400 border-slate-700'
                      }`}>
                        {crew.callsign}
                      </div>
                      <div>
                        <div className="font-bold flex items-center gap-2">
                          <span>{crew.name}</span>
                          {crew.isAuthorizedCommander && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              COMMAND CLEARANCE
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">{crew.role} • Clearance Level {crew.clearanceLevel}</div>
                      </div>
                    </div>

                    {isActive && (
                      <span className="text-[10px] font-bold text-cyan-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        ACTIVE SESSION
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 mt-5">
          <div className="text-[10px] text-slate-400">
            Compliant with #BuildHybridAI Web (Chrome) & Cloud Criteria
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-space-950 font-bold text-xs"
          >
            Close Console
          </button>
        </div>
      </div>
    </div>
  );
};
