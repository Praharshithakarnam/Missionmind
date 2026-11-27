import React from 'react';
import { Shield, Wrench, Rocket, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import type { ScenarioOption } from '../types';
import { soundFx } from '../services/audio';

interface ActionCardsProps {
  options: ScenarioOption[];
  selectedOptionId: 'A' | 'B' | 'C';
  onSelectOption: (optionId: 'A' | 'B' | 'C') => void;
  committedOptionId?: 'A' | 'B' | 'C' | null;
}

export const ActionCards: React.FC<ActionCardsProps> = ({
  options,
  selectedOptionId,
  onSelectOption,
  committedOptionId
}) => {
  const getOptionIcon = (id: string) => {
    switch (id) {
      case 'A':
        return <Shield className="w-5 h-5 text-cyan-400" />;
      case 'B':
        return <Wrench className="w-5 h-5 text-amber-400" />;
      case 'C':
        return <Rocket className="w-5 h-5 text-purple-400" />;
      default:
        return <Zap className="w-5 h-5 text-cyan-400" />;
    }
  };

  const getOptionBadgeColor = (id: string, isSelected: boolean) => {
    if (id === 'A') {
      return isSelected ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    }
    if (id === 'B') {
      return isSelected ? 'bg-amber-500/20 text-amber-300 border-amber-400' : 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
    return isSelected ? 'bg-purple-500/20 text-purple-300 border-purple-400' : 'bg-purple-500/10 text-purple-400 border-purple-500/30';
  };

  return (
    <div className="mt-6">
      {/* Step 3 Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
            STEP 3 — AVAILABLE EMERGENCY ACTIONS
          </span>
          <span className="text-xs font-mono text-slate-400">
            CHOOSE AN ACTION TO PROJECT ITS CONSEQUENCES
          </span>
        </div>
        <span className="text-xs font-mono text-cyan-400 flex items-center gap-1">
          <ArrowRight className="w-3.5 h-3.5" />
          SELECT OPTION BELOW TO SIMULATE FUTURE
        </span>
      </div>

      {/* 3 Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isCommitted = committedOptionId === option.id;

          return (
            <div
              key={option.id}
              onClick={() => {
                soundFx.playClick();
                onSelectOption(option.id);
              }}
              className={`relative cursor-pointer rounded-xl p-4 transition-all duration-300 flex flex-col justify-between border ${
                isSelected
                  ? 'bg-space-850/95 border-cyan-400 shadow-xl shadow-cyan-500/10 scale-[1.01]'
                  : 'bg-space-900/80 border-slate-800 hover:border-slate-700 hover:bg-space-850/60'
              }`}
            >
              {/* Active Selection Indicator Bar */}
              {isSelected && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-t-xl" />
              )}

              {/* Committed Badge */}
              {isCommitted && (
                <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono font-bold animate-pulse">
                  <CheckCircle2 className="w-3 h-3" />
                  COMMITTED
                </div>
              )}

              <div>
                {/* Option Identifier & Title */}
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-base border flex-shrink-0 ${
                    getOptionBadgeColor(option.id, isSelected)
                  }`}>
                    {option.id}
                  </div>
                  <div>
                    <h3 className="font-mono font-bold text-sm text-white uppercase tracking-wide">
                      {option.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      {option.tagline}
                    </p>
                  </div>
                </div>

                {/* Summary Description */}
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                  {option.summary}
                </p>

                {/* Key Metrics / Badges */}
                <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] font-mono">
                  <div className="bg-space-950/70 p-2 rounded border border-slate-800">
                    <span className="text-slate-400 block text-[9px] uppercase">CREW SAFETY SCORE</span>
                    <span className={`font-bold text-xs ${
                      option.crewSafetyScore >= 90 ? 'text-emerald-400' : option.crewSafetyScore >= 75 ? 'text-cyan-400' : 'text-amber-400'
                    }`}>
                      {option.crewSafetyScore}%
                    </span>
                  </div>
                  <div className="bg-space-950/70 p-2 rounded border border-slate-800">
                    <span className="text-slate-400 block text-[9px] uppercase">ACTION TIME</span>
                    <span className="font-bold text-xs text-white">
                      T+{option.actionTimeMin}m
                    </span>
                  </div>
                  <div className="bg-space-950/70 p-2 rounded border border-slate-800">
                    <span className="text-slate-400 block text-[9px] uppercase">CONFIDENCE</span>
                    <span className="font-bold text-xs text-cyan-300">
                      {option.confidence}
                    </span>
                  </div>
                  <div className="bg-space-950/70 p-2 rounded border border-slate-800">
                    <span className="text-slate-400 block text-[9px] uppercase">RISK RATING</span>
                    <span className={`font-bold text-xs ${
                      option.riskLevel.includes('LOW') ? 'text-emerald-400' : option.riskLevel.includes('MODERATE') ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {option.riskLevel.split(' - ')[0]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom selection button */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">
                  {isSelected ? 'CURRENTLY SIMULATING' : 'CLICK TO SIMULATE'}
                </span>
                <button
                  type="button"
                  className={`text-xs font-mono px-3 py-1.5 rounded transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-cyan-500 text-space-950 font-bold shadow-md shadow-cyan-500/30'
                      : 'bg-space-800 text-slate-300 hover:bg-space-700 hover:text-white'
                  }`}
                >
                  {getOptionIcon(option.id)}
                  <span>Future {option.id}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
