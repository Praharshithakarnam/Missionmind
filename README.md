# 🚀 MissionMind: Hybrid Spaceflight Emergency Decision Support
### *See the consequences. Make the decision.*

A decision-support console that projects the consequences of each emergency option before the crew commits, powered by Firebase AI Logic hybrid inference (Gemini Nano on-device + Gemini in the cloud).

Built for the **Google #BuildHybridAI 2026 Hackathon**. Platform: **Web (Chrome)**.

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Hackathon](https://img.shields.io/badge/%23BuildHybridAI-2026-orange)](https://firebasehybridaihackathon.devpost.com/)
[![Firebase](https://img.shields.io/badge/Firebase-AI_Logic_%26_Suite-FFCA28?logo=firebase)](https://firebase.google.com/docs/ai-logic)

- **🌐 Live Demo:** *(coming soon after deployment — no setup needed)*
- **🎥 Demo Video (YouTube):** *(coming soon)*
- **🏆 Devpost Submission:** *(coming soon)*

> [!NOTE]
> **Prototype Disclaimer:** MissionMind is an experimental decision-support prototype built for a hackathon. Telemetry is simulated and the flight rules are illustrative. It is not certified flight software and must not be used for real spaceflight or life-critical operations.

---

## 🛰 The Problem

In a spaceflight emergency (rapid cabin depressurization, a power bus fault, a thermal loop failure), the crew usually has checklists. What they lack is time to answer: **"What happens next if we choose option A, B or C?"**

MissionMind turns emergency response from *"what should we do?"* into *"what could happen if we do this?"*

---

## ⚡ Why Hybrid Inference Matters Here

Connectivity in space is intermittent: far-side lunar passes, atmospheric re-entry blackouts, and long light-speed delays on interplanetary routes (roughly 3 to 22 minutes each way for Mars). A cloud-only assistant is unreliable exactly when it is needed most.

| Situation | Route | Model |
|---|---|---|
| **Link available** | Cloud | Gemini 2.5 Flash Lite via Firebase AI Logic |
| **Link lost (simulated or real)** | On-device | Gemini Nano (Chrome built-in AI) via Firebase AI Logic |
| **Nano not available on this machine** | Local fallback | Clearly labeled rules engine (not AI) |

Gemini never calculates the physics. A deterministic Runge-Kutta engine computes each future (T+0 to T+180 min). The AI only receives those numbers and explains the trade-offs, assumptions, and ranking changes. This avoids hallucinated physical values.

---

## 🧠 How MissionMind Uses Firebase AI Logic

All AI calls go through the official `firebase/ai` SDK in [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts):

```typescript
import { getAI, getGenerativeModel, InferenceMode, InferenceSource } from 'firebase/ai';

export function getFirebaseAIModel(modeOverride?: InferenceMode) {
  const ai = getAI(app);
  const mode = modeOverride || (
    isOffline ? InferenceMode.ONLY_ON_DEVICE : InferenceMode.PREFER_IN_CLOUD
  );
  return getGenerativeModel(ai, {
    mode,
    onDeviceParams: {},
    inCloudParams: { model: "gemini-2.5-flash-lite" }
  });
}
```

- **Online:** `PREFER_IN_CLOUD` (Gemini 2.5 Flash Lite via Firebase AI Logic).
- **Comm loss:** `ONLY_ON_DEVICE` (Gemini Nano in Chrome), triggered by the in-app demo toggle or a real offline event.
- **Cloud failure fallback:** Each cloud call has a 5-second timeout and `try/catch` wrapper so a failed or slow request falls back to local execution (`navigator.onLine` alone can be wrong).
- **Visible proof:** Every answer displays its actual runtime inference source and measured latency (`performance.now()`), not a static label.

| Badge | Meaning |
|---|---|
| `☁️ Gemini — Cloud` | Answer came from cloud Gemini (Gemini 2.5 Flash Lite) |
| `🟢 Gemini Nano — On Device` | Answer came from on-device Gemini Nano |
| `⚠️ Local rules fallback (Gemini Nano unavailable)` | Nano isn't ready on this machine; output is rule-based, not AI |

---

## 🏆 Requirements Matrix

| Requirement | Implementation | File |
|---|---|---|
| **Firebase AI Logic (imported and called at runtime)** | Official SDK `getAI`, `getGenerativeModel`, `InferenceMode`, `InferenceSource` | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts) |
| **Hybrid inference** | `PREFER_IN_CLOUD` online, `ONLY_ON_DEVICE` on comm loss | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts) |
| **Inference source shown** | Runtime source and round-trip latency (`performance.now()`) | [`client/src/services/aiRouter.ts`](client/src/services/aiRouter.ts) |
| **Firebase App Check** | Enabled in non-enforcing demo mode with a debug token (accepted by contest rules) | [`client/src/services/firebase.ts`](client/src/services/firebase.ts) |
| **Firebase Remote Config** | Safety thresholds (e.g. minimum critical pressure) pushed remotely | [`client/src/services/firebase.ts`](client/src/services/firebase.ts) |
| **Firebase Firestore** | "Black box" incident log of commander decisions and safety deltas | [`client/src/services/firebase.ts`](client/src/services/firebase.ts) |
| **Authentication** | Demo commander profile (`CDR. Alex Vance`, Level 4 clearance); Firebase Auth initialized for session context | [`client/src/services/firebase.ts`](client/src/services/firebase.ts) |
| **Open-source license** | Apache 2.0 | [`LICENSE`](LICENSE) |

---

## 🛡 Cost and Quota Protection

- **Soft limits (client):** 1.5-second cooldown debounce and a 60-cloud-request cap per browser session. These can be reset by reloading the page.
- **Hard limits (Google Cloud):** Project quotas can be configured in the Google Cloud Console on the backing API (`firebasevertexai.googleapis.com` for Vertex AI in Firebase, or Gemini Developer API). When a quota threshold or HTTP 429 occurs, the router automatically falls back to local execution.
- Budget alerts only notify; quotas are the real protection against unexpected spending.

---

## ✨ Features

- **Emergency scenarios with structured telemetry**: Inspired by aerospace conventions (e.g. CCSDS telemetry frames; not an official schema).
- **Consequence engine**: Deterministic 180-minute Runge-Kutta numerical projections for Options A, B, and C.
- **Tri-future comparison**: Scenario-aware comparative cards and chart legends showing dynamic safety deltas.
- **Natural-language What-If exploration**: Enter queries like *"What if the repair takes 50 minutes?"* to re-run the differential physics and have Gemini explain why the safety ranking shifted.
- **Structured AI output**: Recommended action, physical rationale, confidence score, critical assumptions, next questions, and a "View Structured JSON" inspector.
- **Illustrative flight rules**: Grounding rules (e.g. illustrative ECLSS-4.12, OPS-2.08) used for domain-specific reasoning (not official NASA rules).
- **Commander decision log**: Authorize an action to write an audit trail into the Firebase Firestore Black Box.

---

## 🚀 Quick Start Guide

The fastest way to evaluate MissionMind is via the **Live Demo** *(coming soon after deployment — no setup needed)* or the **Demo Video**. To evaluate the source code locally, follow the steps below:

**Prerequisites:** Node.js 20+ and Google Chrome (a recent version).

```bash
# Clone the repository
git clone https://github.com/Praharshithakarnam/Missionmind.git
cd Missionmind/client

# Install dependencies
npm install

# Fill in your Firebase web configuration
cp .env.example .env

# Start the Vite local development server
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in Google Chrome!

### Environment Variables (`client/.env`)

```env
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

> **Note:** You need a Firebase project with Firebase AI Logic enabled. App Check runs in non-enforcing debug mode for this demo.

### Optional: Full Stack with Node Server

```bash
# From the project root
npm install
npm start
```

The server (`server/src/simulator.js`, `/api/explain`) is an optional developer proxy. The deployed web app does not need it.

---

## ⚙️ Enabling Gemini Nano in Chrome (On-Device AI)

Chrome's built-in AI setup changes between versions. Please refer to the current [Firebase hybrid inference documentation](https://firebase.google.com/docs/ai-logic/hybrid) if these steps differ on your browser build:

1. Open `chrome://flags/#prompt-api-for-gemini-nano` and set it to **Enabled**.
2. Open `chrome://flags/#optimization-guide-on-device-model` and set it to **Enabled BypassPerfRequirement**.
3. Relaunch Chrome.
4. Open `chrome://components`, find **Optimization Guide On Device Model**, and click **Check for update** so the model finishes downloading (a few GB).

The app checks availability with `LanguageModel.availability()`. If Nano is not ready, MissionMind displays an informative on-screen notice and gracefully falls back to the clearly labeled local rules fallback, ensuring it never crashes and never labels non-AI output as Nano. The demo video shows live on-device inference.

---

## 🧪 How to Test (2 Minutes)

1. **Cloud Mode:** Click **`TEST CLOUD INFERENCE`** in the Telemetry Uplink panel under the emergency banner (or select an emergency option card like **Option A: Isolate Affected Module**). Step 5 displays the `☁️ Gemini — Cloud` badge with the measured round-trip latency.
2. **Comm Loss (Demo Toggle):** Click the red **`SIMULATE COMM LOSS`** button in the Telemetry Uplink panel. The link status switches to **LOST**, and clicking **`TEST ON-DEVICE INFERENCE`** routes through on-device Gemini Nano (or the labeled local rules fallback if Nano is not downloaded in Chrome).
3. **Real Offline:** Turn off Wi-Fi or set Chrome DevTools → Network → **"Offline"**, then run the analysis again to verify automatic physical offline detection.
4. **What-If Exploration:** In Step 4 (Consequence Simulator), enter:
   > *"What if the repair takes 50 minutes?"*  
   Option B's safety score drops from 61% to 43% and falls in the ranking. Click **"Ask AI: Why did the ranking change?"** to see Gemini's explanation.
5. **Compare Futures:** Click the **`Compare All Futures (A vs B vs C)`** tab to inspect side-by-side cards with scenario-aware legends and dynamic safety deltas.
6. **Commit a Decision:** Authorize an emergency option as Commander Vance in Step 6 to write a persistent record into the Firestore Black Box.

---

## 📅 Built During the Hackathon Period

- **Build Window:** Built between **November 11 and November 30, 2026** for the Google **#BuildHybridAI 2026 Hackathon**.
- **Pre-existing Code:** None. All code in this repository was created during the competition period.
- **AI Coding Assistants Used:** Google Antigravity.

---

## ⚠️ Known Limitations

- **Simulated Telemetry & Illustrative Rules:** Telemetry feeds and flight rules (e.g. illustrative ECLSS-4.12, OPS-2.08) are simulated models inspired by aerospace conventions, not validated against actual flight avionics.
- **On-Device Hardware Requirements:** On-device inference requires Google Chrome with the Gemini Nano weights downloaded; otherwise, the app gracefully uses the labeled local rules fallback.
- **App Check Mode:** App Check is configured in non-enforcing debug mode so hackathon judges can test across arbitrary machines without custom token provisioning.
- **Quota Safeguards:** Client-side 60-call limits are soft session limits; Google Cloud project quotas provide the hard limits.

---

## 📁 Repository Layout

```
client/              React + TypeScript + Vite web app
  src/services/
    aiRouter.ts      Firebase AI Logic hybrid router
    firebase.ts      App Check, Remote Config, Firestore, Auth
    api.ts           Embedded deterministic physics engine
    whatIfParser.ts  Natural-language what-if parser
server/              Optional Node.js proxy and reference simulator
docs/                Screenshots
LICENSE              Apache 2.0
```

## 📸 Screenshots

### 1. Mission Control Console & Emergency Detection
![Mission Control Console](docs/title.png)

### 2. Cloud Hybrid Inference (Gemini 2.5 Flash Lite)
![Cloud Hybrid Inference](docs/cloud_inference.png)

### 3. On-Device Autonomous Inference (Gemini Nano Built-In)
![On-Device Gemini Nano Inference](docs/on_device_inference.png)

### 4. Tri-Future Comparative Analysis (A vs B vs C)
![Tri-Future Comparison](docs/tri_future_comparison.png)

### 5. 180-Minute Differential Consequence Simulator
![Consequence Simulator](docs/consequence_simulator.png)

### 6. Transparent Local Rules Fallback
![Transparent Local Rules Fallback](docs/honest_fallback.png)

### 7. MissionMind System Architecture
![MissionMind Architecture](docs/architecture.png)

## 📄 License

Licensed under the Apache License 2.0. See [LICENSE](LICENSE).
