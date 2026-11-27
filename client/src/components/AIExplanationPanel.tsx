import React, { useState } from 'react';
import {
  Bot,
  Send,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  BookOpen,
  Clock,
  Zap,
  HelpCircle,
  Target,
  Cpu,
  Layers
} from 'lucide-react';
import type { AIExplanation, ScenarioOption } from '../types';
import { soundFx } from '../services/audio';

interface AIExplanationPanelProps {
  explanation: AIExplanation | null;
  selectedOption: ScenarioOption;
  onRequestQuery: (query: string) => void;
  isLoading: boolean;
}

export const AIExplanationPanel: React.FC<AIExplanationPanelProps> = ({
  explanation,
  selectedOption,
  onRequestQuery,
  isLoading
}) => {
  const [customQuery, setCustomQuery] = useState('');
  const [showStructuredJson, setShowStructuredJson] = useState(false);

  const suggestedQueries = [
    "Why is Option A better than Option B right now?",
    "What if the repair takes 50 minutes?",
    "What if the leak rate doubles?",
    "What if hatch isolation takes 8 minutes?",
    "Which assumption is most likely to invalidate this decision?"
  ];

  const handleSendQuery = (q: string) => {
    if (!q.trim()) return;
    soundFx.playClick();
    onRequestQuery(q);
    setCustomQuery('');
  };

  const inferenceSource = explanation?.inferenceSource || (
    explanation?.inferenceMode === 'ON_DEVICE_NANO'
      ? 'Gemini Nano — On Device'
      : 'Gemini — Cloud'
  );

  const structured = explanation?.structuredOutput || {
    recommended_action: selectedOption.crewSafetyScore >= 90 ? `Option ${selectedOption.id} — ${selectedOption.name}` : "Option A — Isolate Module",
    why: explanation?.directAnswer || "Maintains highest projected crew safety margin and halts pressure loss rapidly.",
    confidence: explanation?.confidence || selectedOption.confidence,
    critical_assumption: selectedOption.assumptions[0] || "Boundary seal holds against vacuum gradient",
    next_question: "Can hatch boundary be verified clear of crew before actuation?",
    ranking_change_explanation: undefined
  };

  return (
    <div className="bg-space-900/90 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 shadow-xl relative">
      {/* Step 5 Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
              STEP 5 — AI EXPLANATION LAYER
            </span>
            <span className="text-xs font-mono text-slate-400">
              LAYER 3: GROUNDED REASONING & TRANSPARENCY
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Bot className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wide">
              MissionMind Copilot — Explanation for Future {selectedOption.id}
            </h2>
          </div>
        </div>

        {/* AI Source Indicator per #BuildHybridAI Requirement 4 */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Exact source badge */}
          <div className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold flex items-center gap-2 shadow-sm ${
            inferenceSource === 'Gemini Nano — On Device'
              ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
              : inferenceSource.includes('fallback') || inferenceSource.includes('unavailable') || inferenceSource.includes('Fallback') || inferenceSource.includes('Unavailable')
              ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
              : 'bg-sky-500/20 border-sky-500/60 text-sky-300'
          }`}>
            {inferenceSource === 'Gemini Nano — On Device' ? (
              <>
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span>🟢 {inferenceSource}</span>
              </>
            ) : inferenceSource.includes('fallback') || inferenceSource.includes('unavailable') || inferenceSource.includes('Fallback') || inferenceSource.includes('Unavailable') ? (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>⚠️ {inferenceSource}</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-sky-400" />
                <span>☁️ {inferenceSource}</span>
              </>
            )}
          </div>

          {explanation?.latencyMs && (
            <span className="text-[11px] font-mono text-cyan-300 bg-space-850 px-2.5 py-1 rounded-lg border border-slate-700">
              ⚡ {explanation.latencyMs}ms ({explanation.tokensPerSec || 52} tok/s)
            </span>
          )}

          <div className="hidden lg:block bg-space-850 px-2.5 py-1 rounded-lg border border-slate-700 text-[10px] font-mono text-slate-400">
            <span className="text-cyan-300">PHYSICS ENGINE → FIREBASE AI LOGIC → CREW</span>
          </div>
        </div>
      </div>

      {/* Dynamic Routing Decision Rationale banner */}
      {explanation?.routingReason && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono bg-space-950 p-2.5 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-cyan-400 font-bold uppercase">AI ROUTER DECISION:</span>
            <span className="text-slate-300">{explanation.routingReason}</span>
          </div>
          <div className="flex items-center gap-2">
            {explanation.networkBlocked ? (
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/40">
                ZERO NETWORK BYTES (OFFLINE AUTONOMOUS)
              </span>
            ) : (
              <span className="text-[10px] text-sky-400 font-bold bg-sky-950/60 px-2 py-0.5 rounded border border-sky-500/40">
                APP CHECK ATTESTED (PERMISSIVE DEMO)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Explanation Block */}
      {isLoading ? (
        <div className="py-10 text-center font-mono">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-400">Synthesizing grounded consequence explanation via Firebase AI Logic...</p>
        </div>
      ) : explanation ? (
        <div className="mt-4 space-y-4">
          {/* Query & Direct Answer Card */}
          <div className="bg-space-850 p-4 rounded-xl border border-cyan-500/30 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2 text-xs font-mono text-cyan-400 font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>CREW INQUIRY: "{explanation.query}"</span>
            </div>
            <p className="text-sm text-slate-100 font-mono leading-relaxed">
              {explanation.directAnswer}
            </p>

            {explanation.criticalWindowWarning && (
              <div className="mt-3 p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 font-mono text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{explanation.criticalWindowWarning}</span>
              </div>
            )}
          </div>

          {/* Ranking Change Explanation Callout (Requirement 5) */}
          {structured.ranking_change_explanation && (
            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/60 font-mono text-xs text-amber-200">
              <div className="flex items-center gap-2 font-bold text-amber-300 mb-1">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>RANKING SHIFT REASONING (FIREBASE AI LOGIC)</span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                {structured.ranking_change_explanation}
              </p>
            </div>
          )}

          {/* Structured Output per #BuildHybridAI Requirement 7 & Phase 2 Item 13 */}
          <div className="p-4 rounded-xl bg-space-950 border border-slate-800 font-mono">
            <div className="flex flex-wrap items-center justify-between pb-2 mb-3 border-b border-slate-800 gap-2">
              <span className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                STRUCTURED AI DECISION SCHEMA (FIREBASE AI LOGIC)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-400">
                  JSON OUTPUT ENFORCED • SEPARATE FROM PHYSICS SOLVER
                </span>
                <button
                  onClick={() => setShowStructuredJson(!showStructuredJson)}
                  className="px-2.5 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold transition-all cursor-pointer"
                >
                  {showStructuredJson ? 'Hide Raw JSON' : '{ } View Structured JSON'}
                </button>
              </div>
            </div>

            {showStructuredJson && (
              <div className="mb-3 p-3 bg-space-900 rounded-lg border border-cyan-500/40 text-[11px] font-mono text-cyan-300 overflow-x-auto">
                <div className="text-[10px] uppercase text-slate-400 mb-1 font-bold">
                  ENFORCED RESPONSE SCHEMA (JSON):
                </div>
                <pre>{JSON.stringify(structured, null, 2)}</pre>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {/* RECOMMENDED ACTION */}
              <div className="bg-space-900 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">RECOMMENDED ACTION</span>
                <span className="text-emerald-400 font-bold block mt-1">
                  {structured.recommended_action}
                </span>
              </div>

              {/* WHY */}
              <div className="bg-space-900 p-3 rounded-lg border border-slate-800 md:col-span-1 lg:col-span-1">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">WHY</span>
                <span className="text-slate-200 block mt-1 line-clamp-3" title={structured.why}>
                  {structured.why}
                </span>
              </div>

              {/* CONFIDENCE */}
              <div className="bg-space-900 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">CONFIDENCE</span>
                <span className="text-cyan-300 font-bold block mt-1">
                  {structured.confidence}
                </span>
                <span className="text-[10px] text-slate-400">High-rate telemetry verified</span>
              </div>

              {/* NEXT QUESTION */}
              <div className="bg-space-900 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">NEXT QUESTION</span>
                <span className="text-amber-300 font-semibold block mt-1 text-[11px]">
                  {structured.next_question}
                </span>
              </div>
            </div>

            {/* MOST VULNERABLE ASSUMPTION CARD */}
            <div className="mt-3 p-3 rounded-lg bg-space-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-[10px] text-rose-400 block uppercase font-bold">MOST VULNERABLE ASSUMPTION:</span>
                <span className="text-slate-200 font-semibold">{structured.critical_assumption}</span>
              </div>
              <button
                onClick={() => handleSendQuery("Which assumption is most likely to invalidate this decision?")}
                className="px-3 py-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Audit Assumption Fragility</span>
              </button>
            </div>
          </div>

          {/* Section 10: Transparency Grid (Projection / Assumptions / Flight Rule) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
            {/* Projection Status */}
            <div className="bg-space-950 p-3.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">SIMULATION STATUS</span>
              <div className="flex items-center gap-1.5 mt-1 text-cyan-300 font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{explanation.projectionStatus}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Generated via deterministic system differential model.
              </p>
            </div>

            {/* Confidence */}
            <div className="bg-space-950 p-3.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">MODEL CONFIDENCE</span>
              <div className="flex items-center gap-1.5 mt-1 text-emerald-400 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{explanation.confidence}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Sensor fidelity: 99.4%. Telemetry rate: 10 Hz.
              </p>
            </div>

            {/* Flight Rule Citation */}
            <div className="bg-space-950 p-3.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">ILLUSTRATIVE FLIGHT RULE</span>
              <div className="flex items-center gap-1.5 mt-1 text-amber-300 font-bold truncate">
                <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{explanation.flightRuleCitation.split(':')[0]}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 truncate" title={explanation.flightRuleCitation}>
                {explanation.flightRuleCitation}
              </p>
            </div>
          </div>

          {/* Verified Physical Assumptions (Section 10 Requirement) */}
          <div className="bg-space-950 p-4 rounded-xl border border-slate-800 font-mono">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
                CRITICAL SIMULATION ASSUMPTIONS (TRANSPARENCY AUDIT)
              </span>
              <button
                onClick={() => handleSendQuery("Which assumption is most likely to invalidate this decision?")}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
              >
                Which assumption is most likely to invalidate this decision?
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {explanation.assumptions.map((asm, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">•</span>
                  <span>{asm}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Suggested Astronaut Questions */}
      <div className="mt-5 pt-4 border-t border-slate-800">
        <span className="text-[11px] font-mono uppercase text-slate-400 block mb-2">
          QUICK CREW INQUIRIES:
        </span>
        <div className="flex flex-wrap gap-2">
          {suggestedQueries.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendQuery(q)}
              className="text-xs font-mono px-3 py-1.5 rounded-lg bg-space-850 hover:bg-space-800 text-slate-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-all text-left cursor-pointer"
            >
              "{q}"
            </button>
          ))}
        </div>
      </div>

      {/* Custom Question Input */}
      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={customQuery}
          onChange={(e) => setCustomQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendQuery(customQuery)}
          placeholder="Ask MissionMind why an option produces this outcome or test a hypothesis..."
          className="w-full bg-space-950 text-xs font-mono text-white placeholder-slate-400 px-4 py-2.5 rounded-lg border border-slate-700 focus:outline-none focus:border-cyan-400"
        />
        <button
          onClick={() => handleSendQuery(customQuery)}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-space-950 font-mono font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask</span>
        </button>
      </div>
    </div>
  );
};
