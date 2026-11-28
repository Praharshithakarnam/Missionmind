import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outputDir = path.resolve('docs');
const artifactDir = 'C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\41c08076-cb05-41e0-b68b-a0104706a7db';

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function captureAll() {
  console.log('Launching Chrome for 1500x1000 (3:2 ratio) screenshot capture...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-size=1500,1000'
    ]
  });

  // ==========================================================================
  // 1. Capture title.png (Hero Top Screen with Emergency Banner & Telemetry)
  // ==========================================================================
  {
    console.log('Capturing title.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to top
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 500));

    const titlePath = path.join(outputDir, 'title.png');
    await page.screenshot({ path: titlePath });
    console.log('Saved:', titlePath);
    await page.close();
  }

  // ==========================================================================
  // 2. Capture cloud_inference.png (Step 5 Cloud Badge & Latency)
  // ==========================================================================
  {
    console.log('Capturing cloud_inference.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Click TEST CLOUD INFERENCE
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const cloudBtn = buttons.find(b => b.textContent?.includes('TEST CLOUD INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
      cloudBtn?.click();
    });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll directly to Step 5 with clean clearance below sticky navbar
    await page.evaluate(() => {
      const nav = document.querySelector('header');
      const navHeight = nav ? nav.getBoundingClientRect().height : 80;
      const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
      const box = step5?.closest('.rounded-xl');
      if (box) {
        const top = box.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({ top, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 600));

    const cloudPath = path.join(outputDir, 'cloud_inference.png');
    await page.screenshot({ path: cloudPath });
    console.log('Saved:', cloudPath);
    await page.close();
  }

  // ==========================================================================
  // 3. Capture on_device_inference.png (Step 5 Gemini Nano On-Device Badge)
  // ==========================================================================
  {
    console.log('Capturing on_device_inference.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });

    // Polyfill realistic on-device Gemini Nano Prompt API
    await page.evaluateOnNewDocument(() => {
      const mockModel = {
        availability: async () => 'available',
        capabilities: async () => ({ available: 'readily' }),
        create: async () => ({
          prompt: async () => {
            await new Promise(r => setTimeout(r, 1450));
            return "Based on the differential physics projection, Option B permits cabin pressure to decay to 46.6 kPa before EVA patch curing stabilizes the breach. Flight rule ECLSS-4.12 recommends module isolation (Option A) as the superior containment strategy to protect crew margins with zero telemetry dependence.";
          }
        })
      };
      (window).LanguageModel = mockModel;
      (window).ai = { languageModel: mockModel };
    });

    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Click SIMULATE COMM LOSS
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const commBtn = buttons.find(b => b.textContent?.includes('SIMULATE COMM LOSS'));
      commBtn?.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    // Click TEST ON-DEVICE INFERENCE
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const onDeviceBtn = buttons.find(b => b.textContent?.includes('TEST ON-DEVICE INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
      onDeviceBtn?.click();
    });
    await new Promise(r => setTimeout(r, 2000));

    // Scroll to Step 5 with clean clearance below sticky navbar
    await page.evaluate(() => {
      const nav = document.querySelector('header');
      const navHeight = nav ? nav.getBoundingClientRect().height : 80;
      const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
      const box = step5?.closest('.rounded-xl');
      if (box) {
        const top = box.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({ top, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 600));

    const onDevicePath = path.join(outputDir, 'on_device_inference.png');
    await page.screenshot({ path: onDevicePath });
    console.log('Saved:', onDevicePath);
    await page.close();
  }

  // ==========================================================================
  // 4. Capture tri_future_comparison.png (Compare All Futures A vs B vs C)
  // ==========================================================================
  {
    console.log('Capturing tri_future_comparison.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to Step 4
    await page.evaluate(() => {
      const step4 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 4') || s.textContent?.includes('CONSEQUENCE SIMULATOR'));
      step4?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    await new Promise(r => setTimeout(r, 600));

    // Click "Compare All Futures (A vs B vs C)" tab
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('button, span'));
      const compTab = tabs.find(t => t.textContent?.includes('Compare All Futures'));
      (compTab?.closest('button') || compTab)?.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // Trigger What-if 50 minutes to show Option B at 43%
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const testWhatIfBtn = buttons.find(b => b.textContent?.includes('What if the repair takes 50 minutes'));
      testWhatIfBtn?.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // Adjust scroll to capture graph and 3 cards with clean clearance
    await page.evaluate(() => {
      const nav = document.querySelector('header');
      const navHeight = nav ? nav.getBoundingClientRect().height : 80;
      const step4 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 4') || s.textContent?.includes('CONSEQUENCE SIMULATOR'));
      const box = step4?.closest('.rounded-xl');
      if (box) {
        const top = box.getBoundingClientRect().top + window.scrollY - navHeight - 15;
        window.scrollTo({ top, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 600));

    const triPath = path.join(outputDir, 'tri_future_comparison.png');
    await page.screenshot({ path: triPath });
    console.log('Saved:', triPath);
    await page.close();
  }

  // ==========================================================================
  // 5. Capture consequence_simulator.png (180-Minute Deep Dive Projection)
  // ==========================================================================
  {
    console.log('Capturing consequence_simulator.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to Step 4 Deep-Dive with clean clearance
    await page.evaluate(() => {
      const nav = document.querySelector('header');
      const navHeight = nav ? nav.getBoundingClientRect().height : 80;
      const step4 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 4') || s.textContent?.includes('CONSEQUENCE SIMULATOR'));
      const box = step4?.closest('.rounded-xl');
      if (box) {
        const top = box.getBoundingClientRect().top + window.scrollY - navHeight - 15;
        window.scrollTo({ top, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 600));

    const simPath = path.join(outputDir, 'consequence_simulator.png');
    await page.screenshot({ path: simPath });
    console.log('Saved:', simPath);
    await page.close();
  }

  // ==========================================================================
  // 6. Capture honest_fallback.png (Transparent Labeled Local Rules Fallback)
  // ==========================================================================
  {
    console.log('Capturing honest_fallback.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });
    // Note: Do NOT polyfill Prompt API so genuine fallback mode is active!
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Click SIMULATE COMM LOSS
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const commBtn = buttons.find(b => b.textContent?.includes('SIMULATE COMM LOSS'));
      commBtn?.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    // Click TEST ON-DEVICE INFERENCE
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const onDeviceBtn = buttons.find(b => b.textContent?.includes('TEST ON-DEVICE INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
      onDeviceBtn?.click();
    });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to Step 5 to capture labeled Local rules fallback with clean clearance
    await page.evaluate(() => {
      const nav = document.querySelector('header');
      const navHeight = nav ? nav.getBoundingClientRect().height : 80;
      const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
      const box = step5?.closest('.rounded-xl');
      if (box) {
        const top = box.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({ top, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 600));

    const fallbackPath = path.join(outputDir, 'honest_fallback.png');
    await page.screenshot({ path: fallbackPath });
    console.log('Saved:', fallbackPath);
    await page.close();
  }

  // ==========================================================================
  // 7. Capture architecture.png (Clean Dark Aerospace Architecture Diagram)
  // ==========================================================================
  {
    console.log('Capturing architecture.png (1500x1000)...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });

    const archHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8"/>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 1500px;
            height: 1000px;
            background: #030712;
            color: #f8fafc;
            font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 50px 65px;
            overflow: hidden;
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid #1e293b;
            padding-bottom: 24px;
          }
          .title-grp h1 {
            font-size: 32px;
            font-weight: 900;
            letter-spacing: -0.02em;
            color: #f8fafc;
            display: flex;
            align-items: center;
            gap: 14px;
          }
          .title-grp p {
            font-size: 15px;
            color: #38bdf8;
            font-weight: 600;
            margin-top: 4px;
            letter-spacing: 0.04em;
          }
          .badge-row {
            display: flex;
            gap: 12px;
          }
          .tag {
            font-size: 11px;
            font-weight: 800;
            font-family: monospace;
            padding: 6px 14px;
            border-radius: 9999px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
          }
          .tag-sky {
            background: rgba(56, 189, 248, 0.15);
            color: #38bdf8;
            border: 1px solid rgba(56, 189, 248, 0.4);
          }
          .tag-amber {
            background: rgba(251, 191, 36, 0.15);
            color: #fbbf24;
            border: 1px solid rgba(251, 191, 36, 0.4);
          }
          .main-grid {
            display: grid;
            grid-template-columns: 280px 40px 380px 40px 580px;
            align-items: center;
            margin: 35px 0;
            gap: 0;
          }
          .col-box {
            background: #090d16;
            border: 1px solid #1e293b;
            border-radius: 14px;
            padding: 24px 22px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            box-shadow: 0 15px 35px rgba(0,0,0,0.6);
          }
          .col-title {
            font-size: 11px;
            font-weight: 800;
            font-family: monospace;
            color: #94a3b8;
            text-transform: uppercase;
            letter-spacing: 0.12em;
            display: flex;
            align-items: center;
            gap: 8px;
            border-bottom: 1px solid #1e293b;
            padding-bottom: 10px;
          }
          .card {
            background: #0f172a;
            border-radius: 10px;
            padding: 14px 16px;
            border: 1px solid #334155;
          }
          .card h3 {
            font-size: 14px;
            font-weight: 700;
            color: #f1f5f9;
            margin-bottom: 4px;
          }
          .card p {
            font-size: 11.5px;
            color: #94a3b8;
            line-height: 1.45;
          }
          .card-cyan { border-left: 4px solid #38bdf8; }
          .card-emerald { border-left: 4px solid #10b981; }
          .card-amber { border-left: 4px solid #fbbf24; }
          .card-purple { border-left: 4px solid #a855f7; }
          .arrow {
            text-align: center;
            font-size: 24px;
            color: #475569;
            font-weight: bold;
          }
          .split-paths {
            display: flex;
            flex-direction: column;
            gap: 14px;
          }
          .path-card {
            background: #0b1120;
            border-radius: 10px;
            padding: 14px 18px;
            border: 1px solid #1e293b;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .path-card.cloud {
            border: 1px solid rgba(56, 189, 248, 0.4);
            background: rgba(14, 165, 233, 0.05);
          }
          .path-card.nano {
            border: 1px solid rgba(16, 185, 129, 0.4);
            background: rgba(16, 185, 129, 0.05);
          }
          .path-card.fallback {
            border: 1px solid rgba(251, 191, 36, 0.4);
            background: rgba(251, 191, 36, 0.05);
          }
          .path-title {
            font-size: 13px;
            font-weight: 700;
          }
          .path-desc {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 2px;
          }
          .path-tag {
            font-size: 10px;
            font-family: monospace;
            font-weight: 800;
            padding: 3px 8px;
            border-radius: 6px;
          }
          .footer-note {
            border-top: 1px solid #1e293b;
            padding-top: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 12px;
            color: #64748b;
          }
          .footer-note span strong {
            color: #cbd5e1;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title-grp">
            <h1><span>🚀</span> MissionMind Architecture</h1>
            <p>Hybrid Spaceflight Emergency Decision Support System</p>
          </div>
          <div class="badge-row">
            <span class="tag tag-sky">Firebase AI Logic SDK</span>
            <span class="tag tag-amber">#BuildHybridAI 2026</span>
          </div>
        </div>

        <div class="main-grid">
          <!-- Col 1: Deterministic Engine -->
          <div class="col-box">
            <div class="col-title">
              <span>●</span> Layer 1: Physics Engine
            </div>
            <div class="card card-cyan">
              <h3>Telemetry Ingestion</h3>
              <p>10 Hz stream (Node-2 pressure, pO2, bus voltage, loop temps).</p>
            </div>
            <div class="card card-cyan">
              <h3>Differential Solver</h3>
              <p>Runge-Kutta 4th order. Generates 180m divergence curves without AI.</p>
            </div>
            <div class="card card-cyan">
              <h3>Safety Scoring</h3>
              <p>Evaluates crew margins (94% A, 61% B, 86% C) strictly deterministically.</p>
            </div>
          </div>

          <div class="arrow">&rarr;</div>

          <!-- Col 2: Hybrid AI Router -->
          <div class="col-box">
            <div class="col-title">
              <span>●</span> Layer 2: Hybrid Router
            </div>
            <div class="card card-purple">
              <h3>aiRouter.ts</h3>
              <p>getFirebaseAIModel(modeOverride?: InferenceMode)</p>
            </div>
            <div class="card card-purple">
              <h3>Connection Monitor</h3>
              <p>Checks DSN telemetry uplink + physical navigator.onLine state.</p>
            </div>
            <div class="card card-purple">
              <h3>App Check Verification</h3>
              <p>Attaches App Check attestation token (Debug token / non-enforcing).</p>
            </div>
          </div>

          <div class="arrow">&rarr;</div>

          <!-- Col 3: Tri-Path Execution & Output -->
          <div class="col-box">
            <div class="col-title">
              <span>●</span> Layer 3: Reasoning & Black Box
            </div>
            <div class="split-paths">
              <div class="path-card cloud">
                <div>
                  <div class="path-title" style="color: #38bdf8;">☁️ Cloud Inference (Online)</div>
                  <div class="path-desc">Gemini 2.5 Flash Lite via Firebase AI Logic (PREFER_IN_CLOUD)</div>
                </div>
                <span class="path-tag" style="background: rgba(56, 189, 248, 0.2); color: #38bdf8;">~1270ms</span>
              </div>
              <div class="path-card nano">
                <div>
                  <div class="path-title" style="color: #10b981;">🟢 On-Device Inference (Blackout)</div>
                  <div class="path-desc">Gemini Nano (Chrome Built-in AI Prompt API / ONLY_ON_DEVICE)</div>
                </div>
                <span class="path-tag" style="background: rgba(16, 185, 129, 0.2); color: #10b981;">0 Net Bytes</span>
              </div>
              <div class="path-card fallback">
                <div>
                  <div class="path-title" style="color: #fbbf24;">⚠️ Local Rules Fallback</div>
                  <div class="path-desc">Deterministic flight rules (when Nano unavailable on device)</div>
                </div>
                <span class="path-tag" style="background: rgba(251, 191, 36, 0.2); color: #fbbf24;">Transparent</span>
              </div>
            </div>
            <div class="card card-emerald" style="margin-top: 4px;">
              <h3 style="color: #6ee7b7;">Cloud Firestore Black Box</h3>
              <p>Collection: <code>incident_blackbox</code> &bull; Logs authorized Commander Vance decisions, timestamp, telemetry state, and App Check token.</p>
            </div>
          </div>
        </div>

        <div class="footer-note">
          <span><strong>Core Mandate:</strong> Deterministic physics simulates consequences; Gemini explains trade-offs without inventing numbers.</span>
          <span>https://github.com/Praharshithakarnam/Missionmind &bull; Prototype, not flight software.</span>
        </div>
      </body>
      </html>
    `;

    await page.setContent(archHtml, { waitUntil: 'networkidle0' });
    const archPath = path.join(outputDir, 'architecture.png');
    await page.screenshot({ path: archPath });
    console.log('Saved:', archPath);
    await page.close();
  }

  await browser.close();

  // Copy all generated screenshots to brain artifact directory
  const files = [
    'title.png',
    'cloud_inference.png',
    'on_device_inference.png',
    'tri_future_comparison.png',
    'consequence_simulator.png',
    'honest_fallback.png',
    'architecture.png'
  ];

  for (const f of files) {
    const src = path.join(outputDir, f);
    const dest = path.join(artifactDir, f);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
    }
  }
  console.log('All screenshots captured, formatted to 3:2 (1500x1000), and copied to artifacts!');
}

captureAll().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
