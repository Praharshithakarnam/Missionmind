import React from 'react';
import { X, RefreshCw, CheckCircle2, Shield, AlertTriangle, Eye, Bot, UserCheck, Activity } from 'lucide-react';
import { soundFx } from '../services/audio';

interface MissionLoopModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MissionLoopModal: React.FC<MissionLoopModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const loopSteps = [
    { num: '01', title: 'EMERGENCY DETECTED', desc: 'Hardware sensors trip threshold alerts (pressure, power, thermal, life support).', icon: <AlertTriangle className="w-4 h-4 text-rose-400" /> },
    { num: '02', title: 'UNDERSTAND SITUATION', desc: 'Layer 1 Mission Intelligence parses telemetry into structured spacecraft state vectors.', icon: <Activity className="w-4 h-4 text-cyan-400" /> },
    { num: '03', title: 'AVAILABLE ACTIONS', desc: 'Action Manager enumerates approved contingency procedures (Option A, B, C).', icon: <Shield className="w-4 h-4 text-amber-400" /> },
    { num: '04', title: 'CONSEQUENCE SIMULATOR', desc: 'Layer 2 applies validated differential physics models to project state evolution.', icon: <Eye className="w-4 h-4 text-cyan-400" /> },
    { num: '05', title: 'PROJECTED FUTURES', desc: 'Outputs multi-variable time-series curves over 180m horizon with confidence corridors.', icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" /> },
    { num: '06', title: 'AI EXPLANATION (FIREBASE AI LOGIC)', desc: 'Layer 3 uses Firebase AI Logic hybrid inference (Gemini Nano on-device + Cloud fallback) to explain consequences.', icon: <Bot className="w-4 h-4 text-purple-400" /> },
    { num: '07', title: 'HUMAN DECISION', desc: 'Astronaut commander reviews futures and commits the authorized procedure.', icon: <UserCheck className="w-4 h-4 text-emerald-400" /> },
    { num: '08', title: 'CONTINUOUS MONITORING', desc: 'System streams real-time sensor convergence against the projected consequence model.', icon: <RefreshCw className="w-4 h-4 text-cyan-400" /> },
    { num: '09', title: 'CONDITIONS CHANGE? → RE-EVALUATE', desc: 'If sensors drift beyond tolerance, loop triggers immediate dynamic re-simulation.', icon: <AlertTriangle className="w-4 h-4 text-rose-400" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-space-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-space-900 border border-slate-700 max-w-4xl w-full rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh] font-mono">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                CORE SYSTEM ARCHITECTURE
              </span>
              <span className="text-xs text-slate-400">MISSIONMIND PARADIGM</span>
            </div>
            <h2 className="text-xl font-black text-white uppercase mt-1">
              The MissionMind Continuous Decision Loop
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              "Don't just tell the crew what to do. Show them what could happen next."
            </p>
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="p-2 rounded-lg bg-space-800 hover:bg-space-700 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Core Layers Architecture Box */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-space-850 border border-slate-800">
            <span className="text-[10px] text-cyan-400 font-bold block uppercase">LAYER 1 — MISSION INTELLIGENCE</span>
            <p className="text-slate-300 mt-1">
              Deterministic, model-driven state engine tracking telemetry, subsystems, and approved procedure options.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-space-850 border border-slate-800">
            <span className="text-[10px] text-amber-400 font-bold block uppercase">LAYER 2 — CONSEQUENCE SIMULATOR</span>
            <p className="text-slate-300 mt-1">
              Differential physics models taking [Current State + Chosen Action + Environmental Assumptions] → Projected Future.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-space-850 border border-slate-800">
            <span className="text-[10px] text-amber-400 font-bold block uppercase">LAYER 3 — FIREBASE HYBRID AI</span>
            <p className="text-slate-300 mt-1">
              Firebase AI Logic: on-device Gemini Nano (Chrome built-in) (offline blackout resilience) + Cloud Gemini 2.5 Flash Lite fallback. Explains trade-offs without hallucinating physics.
            </p>
          </div>
        </div>

        {/* Flowchart Steps */}
        <div className="mt-6">
          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-3 font-bold">
            THE 9-STAGE RE-EVALUATION LOOP:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {loopSteps.map((step) => (
              <div key={step.num} className="p-3.5 rounded-lg bg-space-950 border border-slate-800/80 hover:border-cyan-500/40 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-cyan-400 font-bold">STAGE {step.num}</span>
                    {step.icon}
                  </div>
                  <h4 className="text-xs font-bold text-white uppercase">{step.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Closing rule footer */}
        <div className="mt-6 p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-cyan-300 leading-relaxed">
          <strong>Fundamental Principle:</strong> In spaceflight emergencies, telemetry alone is backward-looking, and checklists tell how to execute an action. MissionMind provides the missing foresight: projecting the multi-dimensional consequence envelope for each action before execution.
        </div>
      </div>
    </div>
  );
};
