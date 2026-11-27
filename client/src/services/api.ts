import type { Scenario, SimulationResult, AIExplanation, MissionState } from '../types';
import {
  logIncidentBlackBox,
  getCurrentCrewProfile,
  switchCrewProfile,
  fetchSpacecraftRemoteConfig,
  getAppCheckToken,
  CREW_ROSTER
} from './firebase';
import {
  dispatchHybridInference,
  getAIRouterStatus,
  setRouterHybridMode,
  setRouterNetworkStatus,
  evaluateRoute,
  getRouterHistory
} from './aiRouter';

export { CREW_ROSTER, evaluateRoute, getRouterHistory, getAppCheckToken };
export const getCurrentCrew = getCurrentCrewProfile;
export const switchCrew = switchCrewProfile;
export const fetchFirebaseHybridStatus = getAIRouterStatus;
export const setAppHybridMode = setRouterHybridMode;
export const setAppNetworkStatus = setRouterNetworkStatus;
export const fetchRemoteConfigOverrides = fetchSpacecraftRemoteConfig;

const API_BASE = '/api';

// Fallback scenarios for resilient offline/direct capability
export const DEFAULT_SCENARIOS: Scenario[] = [
  {
    id: "pressure-loss",
    name: "Cabin Pressure Loss",
    shortName: "PRESSURE",
    category: "ECLSS / Environmental",
    severity: "CRITICAL",
    system: "ECLSS Primary Pressure Vessel",
    location: "Module Node 2 / Airlock Seal",
    description: "Rapid cabin depressurization detected. Cabin pressure dropped below nominal 101.3 kPa threshold to 62.0 kPa and falling at -0.45 kPa/min.",
    primaryMetric: {
      key: "pressure",
      name: "Cabin Pressure",
      unit: "kPa",
      nominal: 101.3,
      warning: 75.0,
      critical: 55.0,
      catastrophic: 35.0,
      initial: 62.0
    },
    secondaryMetric: {
      key: "oxygen",
      name: "O2 Partial Pressure",
      unit: "kPa",
      nominal: 21.0,
      warning: 16.0,
      critical: 12.0,
      catastrophic: 8.0,
      initial: 13.0
    },
    telemetry: {
      hullIntegrity: 84,
      co2Level: 3.2,
      temperature: 20.4,
      crewPPO2: 13.0,
      leakRate: 0.45,
      timeToHypoxiaWithoutAction: 38
    },
    options: [
      {
        id: "A",
        name: "Isolate Affected Module",
        tagline: "Contain the affected section",
        summary: "Seal Hatch 2-Alpha and isolate the punctured Airlock/Node-2 module. Sacrifice module volume to preserve main crew habitat.",
        actionTimeMin: 4,
        assumptions: [
          "Hatch 2-Alpha pressure seal holds at delta-P >= 40 kPa",
          "Puncture is isolated strictly to Node-2 / Airlock section",
          "Internal ventilation bypass valve actuates successfully within 180s",
          "Remaining cabin volume (160 m³) provides nominal atmosphere buffer"
        ],
        confidence: "HIGH (92%)",
        confidenceLevel: "HIGH",
        riskLevel: "LOW - CONTROLLED",
        crewSafetyScore: 94,
        primaryOutcome: "Pressure stabilizes at 58.5 kPa in remaining habitable modules; emergency repressurization restores to 88.0 kPa.",
        timeToStabilizationMin: 14,
        timeToCriticalThreshold: "None (> 24h)",
        resourceImpact: "Loss of 45m³ workspace volume; 12% reserve N2/O2 expended for repress"
      },
      {
        id: "B",
        name: "Attempt Emergency Patch Repair",
        tagline: "Restore the damaged system",
        summary: "Crew dons emergency suits, locates breach acoustic signature, and applies self-curing epoxy elastomer seal on the hull rupture.",
        actionTimeMin: 35,
        assumptions: [
          "Crew successfully locates hull crack within 15 minutes of donning suits",
          "Epoxy patch cures against active vacuum outflow within 20 minutes",
          "Pressure remains above 42 kPa during active repair operation",
          "No secondary fractures propagate along welded seam during torque"
        ],
        confidence: "MEDIUM (64%)",
        confidenceLevel: "MEDIUM",
        riskLevel: "HIGH",
        crewSafetyScore: 61,
        primaryOutcome: "If repair succeeds at T+35m, pressure levels off at 46 kPa, barely above critical hypoxia limit before repress can begin.",
        timeToStabilizationMin: 48,
        timeToCriticalThreshold: "Critical breach window at T+32m to T+42m (Pressure drops to 46 kPa)",
        resourceImpact: "0m³ volume lost if successful; full emergency O2 bottle expenditure; high crew fatigue"
      },
      {
        id: "C",
        name: "Begin Emergency Return",
        tagline: "Transition toward safe return",
        summary: "Abort orbital mission, ingress Crew Return Vehicle (CRV), seal docking umbilical, and initiate emergency de-orbit sequence.",
        actionTimeMin: 60,
        assumptions: [
          "CRV systems pass expedited BIT (Built-In Test) within 25 minutes",
          "De-orbit burn trajectory window opens within 90 minutes",
          "Primary station power can be safely put in autonomous hibernation",
          "Orbital reentry corridor weather at splashdown site remains within tolerances"
        ],
        confidence: "MODEL-DEPENDENT (81%)",
        confidenceLevel: "MODEL-DEPENDENT",
        riskLevel: "MODERATE",
        crewSafetyScore: 86,
        primaryOutcome: "Crew is safely insulated inside CRV by T+45m, but station orbital hardware abandoned; high-stress deorbit sequence under tight time bounds.",
        timeToStabilizationMin: 45,
        timeToCriticalThreshold: "Station module lost at T+60m, crew safe inside CRV capsule",
        resourceImpact: "Total mission abort; station abandoned into contingency preservation mode"
      }
    ]
  },
  {
    id: "power-failure",
    name: "Primary Power Bus Fault",
    shortName: "POWER",
    category: "Electrical Power System (EPS)",
    severity: "WARNING",
    system: "EPS Main DC Bus 1B",
    location: "Port Solar Array Rotary Joint / EPS Sub-bus",
    description: "Short circuit and arc fault on EPS Main Bus 1B. Available station power dropped from 48 kW nominal to 19 kW. Secondary batteries discharging at 1.8C rate.",
    primaryMetric: {
      key: "power",
      name: "Available Power",
      unit: "kW",
      nominal: 48.0,
      warning: 28.0,
      critical: 18.0,
      catastrophic: 10.0,
      initial: 19.2
    },
    secondaryMetric: {
      key: "batteryReserve",
      name: "Battery State of Charge",
      unit: "%",
      nominal: 92.0,
      warning: 60.0,
      critical: 35.0,
      catastrophic: 15.0,
      initial: 58.0
    },
    telemetry: {
      hullIntegrity: 100,
      co2Level: 2.1,
      temperature: 24.2,
      crewPPO2: 21.0,
      leakRate: 0.0,
      busVoltage: 114.2,
      timeToBlackout: 74
    },
    options: [
      {
        id: "A",
        name: "Stage 2 Non-Essential Load Shedding",
        tagline: "Cut non-vital systems to preserve core life support",
        summary: "Immediately shed science payloads, laboratory cooling, centrifuge, and secondary comms to drop power consumption to 14 kW.",
        actionTimeMin: 2,
        assumptions: [
          "Manual breakers trip cleanly without cascading relays",
          "ECLSS primary scrubbers and thermal pumps stay powered on Bus 1A",
          "Battery discharge stabilizes at 0.35C"
        ],
        confidence: "HIGH (96%)",
        confidenceLevel: "HIGH",
        riskLevel: "LOW - CONTROLLED",
        crewSafetyScore: 95,
        primaryOutcome: "Battery reserve extends from 74 mins to >16 hours until next daylight orbital pass.",
        timeToStabilizationMin: 5,
        timeToCriticalThreshold: "None (> 16h)",
        resourceImpact: "Science experiments interrupted; module illumination reduced by 70%"
      },
      {
        id: "B",
        name: "Cross-Tie to Starboard Bus 2A",
        tagline: "Reroute power from secondary array",
        summary: "Perform electrical cross-tie jumper routing through Service Module distribution box to share starboard solar array load.",
        actionTimeMin: 20,
        assumptions: [
          "Starboard Bus 2A has at least 15 kW surplus margin",
          "Cross-tie breaker withstands 120A inrush surge",
          "No ground fault path exists between the two isolated busses"
        ],
        confidence: "MEDIUM (72%)",
        confidenceLevel: "MEDIUM",
        riskLevel: "MODERATE",
        crewSafetyScore: 82,
        primaryOutcome: "Power restored to 34 kW by T+25m, but 18% risk of triggering bilateral bus trip if ground fault is active.",
        timeToStabilizationMin: 25,
        timeToCriticalThreshold: "High surge risk at switchover (T+20m)",
        resourceImpact: "Requires 2 crew members EVA/IV cross-tie procedure; small risk of total bus collapse"
      },
      {
        id: "C",
        name: "Activate Auxiliary Fuel Cell / Emergency RTG",
        tagline: "Burn contingency chemical reserves",
        summary: "Initialize backup cryogenic hydrogen/oxygen fuel cell stack to inject 18 kW auxiliary power directly to EPS spine.",
        actionTimeMin: 12,
        assumptions: [
          "Cryogenic valves defrost and unseat within 4 minutes",
          "Auxiliary reactant tanks have full nominal pressures",
          "Reaction product water drainage path is heated and clear"
        ],
        confidence: "HIGH (88%)",
        confidenceLevel: "HIGH",
        riskLevel: "LOW - RESOURCE DEPLETION",
        crewSafetyScore: 89,
        primaryOutcome: "Station power stabilizes at 37 kW within 15 minutes, preserving all experiments and ECLSS.",
        timeToStabilizationMin: 15,
        timeToCriticalThreshold: "None (consumes non-renewable contingency reactant)",
        resourceImpact: "Consumes 48-hour reserve of cryogenic fuel cell reactant; irreversible"
      }
    ]
  },
  {
    id: "thermal-runaway",
    name: "Thermal Control System Cooling Failure",
    shortName: "THERMAL",
    category: "Active Thermal Control (ATCS)",
    severity: "CRITICAL",
    system: "External Active Thermal Loop B",
    location: "Radiator P4 Flow Control Valve",
    description: "Ammonia loop B flow sensor reading 0 kg/h. Thermal accumulator pressure decaying. Avionics bay and crew habitat temperatures climbing rapidly at +0.38 °C/min.",
    primaryMetric: {
      key: "temperature",
      name: "Avionics / Cabin Temp",
      unit: "°C",
      nominal: 21.0,
      warning: 28.0,
      critical: 36.0,
      catastrophic: 48.0,
      initial: 29.8
    },
    secondaryMetric: {
      key: "coolingMargin",
      name: "Loop Cooling Capacity",
      unit: "%",
      nominal: 100.0,
      warning: 50.0,
      critical: 25.0,
      catastrophic: 0.0,
      initial: 24.0
    },
    telemetry: {
      hullIntegrity: 100,
      co2Level: 2.2,
      temperature: 29.8,
      crewPPO2: 21.0,
      leakRate: 0.0,
      coolantPressure: 140,
      timeToAvionicsShutdown: 22
    },
    options: [
      {
        id: "A",
        name: "Cross-Connect Loop A & Vent Loop B",
        tagline: "Consolidate remaining coolant into Loop A",
        summary: "Isolate punctured Loop B radiator bank, actuate cross-tie valves to pump single-loop ammonia through dual heat exchangers.",
        actionTimeMin: 8,
        assumptions: [
          "Loop A pump package operates at 125% overpressure without cavitation",
          "Inter-loop heat exchanger has zero internal leakage",
          "Radiator Loop A surfaces are clear of solar glare"
        ],
        confidence: "HIGH (89%)",
        confidenceLevel: "HIGH",
        riskLevel: "LOW - CONTROLLED",
        crewSafetyScore: 91,
        primaryOutcome: "Cabin temperature crests at 32.2 °C at T+18m and descends to 22.8 °C by T+60m.",
        timeToStabilizationMin: 35,
        timeToCriticalThreshold: "None (> 12h)",
        resourceImpact: "Operates Loop A at elevated wear; cooling capacity limited to 70% nominal"
      },
      {
        id: "B",
        name: "Spacecraft Attitude Maneuver into Cold Barbette",
        tagline: "Orient hull to maximize passive radiation",
        summary: "Fire RCS thrusters to orient station belly to deep space and shield module skins from solar radiation (passive thermal roll).",
        actionTimeMin: 15,
        assumptions: [
          "RCS propellants have sufficient delta-V budget (min 42 m/s)",
          "Attitude control software maintains passive solar occlusion",
          "Communication antenna can gimbal to maintain TDRS link"
        ],
        confidence: "MEDIUM (75%)",
        confidenceLevel: "MEDIUM",
        riskLevel: "MODERATE",
        crewSafetyScore: 78,
        primaryOutcome: "Slows temperature climb rate from +0.38 °C/min to +0.08 °C/min. Peak temp 35.5 °C at T+40m before cooling slowly.",
        timeToStabilizationMin: 70,
        timeToCriticalThreshold: "Avionics margin tight between T+25m and T+45m",
        resourceImpact: "Consumes 35 kg RCS propellant; solar array efficiency drops 40% due to off-axis angle"
      },
      {
        id: "C",
        name: "Power Down Primary Guidance & Science Racks",
        tagline: "Cut internal heat generation immediately",
        summary: "Emergency shutdown of main flight computers to standby mode and depower all laboratory furnace racks to reduce internal thermal dissipation.",
        actionTimeMin: 5,
        assumptions: [
          "Auxiliary computer takes over basic telemetry and life support telemetry",
          "No active orbital rendezvous or station-keeping maneuver required for 6 hours",
          "Computers reboot cleanly after thermal equilibrium is restored"
        ],
        confidence: "HIGH (93%)",
        confidenceLevel: "HIGH",
        riskLevel: "LOW - OPERATIONAL",
        crewSafetyScore: 88,
        primaryOutcome: "Internal heat generation cut by 65%. Temperature drops immediately below 26 °C within 20 minutes.",
        timeToStabilizationMin: 22,
        timeToCriticalThreshold: "None",
        resourceImpact: "Loss of automated orbital guidance for 6h; mission downtime"
      }
    ]
  },
  {
    id: "oxygen-anomaly",
    name: "O2 Generation & CO2 Scrubber Anomaly",
    shortName: "LIFE SUPPORT",
    category: "ECLSS / Atmospheric",
    severity: "CRITICAL",
    system: "ECLSS OGA & CDRA",
    location: "Habitation Module Central Core",
    description: "Oxygen Generation Assembly (OGA) cell membrane ruptured. Carbon Dioxide Removal Assembly (CDRA) desiccant bed saturated. CO2 climbing at +0.12 mmHg/min, O2 declining.",
    primaryMetric: {
      key: "oxygen",
      name: "Cabin O2 Concentration",
      unit: "%",
      nominal: 21.0,
      warning: 18.0,
      critical: 15.0,
      catastrophic: 11.0,
      initial: 17.2
    },
    secondaryMetric: {
      key: "co2",
      name: "CO2 Partial Pressure",
      unit: "mmHg",
      nominal: 2.0,
      warning: 4.5,
      critical: 7.0,
      catastrophic: 12.0,
      initial: 4.8
    },
    telemetry: {
      hullIntegrity: 100,
      co2Level: 4.8,
      temperature: 21.5,
      crewPPO2: 17.2,
      leakRate: 0.0,
      cdraBedTemp: 198,
      timeToCO2Toxicity: 32
    },
    options: [
      {
        id: "A",
        name: "Deploy Contingency LiOH Canisters & Open N2/O2 Bottles",
        tagline: "Manual chemical absorption & bottle bleed",
        summary: "Install emergency Lithium Hydroxide (LiOH) canisters into the air revitalization loop and bleed high-pressure O2 tank reserve.",
        actionTimeMin: 6,
        assumptions: [
          "Crew can unseal and seat 4 LiOH cartridges within 6 minutes",
          "Blower motor 3 has sufficient static pressure to overcome cartridge delta-P",
          "High-pressure O2 manifold solenoid valves open on command"
        ],
        confidence: "HIGH (97%)",
        confidenceLevel: "HIGH",
        riskLevel: "LOW - CONTROLLED",
        crewSafetyScore: 96,
        primaryOutcome: "CO2 drops to 2.4 mmHg in 25 minutes; O2 restored to 20.8% in 15 minutes.",
        timeToStabilizationMin: 20,
        timeToCriticalThreshold: "None (> 72h)",
        resourceImpact: "Consumes 4 out of 12 contingency LiOH cans; 18 kg emergency O2 used"
      },
      {
        id: "B",
        name: "Regenerate CDRA Bed & Power Reset OGA",
        tagline: "Cycle heating elements to purge desiccant",
        summary: "Initiate high-temp bakeout on CDRA Bed 2 while cycling power electronics on the OGA electrolyzer stack.",
        actionTimeMin: 28,
        assumptions: [
          "Bakeout heaters reach 215 °C without thermal fuse tripping",
          "Membrane rupture on OGA was a false differential pressure alarm",
          "Crew metabolic output does not push CO2 past 8.0 mmHg during the 28m bakeout"
        ],
        confidence: "LOW-MEDIUM (52%)",
        confidenceLevel: "LOW",
        riskLevel: "HIGH",
        crewSafetyScore: 58,
        primaryOutcome: "CO2 climbs to dangerous 6.9 mmHg before desiccant begins absorbing; 40% chance OGA electrolyzer remains permanently locked out.",
        timeToStabilizationMin: 55,
        timeToCriticalThreshold: "CO2 exceeds 6.5 mmHg (headache, cognitive impairment) between T+20m and T+40m",
        resourceImpact: "High crew physiological risk; 3.2 kWh high-temp heater draw"
      },
      {
        id: "C",
        name: "Isolate Crew in Airlock with Dedicated O2 Loop",
        tagline: "Fall back to small volume life-support shelter",
        summary: "Move crew into sealed Airlock module with independent hyperbaric oxygen supply and closed-loop scrubbers.",
        actionTimeMin: 12,
        assumptions: [
          "Airlock independent scrubber has 100% consumables loaded",
          "All 4 crew members can fit comfortably with gear for up to 36 hours",
          "Main cabin can be flushed remotely from airlock terminal"
        ],
        confidence: "HIGH (91%)",
        confidenceLevel: "HIGH",
        riskLevel: "MODERATE",
        crewSafetyScore: 89,
        primaryOutcome: "Crew is completely protected with 21% O2 and 1.1 mmHg CO2 in airlock; station main cabin undergoes autonomous vacuum purge.",
        timeToStabilizationMin: 15,
        timeToCriticalThreshold: "None for crew; main cabin unbreathable for 8 hours",
        resourceImpact: "Crew confined to 18 m³ chamber; scientific operations halted"
      }
    ]
  }
];

