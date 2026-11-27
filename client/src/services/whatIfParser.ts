/**
 * MissionMind — Natural Language What-If Parameter Parser
 * Extracts hypothetical parameters from astronaut voice/text queries
 * and maps them into deterministic simulation overrides.
 */

export interface ParsedWhatIf {
  hasWhatIf: boolean;
  overrides: {
    repairTimeMin?: number;
    leakRateMultiplier?: number;
    isolationDelayMin?: number;
  };
  detectedHypothesis: string | null;
  targetOptionId?: 'A' | 'B' | 'C';
}

export function parseWhatIfQuery(query: string): ParsedWhatIf {
  if (!query || typeof query !== 'string') {
    return { hasWhatIf: false, overrides: {}, detectedHypothesis: null };
  }

  const text = query.toLowerCase().trim();
  const overrides: {
    repairTimeMin?: number;
    leakRateMultiplier?: number;
    isolationDelayMin?: number;
  } = {};
  let detectedHypothesis: string | null = null;
  let targetOptionId: 'A' | 'B' | 'C' | undefined = undefined;

  // 1. Detect repair duration variations (e.g. "repair takes 50 minutes", "repair duration 45m", "patch takes 55 min")
  const repairMatch = text.match(/(?:repair|patch|fix|eva)\s*(?:takes?|takes? longer than|duration|is|at)?\s*(\d+)\s*(?:m|min|mins|minutes)?/i);
  if (repairMatch && repairMatch[1]) {
    const val = parseInt(repairMatch[1], 10);
    if (val >= 10 && val <= 120) {
      overrides.repairTimeMin = val;
      detectedHypothesis = `Option B repair duration adjusted to ${val} minutes`;
      targetOptionId = 'B';
    }
  }

  // Also check direct "50 min" or "50 minutes"
  if (!overrides.repairTimeMin && (text.includes("50 min") || text.includes("50 minutes"))) {
    overrides.repairTimeMin = 50;
    detectedHypothesis = "Option B repair duration extended to 50 minutes (complication)";
    targetOptionId = 'B';
  }

  // 2. Detect leak rate variations (e.g. "leak doubles", "leak rate 2x", "leak rate 1.5x", "secondary leak")
  if (text.includes("leak doubles") || text.includes("leak rate doubles") || text.includes("double the leak") || text.includes("2x leak")) {
    overrides.leakRateMultiplier = 2.0;
    detectedHypothesis = detectedHypothesis
      ? `${detectedHypothesis} & Outflow rate doubled (2.0x)`
      : "Hull breach outflow rate doubled (2.0x leak multiplier)";
  } else if (text.includes("leak triples") || text.includes("3x leak")) {
    overrides.leakRateMultiplier = 3.0;
    detectedHypothesis = detectedHypothesis
      ? `${detectedHypothesis} & Outflow rate tripled (3.0x)`
      : "Hull breach outflow rate tripled (3.0x leak multiplier)";
  } else {
    const leakMultMatch = text.match(/(?:leak\s*rate|outflow)\s*(?:is|at|of)?\s*(\d+(?:\.\d+)?)\s*x/i);
    if (leakMultMatch && leakMultMatch[1]) {
      const mult = parseFloat(leakMultMatch[1]);
      if (mult >= 0.2 && mult <= 5.0) {
        overrides.leakRateMultiplier = mult;
        detectedHypothesis = detectedHypothesis
          ? `${detectedHypothesis} & Outflow multiplier set to ${mult}x`
          : `Hull breach outflow rate adjusted to ${mult}x`;
      }
    }
  }

  // 3. Detect isolation delay variations (e.g. "isolation takes 8 minutes", "delayed isolation by 10m", "hatch seal delayed")
  const isolationMatch = text.match(/(?:isolate|isolation|hatch\s*seal)\s*(?:takes?|delayed\s*by|delay|is)?\s*(\d+)\s*(?:m|min|mins|minutes)?/i);
  if (isolationMatch && isolationMatch[1]) {
    const val = parseInt(isolationMatch[1], 10);
    if (val >= 1 && val <= 30) {
      overrides.isolationDelayMin = val;
      detectedHypothesis = detectedHypothesis
        ? `${detectedHypothesis} & Hatch isolation delay adjusted to ${val} minutes`
        : `Option A hatch isolation delay adjusted to ${val} minutes`;
      targetOptionId = 'A';
    }
  }

  const hasWhatIf = Object.keys(overrides).length > 0;
  return {
    hasWhatIf,
    overrides,
    detectedHypothesis,
    targetOptionId
  };
}
