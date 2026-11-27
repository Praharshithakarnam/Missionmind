/**
 * MissionMind Consequence Simulation Engine
 * High-fidelity deterministic multi-variable projection
 */

import { SCENARIOS } from './scenarios.js';

export function runSimulation(scenarioId, optionId, overrides = {}) {
  const scenario = SCENARIOS.find(s => s.id === scenarioId) || SCENARIOS[0];
  const option = scenario.options.find(o => o.id === optionId) || scenario.options[0];

  const timeHorizonMin = overrides.timeHorizonMin || 180; // 0 to 180 minutes projection
  const stepMin = overrides.stepMin || 3; // 3-minute steps = 61 data points
  const pointsCount = Math.floor(timeHorizonMin / stepMin) + 1;

  // Dynamic what-if parameters
  const repairTimeMin = overrides.repairTimeMin !== undefined ? overrides.repairTimeMin : 35;
  const isolationDelayMin = overrides.isolationDelayMin !== undefined ? overrides.isolationDelayMin : 4;
  const leakMult = overrides.leakRateMultiplier !== undefined ? overrides.leakRateMultiplier : 1.0;
  const nominalLeakRate = 0.44 * leakMult;

  const points = [];
  const initialValue = scenario.primaryMetric.initial;
  const initialSecondary = scenario.secondaryMetric.initial;

  // Custom simulation curves based on scenario and option
  for (let i = 0; i < pointsCount; i++) {
    const t = i * stepMin;
    let primaryVal = initialValue;
    let secondaryVal = initialSecondary;
    let crewSafetyIndex = 50;
    let statusLabel = 'ACTIVE';

    if (scenario.id === 'pressure-loss') {
      // Primary: Cabin Pressure (kPa), Secondary: O2 (kPa)
      if (option.id === 'A') {
        // Isolate module at isolationDelayMin, Repress at T+12m
        if (t <= isolationDelayMin) {
          primaryVal = initialValue - (0.45 * leakMult) * t;
        } else if (t <= 12) {
          // Module isolated, leak stopped, stabilizing
          primaryVal = initialValue - (0.45 * leakMult * isolationDelayMin) - 0.05 * (t - isolationDelayMin);
        } else {
          // Repressurization kicks in
          const repressTime = t - 12;
          primaryVal = 58.5 + (88.0 - 58.5) * (1 - Math.exp(-repressTime / 24));
        }
        secondaryVal = (primaryVal * 0.21).toFixed(1);
        crewSafetyIndex = Math.min(95, Math.round(58 + (t / timeHorizonMin) * 37));
        statusLabel = t < 12 ? 'ISOLATING' : t < 30 ? 'REPRESSURIZING' : 'STABILIZED';
      } else if (option.id === 'B') {
        // Attempt repair: Pressure decays until repairTimeMin
        if (t <= repairTimeMin) {
          primaryVal = Math.max(20.0, initialValue - nominalLeakRate * t);
        } else {
          const repairTime = t - repairTimeMin;
          const valleyPressure = Math.max(20.0, initialValue - nominalLeakRate * repairTimeMin);
          // Patch sealed, slow repress
          primaryVal = valleyPressure + (74.0 - valleyPressure) * (1 - Math.exp(-repairTime / 35));
        }
        secondaryVal = (primaryVal * 0.20).toFixed(1);

        // Calculate dynamic safety score based on repair time and valley pressure
        if (repairTimeMin >= 45) {
          crewSafetyIndex = t < repairTimeMin ? Math.max(25, Math.round(45 - t * 0.4)) : Math.min(50, Math.round(30 + (t - repairTimeMin) * 0.25));
        } else {
          crewSafetyIndex = t < repairTimeMin ? Math.max(35, Math.round(55 - t * 0.5)) : Math.min(82, Math.round(38 + (t - repairTimeMin) * 0.35));
        }
        statusLabel = t < 15 ? 'CREW DONNING SUITS' : t < repairTimeMin ? 'ACTIVE HULL REPAIR' : 'PATCH APPLIED / RECOVERING';
      } else {
        // Option C: Emergency Return
        // Station pressure continues to vent down to 18 kPa
        primaryVal = Math.max(18.0, initialValue * Math.exp(-t / 38));
        // But crew is sealed in CRV capsule (Capsule pressure = 101.3 kPa)
        secondaryVal = t >= 30 ? 21.0 : (primaryVal * 0.21).toFixed(1);
        crewSafetyIndex = t < 25 ? 65 : t < 45 ? 82 : 88;
        statusLabel = t < 25 ? 'CRV INGRESS' : t < 60 ? 'UNDOCK & SEPARATION' : 'DEORBIT TRAJECTORY';
      }
    } else if (scenario.id === 'power-failure') {
      // Primary: Available Power (kW), Secondary: Battery SOC (%)
      if (option.id === 'A') {
        // Load Shedding
        primaryVal = t < 4 ? initialValue : 32.5;
        secondaryVal = Math.max(48, initialSecondary - (t * 0.12));
        crewSafetyIndex = 95;
        statusLabel = t < 4 ? 'SHEDDING LOADS' : 'OPTIMIZED LOW-DRAW';
      } else if (option.id === 'B') {
        // Cross-tie
        if (t < 20) {
          primaryVal = initialValue;
          secondaryVal = Math.max(25, initialSecondary - (t * 0.8));
        } else {
          primaryVal = 34.0;
          secondaryVal = Math.min(85, 42 + (t - 20) * 0.25);
        }
        crewSafetyIndex = t < 20 ? 55 : 82;
        statusLabel = t < 20 ? 'CROSS-TIE JUMPER SETUP' : 'DUAL BUS SYNCHRONIZED';
      } else {
        // Aux fuel cell
        primaryVal = t < 12 ? initialValue : 37.0;
        secondaryVal = initialSecondary + Math.min(30, t * 0.2);
        crewSafetyIndex = 89;
        statusLabel = t < 12 ? 'CRYOGENIC PURGE' : 'FUEL CELL ONLINE';
      }
    } else if (scenario.id === 'thermal-runaway') {
      // Primary: Temp (°C), Secondary: Loop Capacity (%)
      if (option.id === 'A') {
        // Loop cross-connect
        if (t < 8) primaryVal = initialValue + 0.38 * t;
        else primaryVal = Math.max(22.8, 32.8 - (t - 8) * 0.18);
        secondaryVal = t < 8 ? initialSecondary : 70;
        crewSafetyIndex = t < 15 ? 70 : 92;
        statusLabel = t < 8 ? 'VALVE ACTUATION' : 'LOOP A OVERPRESSURE COOLING';
      } else if (option.id === 'B') {
        // Attitude maneuver
        primaryVal = initialValue + (t < 40 ? 0.14 * t : 5.6 - (t - 40) * 0.06);
        secondaryVal = 25;
        crewSafetyIndex = 78;
        statusLabel = t < 15 ? 'RCS MANEUVER' : 'PASSIVE RADIATION PROFILE';
      } else {
        // Rack power-down
        primaryVal = Math.max(22.0, initialValue - t * 0.25);
        secondaryVal = 30;
        crewSafetyIndex = 88;
        statusLabel = t < 5 ? 'AVIONICS STANDBY' : 'HEAT MINIMIZATION MODE';
      }
    } else {
      // Oxygen / CO2 Anomaly
      if (option.id === 'A') {
        // LiOH Canisters
        primaryVal = Math.min(20.8, initialValue + (t > 6 ? (t - 6) * 0.15 : -0.05 * t));
        secondaryVal = Math.max(2.2, initialSecondary - (t > 6 ? (t - 6) * 0.12 : -0.1 * t));
        crewSafetyIndex = t < 10 ? 68 : 96;
        statusLabel = t < 6 ? 'INSERTING CARTRIDGES' : 'CO2 SCRUBBING ACTIVE';
      } else if (option.id === 'B') {
        // Bakeout
        primaryVal = Math.max(14.5, initialValue - t * 0.05);
        secondaryVal = initialSecondary + (t < 28 ? t * 0.08 : 2.2 - (t - 28) * 0.06);
        crewSafetyIndex = t < 30 ? 45 : 62;
        statusLabel = t < 28 ? 'CDRA THERMAL BAKEOUT' : 'REGENERATED DESICCANT';
      } else {
        // Airlock Shelter
        primaryVal = t < 12 ? initialValue : 21.0;
        secondaryVal = t < 12 ? initialSecondary : 1.2;
        crewSafetyIndex = 89;
        statusLabel = t < 12 ? 'TRANSIT TO AIRLOCK' : 'SHELTERED IN AIRLOCK';
      }
    }

    // Variance / Confidence Envelope (upper/lower bounds)
    const uncertaintySpan = (t / timeHorizonMin) * 3.5;
    const upperLimit = +(primaryVal + (option.confidenceLevel === 'HIGH' ? uncertaintySpan * 0.4 : uncertaintySpan)).toFixed(2);
    const lowerLimit = +(primaryVal - (option.confidenceLevel === 'HIGH' ? uncertaintySpan * 0.4 : uncertaintySpan * 1.2)).toFixed(2);

    points.push({
      time: t,
      timeLabel: `T+${t}m`,
      primary: +primaryVal.toFixed(2),
      secondary: +secondaryVal,
      upperLimit,
      lowerLimit,
      safetyIndex: crewSafetyIndex,
      statusLabel
    });
  }

  // Calculate critical thresholds & stats
  const minPrimary = Math.min(...points.map(p => p.primary));
  const finalPrimary = points[points.length - 1].primary;
  const timeToWarning = points.find(p => p.primary <= scenario.primaryMetric.warning)?.time ?? null;
  const timeToCritical = points.find(p => p.primary <= scenario.primaryMetric.critical)?.time ?? null;

  // Dynamic safety score & risk based on repairTimeMin for Option B (What-If calculation)
  let effectiveSafetyScore = option.crewSafetyScore;
  let effectiveRiskLevel = option.riskLevel;
  let effectiveActionTime = option.actionTimeMin;
  let effectiveSummary = option.summary;

  if (scenario.id === 'pressure-loss' && option.id === 'B' && repairTimeMin !== 35) {
    effectiveActionTime = repairTimeMin;
    if (repairTimeMin >= 50) {
      effectiveSafetyScore = 43;
      effectiveRiskLevel = 'CRITICAL (40.0 kPa Hypoxia Breach)';
      effectiveSummary = `Extended 50-minute repair window. Pressure drops to 40.0 kPa (acute hypoxia danger limit) before patch curing begins. Crew safety degraded to 43%.`;
    } else if (repairTimeMin > 35) {
      effectiveSafetyScore = Math.max(40, Math.round(61 - (repairTimeMin - 35) * 1.2));
      effectiveRiskLevel = 'HIGH - ELEVATED EXPOSURE';
    } else {
      effectiveSafetyScore = Math.min(85, Math.round(61 + (35 - repairTimeMin) * 1.0));
      effectiveRiskLevel = 'MODERATE';
    }
  }

  return {
    scenarioId: scenario.id,
    optionId: option.id,
    optionName: option.name,
    timeHorizonMin,
    primaryMetric: scenario.primaryMetric,
    secondaryMetric: scenario.secondaryMetric,
    summary: effectiveSummary,
    assumptions: option.assumptions,
    confidence: option.confidence,
    confidenceLevel: option.confidenceLevel,
    riskLevel: effectiveRiskLevel,
    crewSafetyScore: effectiveSafetyScore,
    resourceImpact: option.resourceImpact,
    primaryOutcome: option.primaryOutcome,
    timeToStabilizationMin: effectiveActionTime + 13,
    keyMetrics: {
      initial: scenario.primaryMetric.initial,
      minimumProjected: minPrimary,
      projectedAtHorizon: finalPrimary,
      timeToWarningMin: timeToWarning,
      timeToCriticalMin: timeToCritical,
      stabilizationTimeMin: effectiveActionTime + 13
    },
    trajectory: points
  };
}

/**
 * Runs simulations for all available options simultaneously to allow overlay comparison
 */
export function runComparativeSimulation(scenarioId, overrides = {}) {
  const scenario = SCENARIOS.find(s => s.id === scenarioId) || SCENARIOS[0];
  const results = {};
  scenario.options.forEach(opt => {
    results[opt.id] = runSimulation(scenario.id, opt.id, overrides);
  });
  return results;
}
