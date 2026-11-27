import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, RefreshCw, Cpu, Activity, AlertTriangle, Zap, ShieldCheck } from 'lucide-react';
import type { Scenario, FirebaseHybridAIStatus, AstronautProfile } from '../types';
import { soundFx } from '../services/audio';

interface NavbarProps {
  scenarios: Scenario[];
  activeScenario: Scenario;
  onSelectScenario: (scenarioId: string) => void;
  onOpenLoopModal: () => void;
  onOpenFirebaseModal: () => void;
  hybridStatus: FirebaseHybridAIStatus | null;
  currentCrew: AstronautProfile;
  monitoringActive: boolean;
  hasAlert: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  scenarios,
  activeScenario,
  onSelectScenario,
  onOpenLoopModal,
  onOpenFirebaseModal,
  hybridStatus,
  currentCrew,
  monitoringActive,
  hasAlert
}) => {
  const [met, setMet] = useState('042:18:24');
  const [isMuted, setIsMuted] = useState(soundFx.getMuted());

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      const secs = String(now.getUTCSeconds()).padStart(2, '0');
      setMet(`042:${hours}:${mins}:${secs}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleSound = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
  };

  return (
    <header className="sticky top-0 z-50 bg-space-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Left Brand */}
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/40 text-cyan-400 shadow-lg shadow-cyan-500/10">
            <Cpu className="w-5 h-5 animate-pulse" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-wider text-white font-mono uppercase">
                Mission<span className="text-cyan-400">Mind</span>
              </span>
              <span className="text-[10px] tracking-widest font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                ECLSS-AI v2.4
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono tracking-tight">
              See the consequences. Make the decision.
            </p>
          </div>
        </div>

        {/* Center: Mission Scenario Switcher */}
        <div className="flex items-center gap-2 bg-space-850 p-1 rounded-lg border border-slate-700/60">
          <span className="text-xs font-mono text-slate-400 px-2 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            SCENARIO:
          </span>
          <select
            value={activeScenario.id}
            onChange={(e) => {
              soundFx.playClick();
              onSelectScenario(e.target.value);
            }}
            className="bg-space-900 text-xs font-mono text-cyan-300 font-medium px-3 py-1.5 rounded border border-slate-700 focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            {scenarios.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.severity === 'CRITICAL' ? '🚨 ' : '⚠️ '}
                {sc.name} ({sc.shortName})
              </option>
            ))}
          </select>
        </div>

        {/* Right Status Badges & Controls */}
        <div className="flex items-center space-x-3 font-mono text-xs">
          {/* Active Monitoring Beacon */}
          {monitoringActive && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>MONITORING ACTIVE</span>
            </div>
          )}

          {hasAlert && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-bounce">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>RE-SIMULATION TRIGGERED</span>
            </div>
          )}

          {/* Mission Elapsed Time */}
          <div className="hidden md:flex flex-col items-end px-3 py-1 bg-space-800/80 rounded border border-slate-700/50">
            <span className="text-[10px] text-slate-400">MET (MISSION TIME)</span>
            <span className="text-cyan-400 font-bold tracking-widest">{met}</span>
          </div>

          {/* Firebase AI Logic Hybrid Inference Console Button */}
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenFirebaseModal();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-xs ${
              hybridStatus?.activeEngine.includes('Nano')
                ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10'
                : 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border-blue-500/40 shadow-sm shadow-blue-500/10'
            }`}
            title="Configure Firebase AI Logic Hybrid Inference"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-bold">Firebase Hybrid AI</span>
            <span className="hidden xl:inline text-[10px] text-slate-300">
              ({hybridStatus?.activeEngine.includes('Nano') 
                ? (hybridStatus?.isNanoAvailable ? '⚡ Nano (Chrome built-in)' : '⚠️ Local Rules Fallback') 
                : (hybridStatus?.activeEngine.includes('fallback') || hybridStatus?.activeEngine.includes('Fallback'))
                ? '⚠️ Local Rules Fallback'
                : '☁️ Cloud (2.5 Flash Lite)'})
            </span>
          </button>

          {/* Crew Auth Badge */}
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenFirebaseModal();
            }}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-space-850 hover:bg-space-800 border border-slate-700/80 text-[11px] text-slate-300 transition-all"
            title="Authenticated Crew Session (Firebase Auth)"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-white">{currentCrew.callsign}</span>
            <span className="text-[10px] text-slate-400">L{currentCrew.clearanceLevel}</span>
          </button>

          {/* The MissionMind Loop Diagram Button */}
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenLoopModal();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-space-800 hover:bg-space-700 text-slate-200 border border-slate-700 hover:border-cyan-500/50 transition-all text-xs"
            title="Inspect The MissionMind Loop Architecture"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Decision Loop</span>
          </button>

          {/* Audio Synthesizer Toggle */}
          <button
            onClick={handleToggleSound}
            className={`p-2 rounded border transition-all ${
              !isMuted
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-space-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title={isMuted ? 'Unmute Space Audio' : 'Mute Space Audio'}
          >
            {!isMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
