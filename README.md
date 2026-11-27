# 🚀 MissionMind — Hybrid Spaceflight Emergency Decision Support
### *See the consequences. Make the decision.*
**Gen AI Crew Decision-Support System powered by Firebase AI Logic Hybrid Inference**  
*Built for the **Google #BuildHybridAI 2026 Hackathon** — Web (Chrome) & Cloud*

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Hackathon](https://img.shields.io/badge/%23BuildHybridAI-2026-orange)](https://firebasehybridaihackathon.devpost.com/)
[![Firebase](https://img.shields.io/badge/Firebase-AI_Logic_%26_Suite-FFCA28?logo=firebase)](https://firebase.google.com/docs/ai-logic)

> [!NOTE]
> **Prototype Disclaimer:** MissionMind is a prototype decision-support research interface built for the #BuildHybridAI 2026 Hackathon, designed to explore hybrid AI architectures for crew autonomy. It is not operational spaceflight software.

---

## 🛰 The Problem & The Hybrid AI Solution

During human spaceflight emergencies (such as rapid cabin depressurization, EPS power bus short circuits, or thermal cooling runaway), astronauts face high-stress, time-compressed situations. Crews do not lack standard checklist steps—**they lack foresight into the downstream consequences and physical trade-offs of parallel contingency actions**.

### Why Hybrid Inference is Mandatory for Deep Space:
1. **Orbital Occultation & Interplanetary Delay**: During lunar far-side passes, atmospheric entry ionization blackouts, or Mars transits (with 4 to 22-minute light-speed delays each way), **cloud-only AI is completely impossible**.
2. **On-Device (Gemini Nano in Chrome built-in AI)**: Using the **Firebase AI Logic Hybrid Inference SDK (`firebase/ai`)**, MissionMind executes consequence explanation, trade-off analysis, and operational assumption auditing **locally on-device** with 0 network bytes and air-gapped autonomy.
3. **Cloud Intelligence (Gemini 2.5 Flash Lite via Firebase AI Logic)**: When high-gain telemetry links (TDRSS or Deep Space Network) are nominal, Firebase AI Logic seamlessly routes complex multi-variable telemetry and mission history to Cloud Gemini.
4. **Decoupled Architecture**: Generative AI **never** calculates or invents spacecraft physics. A deterministic differential equation engine computes physical futures ($T+0\text{m}$ to $T+180\text{m}$), and Firebase AI Logic explains the projected numbers, trade-offs, and critical assumptions to the crew.

---

## 🏆 #BuildHybridAI 2026 Requirements Compliance Matrix

| Requirement | Implementation in MissionMind | Runtime Source File |
|---|---|---|
| **Firebase AI Logic SDK** | Uses official `firebase/ai` (`getAI`, `getGenerativeModel`, `InferenceMode`, `InferenceSource`) directly in client. | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts) |
| **Real Hybrid Inference** | Defaults to `PREFER_IN_CLOUD` when online; switches dynamically to `ONLY_ON_DEVICE` on comms loss or network sever. | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts#L41-L64) |
| **Actual Inference Source** | Renders actual `inferenceSource` (`Gemini Nano — On Device` only when Nano executes; `Local rules fallback (Gemini Nano unavailable)` if model not ready in Chrome; `Gemini — Cloud` when online). | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts#L288-L372) |
| **Communication Loss Fallback** | Dual trigger: Interactive in-app demo toggle + Real physical network offline detection via `navigator.onLine`. | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts#L107-L120) |
| **Current Models** | **Gemini Nano (Chrome built-in)** for on-device; **Gemini 2.5 Flash Lite** for cloud. | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts#L58) |
| **Firebase App Check** | Genuine client app attestation (`X-Firebase-AppCheck`) securing Cloud Gemini and Firestore calls; non-enforcing in demo mode. | [`client/src/services/firebase.ts`](client/src/services/firebase.ts#L39-L53) |
| **Firebase Remote Config** | Ground control dynamically pushes safety margins (`min_critical_pressure_kpa: 55.0`, `nominal_pressure_kpa: 101.3`). | [`client/src/services/firebase.ts`](client/src/services/firebase.ts#L58-L69) |
| **Firebase Firestore** | Incident Black Box recorder logging crew decisions, safety deltas, and astronaut credentials. | [`client/src/services/firebase.ts`](client/src/services/firebase.ts#L109-L129) |
| **Firebase Auth** | Authenticates astronaut commander session (`CDR. Alex Vance`) and validates Level 4 command clearance. | [`client/src/services/firebase.ts`](client/src/services/firebase.ts#L75-L105) |
| **Spend & Quota Protection** | 60-call session cap + 1.5s cooldown + Google Cloud 15 RPM quota on Vertex AI in Firebase (`firebasevertexai.googleapis.com`). | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts#L40-L46) |
| **Open Source License** | Licensed under the **Apache License 2.0**. | [`LICENSE`](LICENSE) |

---

## 🏛 The MissionMind Continuous Decision Loop

```
                 ┌──────────────────────┐
                 │   EMERGENCY DETECTED │
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │ UNDERSTAND SITUATION │
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │  AVAILABLE ACTIONS   │
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │ DETERMINISTIC ENGINE │  ← Runge-Kutta Differential Physics
                 │ (CONSEQUENCE MODEL)  │    (Calculates Numerical Reality)
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │ PROJECTED FUTURES    │  ← Future A vs Future B vs Future C
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │  FIREBASE AI LOGIC   │  ← HYBRID ROUTER:
                 │  HYBRID EXPLANATION  │    Online: Gemini 2.5 Flash Lite
                 └──────────┬───────────┘    Comms Loss: Gemini Nano (On-Device)
                            ↓
                 ┌──────────────────────┐
                 │   HUMAN DECISION     │  ← COMMANDER AUTHORIZATION
                 │  (FIRESTORE BLACKBOX)│
                 └──────────┬───────────┘
                            ↓
                 ┌──────────────────────┐
                 │ CONTINUOUS MONITORING│
                 └──────────┬───────────┘
                            ↓
                       CONDITIONS
                        CHANGE?
                       ↙       ↘
                     NO         YES
                     │           │
                     └──────┐    │
                            ↓    ↓
                         RE-EVALUATE
```

---

## 💻 Zero-Laptop Standalone Evaluation for Judges

MissionMind is architected to run **100% standalone in the browser** without requiring any local backend server running on the author's laptop:
- **Embedded Differential Physics**: The full Runge-Kutta multi-scenario physics engine (`client/src/services/api.ts`) runs natively in client-side TypeScript.
- **Client-Side AI Logic SDK**: The client invokes the Firebase AI Logic SDK (`firebase/ai`) directly in the browser. The `/api/explain` endpoint is an optional auxiliary developer proxy used during backend testing, but production cloud execution and on-device fallback run directly in the browser with standalone client resilience.
- **Permissive Demo App Check**: App Check generates a pass-through attestation token so that evaluation on any device or network proceeds smoothly without registration hurdles.

---

## ⚙️ Enabling Gemini Nano in Google Chrome (On-Device AI)

MissionMind uses Chrome's built-in AI (Gemini Nano) for on-device inference via the Firebase AI Logic SDK:

1. **Browser Requirement:** Use **Google Chrome** (Chrome 128+ or Chrome Dev / Canary).
2. **Enable Prompt API:** Navigate to `chrome://flags/#prompt-api-for-gemini-nano` in Chrome.
   - Set to **Enabled**.
3. **Enable Optimization Guide Model:** Navigate to `chrome://flags/#optimization-guide-on-device-model`.
   - Set to **Enabled BypassPerfRequirement**.
4. **Relaunch Chrome.**
5. **Verify Model Download:** Navigate to `chrome://components`.
   - Look for **Optimization Guide On Device Model**.
   - If present, click **Check for update** to ensure the model weights (~1.7 GB) are fully downloaded.

> [!NOTE]
> **Graceful On-Screen Handling if Nano is Unavailable:** If a judge evaluates on a Chrome browser where the Gemini Nano model is not downloaded or supported, MissionMind's built-in diagnostic checker detects this immediately (`capabilities.available !== 'no'`). The app displays an informative on-screen status banner with setup instructions, gracefully executes high-fidelity local grounded reasoning with zero crashes, and the submitted **demo video serves as verified visual proof of live Chrome built-in Gemini Nano execution**.

---

## 🚀 Quick Start Guide

### Option A: Run Vite Client Standalone (Recommended for Judges)
```bash
# In the project root:
cd client
npm install
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in Google Chrome! Everything (differential physics, comparative futures, hybrid routing, What-If queries) runs standalone in your browser.

### Option B: Run Full-Stack with Node Backend
```bash
# In the project root:
npm install
npm start
```
Open **[http://localhost:3001](http://localhost:3001)** in Google Chrome!

---

## 🧪 Testing Hybrid Inference & Degradation Modes

1. **Normal Online Operation (`PREFER_IN_CLOUD`)**:
   - Notice the green status badge: `☁️ Gemini — Cloud` (powered by Gemini 2.5 Flash Lite).
   - In Step 5 (AI Consequence Reasoning), observe the live measured round-trip latency (`performance.now()`) and genuine App Check attestation header.
2. **Simulate Communication Loss (Demo Toggle)**:
   - Click the red **`[ SIMULATE COMM LOSS ]`** button in the top cockpit header.
   - Telemetry status changes from `ONLINE (HIGH-BANDWIDTH)` to `LOST (DEEP-SPACE BLACKOUT)`.
   - The AI Router engages **Gemini Nano (Chrome built-in)** fallback.
   - The badge switches to `🟢 Gemini Nano — On Device`, maintaining 100% operational continuity with 0 network bytes.
3. **Physical Network Sever (Real Physical Offline)**:
   - Turn off your computer's Wi-Fi or set Chrome DevTools Network to **"Offline"**.
   - `navigator.onLine` and `window.addEventListener('offline')` instantly detect the physical sever.
   - MissionMind automatically routes all queries to **Gemini Nano (Chrome built-in)**.
4. **Interactive Natural-Language "What-If" Exploration**:
   - In Step 4 (Consequence Simulator), enter:
     > *"What if the repair takes 50 minutes?"*
   - The parser extracts `{ repairTimeMin: 50, targetOption: 'B' }`.
   - The deterministic engine recalculates the physics: Option B pressure drops to $40.0\text{ kPa}$ (acute hypoxia danger limit).
   - Option B safety drops from $61\%$ to $43\%\downarrow$ (`#3 DISQUALIFIED`), falling below Option C ($86\%$).
   - Gemini explains why the option ranking changed:
     > *"Extending repair duration to 50 minutes causes cabin pressure to decay to 40.0 kPa at T+50m before patch curing begins. Option B drops to 43% (CRITICAL RISK). Option A (Isolate Module) remains the #1 recommendation with 94% safety."*
5. **Scenario-Aware Comparative Visualizer**:
   - Switch to **"Compare All 3 Futures"** to view dynamic, scenario-aware option titles and mathematically consistent comparative cards (e.g., Option A: `+51% safety vs Option B`).
6. **Commit Decision to Firebase Firestore**:
   - In Step 6, authorize the decision as Commander Vance. The decision, safety delta, and model metadata commit to the **Firebase Firestore Incident Black Box**.

---

## 📄 License

Licensed under the **Apache License, Version 2.0**. See [`LICENSE`](LICENSE) for details.