export async function fetchScenarios(): Promise<Scenario[]> {
  try {
    const res = await fetch(`${API_BASE}/scenarios`);
    if (res.ok) {
      const data = await res.json();
      return data.scenarios;
    }
  } catch {}
  return DEFAULT_SCENARIOS;
}

export async function fetchScenarioDetails(id: string): Promise<Scenario> {
  try {
    const res = await fetch(`${API_BASE}/scenarios/${id}`);
    if (res.ok) {
      const data = await res.json();
      return data.scenario;
    }
  } catch {}
  return DEFAULT_SCENARIOS.find(s => s.id === id) || DEFAULT_SCENARIOS[0];
}

export async function fetchSimulation(
  scenarioId: string,
  optionId: string,
  horizon = 180,
  overrides?: { repairTimeMin?: number; leakRateMultiplier?: number; isolationDelayMin?: number }
): Promise<SimulationResult> {
  const queryParams = new URLSearchParams({ horizon: horizon.toString() });
  if (overrides?.repairTimeMin) queryParams.set('repairTimeMin', overrides.repairTimeMin.toString());
  if (overrides?.isolationDelayMin) queryParams.set('isolationDelayMin', overrides.isolationDelayMin.toString());
  if (overrides?.leakRateMultiplier) queryParams.set('leakRateMultiplier', overrides.leakRateMultiplier.toString());

  try {
    const res = await fetch(`${API_BASE}/simulate/${scenarioId}/${optionId}?${queryParams.toString()}`);
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  // Fallback client simulation if server unavailable
  return fallbackSimulate(scenarioId, optionId, horizon, overrides);
}

export async function fetchComparativeSimulations(
  scenarioId: string,
  horizon = 180,
  overrides?: { repairTimeMin?: number; leakRateMultiplier?: number; isolationDelayMin?: number }
): Promise<Record<string, SimulationResult>> {
  const queryParams = new URLSearchParams({ horizon: horizon.toString() });
  if (overrides?.repairTimeMin) queryParams.set('repairTimeMin', overrides.repairTimeMin.toString());
  if (overrides?.isolationDelayMin) queryParams.set('isolationDelayMin', overrides.isolationDelayMin.toString());
  if (overrides?.leakRateMultiplier) queryParams.set('leakRateMultiplier', overrides.leakRateMultiplier.toString());

  try {
    const res = await fetch(`${API_BASE}/simulate-all/${scenarioId}?${queryParams.toString()}`);
    if (res.ok) {
      const data = await res.json();
      return data.comparativeFutures;
    }
  } catch {}
  return {
    A: fallbackSimulate(scenarioId, 'A', horizon, overrides),
    B: fallbackSimulate(scenarioId, 'B', horizon, overrides),
    C: fallbackSimulate(scenarioId, 'C', horizon, overrides),
  };
}

export async function requestExplanation(
  scenarioId: string,
  optionId: string,
  query?: string,
  overrides?: { repairTimeMin?: number; leakRateMultiplier?: number; isolationDelayMin?: number }
): Promise<AIExplanation> {
  const scenario = DEFAULT_SCENARIOS.find(s => s.id === scenarioId) || DEFAULT_SCENARIOS[0];
  const option = scenario.options.find(o => o.id === optionId) || scenario.options[0];
  const sim = fallbackSimulate(scenarioId, optionId, 180, overrides);

  // Requirement 1 & 4: Route through Firebase AI Logic Hybrid Inference Router
  return await dispatchHybridInference(scenario, option, sim, query, overrides);
}

export async function commitDecision(scenarioId: string, optionId: 'A' | 'B' | 'C'): Promise<MissionState> {
  const crew = getCurrentCrewProfile();
  const scenario = DEFAULT_SCENARIOS.find(s => s.id === scenarioId) || DEFAULT_SCENARIOS[0];
  const option = scenario.options.find(o => o.id === optionId) || scenario.options[0];

  // Log incident into Firebase Firestore (Black Box)
  await logIncidentBlackBox({
    scenarioId,
    optionId,
    optionName: option.name,
    safetyScore: option.crewSafetyScore,
    authorizerCallsign: crew.callsign
  });

  try {
    const appCheckToken = await getAppCheckToken();
    const res = await fetch(`${API_BASE}/decision/commit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Firebase-AppCheck': appCheckToken
      },
      body: JSON.stringify({ scenarioId, optionId, astronautCallsign: crew.callsign })
    });
    if (res.ok) {
      const data = await res.json();
      return data.missionState;
    }
  } catch {}
  return {
    activeScenarioId: scenarioId,
    committedDecision: {
      scenarioId,
      optionId,
      astronautCallsign: crew.callsign,
      committedAt: new Date().toISOString(),
      status: 'EXECUTING_PROCEDURE'
    },
    committedTimestamp: new Date().toISOString(),
    monitoringActive: true,
    telemetryDriftAlert: null,
    manualAdjustments: { leakRateMultiplier: 1.0, timeElapsedMinutes: 0 }
  };
}

export async function perturbTelemetry(alertMessage?: string): Promise<MissionState> {
  try {
    const res = await fetch(`${API_BASE}/telemetry/perturb`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conditionDrift: 1.35, alertMessage })
    });
    if (res.ok) {
      const data = await res.json();
      return data.missionState;
    }
  } catch {}
  return {
    activeScenarioId: 'pressure-loss',
    committedDecision: null,
    committedTimestamp: null,
    monitoringActive: true,
    telemetryDriftAlert: {
      detectedAt: new Date().toISOString(),
      alertMessage: alertMessage || 'Secondary anomaly detected: Differential pressure variance +22%.',
      driftValue: 1.35,
      actionRequired: 'RE_EVALUATE_FUTURES'
    },
    manualAdjustments: { leakRateMultiplier: 1.35, timeElapsedMinutes: 18 }
  };
}

function fallbackSimulate(
  scenarioId: string,
  optionId: string,
  horizon = 180,
  overrides?: { repairTimeMin?: number; leakRateMultiplier?: number; isolationDelayMin?: number }
): SimulationResult {
  const scenario = DEFAULT_SCENARIOS.find(s => s.id === scenarioId) || DEFAULT_SCENARIOS[0];
  const option = scenario.options.find(o => o.id === optionId) || scenario.options[0];
  const points = [];
  const step = 3;
  const count = Math.floor(horizon / step) + 1;
  const init = scenario.primaryMetric.initial;
  const initSec = scenario.secondaryMetric.initial;

  const repairTime = overrides?.repairTimeMin || 35;
  const leakMult = overrides?.leakRateMultiplier || 1.0;
  const nominalLeakRate = 0.44 * leakMult;

  for (let i = 0; i < count; i++) {
    const t = i * step;
    let val = init;
    let secVal = initSec;
    let safety = 50;
    let statusLabel = 'ACTIVE';

    if (scenarioId === 'pressure-loss') {
      if (optionId === 'A') {
        val = t <= 4 ? init - (0.45 * leakMult) * t : t <= 12 ? 60.2 - 0.05 * (t - 4) : 58.5 + 29.5 * (1 - Math.exp(-(t - 12) / 24));
        secVal = +(val * 0.21).toFixed(1);
        safety = Math.min(95, Math.round(58 + (t / horizon) * 37));
        statusLabel = t < 12 ? 'ISOLATING' : t < 30 ? 'REPRESSURIZING' : 'STABILIZED';
      } else if (optionId === 'B') {
        if (t <= repairTime) {
          val = Math.max(20, init - nominalLeakRate * t);
        } else {
          const valley = Math.max(20, init - nominalLeakRate * repairTime);
          val = valley + (74.0 - valley) * (1 - Math.exp(-(t - repairTime) / 35));
        }
        secVal = +(val * 0.20).toFixed(1);
        safety = repairTime >= 45 
          ? (t < repairTime ? Math.max(25, Math.round(45 - t * 0.4)) : Math.min(50, Math.round(30 + (t - repairTime) * 0.25)))
          : (t < repairTime ? Math.max(35, Math.round(55 - t * 0.5)) : Math.min(82, Math.round(38 + (t - repairTime) * 0.35)));
        statusLabel = t < 15 ? 'CREW DONNING SUITS' : t < repairTime ? 'ACTIVE HULL REPAIR' : 'PATCH APPLIED / RECOVERING';
      } else {
        val = Math.max(18, init * Math.exp(-t / 38));
        secVal = t >= 30 ? 21.0 : +(val * 0.21).toFixed(1);
        safety = t < 25 ? 65 : t < 45 ? 82 : 88;
        statusLabel = t < 25 ? 'CRV INGRESS' : t < 60 ? 'UNDOCK & SEPARATION' : 'DEORBIT TRAJECTORY';
      }
    } else if (scenarioId === 'power-failure') {
      if (optionId === 'A') {
        val = t < 4 ? init : 32.5;
        secVal = Math.max(48, initSec - (t * 0.12));
        safety = 95;
        statusLabel = t < 4 ? 'SHEDDING LOADS' : 'OPTIMIZED LOW-DRAW';
      } else if (optionId === 'B') {
        val = t < 20 ? init : 34.0;
        secVal = t < 20 ? Math.max(25, initSec - (t * 0.8)) : Math.min(85, 42 + (t - 20) * 0.25);
        safety = t < 20 ? 55 : 82;
        statusLabel = t < 20 ? 'CROSS-TIE JUMPER SETUP' : 'DUAL BUS SYNCHRONIZED';
      } else {
        val = t < 12 ? init : 37.0;
        secVal = initSec + Math.min(30, t * 0.2);
        safety = 89;
        statusLabel = t < 12 ? 'CRYOGENIC PURGE' : 'FUEL CELL ONLINE';
      }
    } else if (scenarioId === 'thermal-runaway') {
      if (optionId === 'A') {
        val = t < 8 ? init + 0.38 * t : Math.max(22.8, 32.8 - (t - 8) * 0.18);
        secVal = t < 8 ? initSec : 70;
        safety = t < 15 ? 70 : 92;
        statusLabel = t < 8 ? 'VALVE ACTUATION' : 'LOOP A OVERPRESSURE COOLING';
      } else if (optionId === 'B') {
        val = init + (t < 40 ? 0.14 * t : 5.6 - (t - 40) * 0.06);
        secVal = 25;
        safety = 78;
        statusLabel = t < 15 ? 'RCS MANEUVER' : 'PASSIVE RADIATION PROFILE';
      } else {
        val = Math.max(22.0, init - t * 0.25);
        secVal = 30;
        safety = 88;
        statusLabel = t < 5 ? 'AVIONICS STANDBY' : 'HEAT MINIMIZATION MODE';
      }
    } else {
      if (optionId === 'A') {
        val = Math.min(20.8, init + (t > 6 ? (t - 6) * 0.15 : -0.05 * t));
        secVal = Math.max(2.2, initSec - (t > 6 ? (t - 6) * 0.12 : -0.1 * t));
        safety = t < 10 ? 68 : 96;
        statusLabel = t < 6 ? 'INSERTING CARTRIDGES' : 'CO2 SCRUBBING ACTIVE';
      } else if (optionId === 'B') {
        val = Math.max(14.5, init - t * 0.05);
        secVal = initSec + (t < 28 ? t * 0.08 : 2.2 - (t - 28) * 0.06);
        safety = t < 30 ? 45 : 62;
        statusLabel = t < 28 ? 'CDRA THERMAL BAKEOUT' : 'REGENERATED DESICCANT';
      } else {
        val = 21.0;
        secVal = 1.1;
        safety = 89;
        statusLabel = 'AIRLOCK HABITAT';
      }
    }

    points.push({
      time: t,
      timeLabel: `T+${t}m`,
      primary: +val.toFixed(2),
      secondary: +(typeof secVal === 'number' ? secVal : parseFloat(secVal)).toFixed(1),
      upperLimit: +(val + 1.5).toFixed(2),
      lowerLimit: +(val - 1.5).toFixed(2),
      safetyIndex: safety,
      statusLabel
    });
  }

  const is50Min = scenarioId === 'pressure-loss' && optionId === 'B' && repairTime >= 50;
  const effectiveSafetyScore = is50Min ? 43 : option.crewSafetyScore;
  const effectiveRiskLevel = is50Min ? 'CRITICAL (40.0 kPa Hypoxia Breach)' : option.riskLevel;

  return {
    scenarioId,
    optionId: option.id,
    optionName: option.name,
    timeHorizonMin: horizon,
    primaryMetric: scenario.primaryMetric,
    secondaryMetric: scenario.secondaryMetric,
    summary: is50Min
      ? "Extended 50-minute repair window. Pressure drops to 40.0 kPa (acute hypoxia danger limit) before patch curing begins. Safety degraded to 43%."
      : option.summary,
    assumptions: option.assumptions,
    confidence: option.confidence,
    confidenceLevel: option.confidenceLevel,
    riskLevel: effectiveRiskLevel,
    crewSafetyScore: effectiveSafetyScore,
    resourceImpact: option.resourceImpact,
    primaryOutcome: option.primaryOutcome,
    timeToStabilizationMin: optionId === 'B' ? repairTime + 13 : option.timeToStabilizationMin,
    keyMetrics: {
      initial: init,
      minimumProjected: Math.min(...points.map(p => p.primary)),
      projectedAtHorizon: points[points.length - 1].primary,
      timeToWarningMin: 0,
      timeToCriticalMin: optionId === 'B' ? 22 : null,
      stabilizationTimeMin: optionId === 'B' ? repairTime + 13 : option.timeToStabilizationMin
    },
    trajectory: points
  };
}
