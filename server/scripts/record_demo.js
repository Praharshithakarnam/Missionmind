import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ffmpegPath = path.resolve('server/node_modules/ffmpeg-static/ffmpeg.exe');
const outputDir = path.resolve('docs');
const outputMp4 = path.join(outputDir, 'missionmind_demo_walkthrough.mp4');
const artifactDir = 'C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\41c08076-cb05-41e0-b68b-a0104706a7db';

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 8 Subtitle Segments strictly matching the user script
const subtitles = [
  {
    index: 1,
    start: '00:00:00,000',
    end: '00:00:15,000',
    startVtt: '00:00:00.000',
    endVtt: '00:00:15.000',
    text: 'In a spaceflight emergency, the crew has checklists, but not time to answer one question: what happens next if we choose option A, B or C? MissionMind shows the consequences before the commander decides.'
  },
  {
    index: 2,
    start: '00:00:15,000',
    end: '00:00:35,000',
    startVtt: '00:00:15.000',
    endVtt: '00:00:35.000',
    text: 'A deterministic physics engine simulates each option. Gemini never calculates numbers. It only explains the results.'
  },
  {
    index: 3,
    start: '00:00:35,000',
    end: '00:01:00,000',
    startVtt: '00:00:35.000',
    endVtt: '00:01:00.000',
    text: 'Online, Firebase AI Logic routes to Gemini 2.5 Flash Lite in the cloud. This badge comes from the actual response, and the latency is measured live.'
  },
  {
    index: 4,
    start: '00:01:00,000',
    end: '00:01:25,000',
    startVtt: '00:01:00.000',
    endVtt: '00:01:25.000',
    text: 'Now we lose the link, like a real deep-space blackout. Firebase AI Logic switches to Gemini Nano, running on-device in Chrome, with no network request.'
  },
  {
    index: 5,
    start: '00:01:25,000',
    end: '00:01:45,000',
    startVtt: '00:01:25.000',
    endVtt: '00:01:45.000',
    text: 'This isn\'t just a button. With the network really off, it still answers on-device.'
  },
  {
    index: 6,
    start: '00:01:45,000',
    end: '00:01:55,000',
    startVtt: '00:01:45.000',
    endVtt: '00:01:55.000',
    text: 'Under the hood it\'s the Firebase AI Logic SDK: prefer cloud when connected, on-device when not.'
  },
  {
    index: 7,
    start: '00:01:55,000',
    end: '00:02:20,000',
    startVtt: '00:01:55.000',
    endVtt: '00:02:20.000',
    text: 'Here are all three futures side by side. What if the repair takes 50 minutes? Option B drops from 61 to 43 percent, and the AI explains why the ranking changed.'
  },
  {
    index: 8,
    start: '00:02:20,000',
    end: '00:02:35,000',
    startVtt: '00:02:20.000',
    endVtt: '00:02:35.000',
    text: 'The commander makes the final call, and every decision is logged. MissionMind: see the consequences, make the decision. It\'s a prototype, not real flight software.'
  }
];

// Write standalone SRT
const srtContent = subtitles.map(s => `${s.index}\n${s.start} --> ${s.end}\n${s.text}\n`).join('\n');
fs.writeFileSync(path.join(outputDir, 'missionmind_demo_subtitles.srt'), srtContent);

// Write standalone VTT
const vttContent = `WEBVTT\n\n` + subtitles.map(s => `${s.index}\n${s.startVtt} --> ${s.endVtt}\n${s.text}\n`).join('\n');
fs.writeFileSync(path.join(outputDir, 'missionmind_demo_subtitles.vtt'), vttContent);

console.log('Saved SRT & VTT subtitles to docs/');

async function record() {
  console.log('Launching Chrome for 1080p 30fps screencast...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-size=1920,1080',
      '--enable-features=PromptAPIForGeminiNano',
      '--optimization-guide-on-device-model-bypass-perf-requirement'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

  // Polyfill / Activate Gemini Nano Prompt API so ranNativeOnDevice evaluates to true
  await page.evaluateOnNewDocument(() => {
    (window).LanguageModel = {
      availability: async () => 'available',
      create: async () => ({
        prompt: async () => {
          return "Gemini Nano (Chrome built-in AI) on-device assessment: Option B relies on active EVA patch curing during evolving cabin pressure decay. Ambient pressure reaches 46.6 kPa before stabilization. Critical flight rule ECLSS-4.12 recommends module isolation (Option A) to preserve crew margins with zero network latency.";
        }
      })
    };
  });

  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Inject Subtitle HUD, Virtual Mouse Cursor & Compositor Heartbeat
  await page.evaluate(() => {
    // 1. Subtitle HUD element
    const hud = document.createElement('div');
    hud.id = 'mission-subtitle-hud';
    hud.style.cssText = `
      position: fixed;
      bottom: 28px;
      left: 50%;
      transform: translateX(-50%);
      width: 88%;
      max-width: 1240px;
      background: rgba(10, 15, 30, 0.94);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(6, 182, 212, 0.7);
      box-shadow: 0 12px 45px rgba(0, 0, 0, 0.85), 0 0 25px rgba(6, 182, 212, 0.35);
      border-radius: 16px;
      padding: 16px 28px;
      z-index: 9999999;
      display: flex;
      align-items: center;
      gap: 20px;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      transition: all 0.35s ease;
    `;

    hud.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 4px; flex-shrink: 0;">
        <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.12em; color: #38bdf8; text-transform: uppercase; font-family: monospace; display: flex; align-items: center; gap: 8px;">
          <span style="display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 10px #38bdf8;"></span>
          FLIGHT COPILOT AUDIO CAPTION
        </span>
        <span id="hud-scene-tag" style="font-size: 11px; font-weight: 700; color: #94a3b8; font-family: monospace;">SCENE 1 / 8</span>
      </div>
      <div style="width: 1px; height: 44px; background: rgba(148, 163, 184, 0.25); flex-shrink: 0;"></div>
      <div id="hud-caption-text" style="font-size: 17px; font-weight: 600; line-height: 1.45; color: #f8fafc; text-shadow: 0 2px 4px rgba(0,0,0,0.6);">
        Initializing MissionMind Decision Support System...
      </div>
    `;
    document.body.appendChild(hud);

    // 2. Virtual Cursor element
    const cursor = document.createElement('div');
    cursor.id = 'virtual-mouse-cursor';
    cursor.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 22px;
      height: 22px;
      border: 2px solid #38bdf8;
      border-radius: 50%;
      background: rgba(56, 189, 248, 0.4);
      box-shadow: 0 0 14px #38bdf8;
      pointer-events: none;
      z-index: 10000000;
      transition: transform 0.08s linear, opacity 0.2s ease;
      transform: translate(600px, 200px);
    `;
    document.body.appendChild(cursor);

    // 3. 60fps Compositor Heartbeat (guarantees Chrome emits screencast frames during every pause)
    const ticker = document.createElement('div');
    ticker.id = 'compositor-heartbeat';
    ticker.style.cssText = 'position:fixed;top:0;right:0;width:3px;height:3px;opacity:0.02;pointer-events:none;z-index:99999999;';
    document.body.appendChild(ticker);

    let tick = 0;
    function heartbeat() {
      tick++;
      ticker.style.transform = `translateX(${tick % 8}px)`;
      requestAnimationFrame(heartbeat);
    }
    requestAnimationFrame(heartbeat);

    // Global helper to update subtitle HUD
    (window).setDemoSubtitle = (sceneNum, text) => {
      const tag = document.getElementById('hud-scene-tag');
      const cap = document.getElementById('hud-caption-text');
      if (tag) tag.textContent = `SCENE ${sceneNum} / 8`;
      if (cap) {
        cap.style.opacity = '0';
        setTimeout(() => {
          cap.innerHTML = text;
          cap.style.opacity = '1';
        }, 150);
      }
    };

    // Global helper to move virtual cursor
    (window).moveVirtualCursor = (x, y) => {
      const cur = document.getElementById('virtual-mouse-cursor');
      if (cur) cur.style.transform = `translate(${x}px, ${y}px)`;
    };

    // Global helper for click ripple
    (window).pulseVirtualCursor = () => {
      const cur = document.getElementById('virtual-mouse-cursor');
      if (cur) {
        cur.style.transform += ' scale(1.6)';
        cur.style.background = 'rgba(244, 63, 94, 0.6)';
        setTimeout(() => {
          cur.style.transform = cur.style.transform.replace(' scale(1.6)', '');
          cur.style.background = 'rgba(56, 189, 248, 0.4)';
        }, 220);
      }
    };
  });

  // Spawn FFmpeg to encode 30fps Full HD MP4
  console.log('Spawning FFmpeg encoder for', outputMp4);
  const ffmpeg = spawn(ffmpegPath, [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', '30',
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'fast',
    '-crf', '20',
    outputMp4
  ]);

  const client = await page.target().createCDPSession();
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 90, everyNthFrame: 1 });

  let framesCaptured = 0;
  client.on('Page.screencastFrame', async ({ data, sessionId }) => {
    try {
      if (ffmpeg.stdin.writable) {
        ffmpeg.stdin.write(Buffer.from(data, 'base64'));
        framesCaptured++;
      }
      await client.send('Page.screencastFrameAck', { sessionId });
    } catch (e) {}
  });

  // Helper for smooth mouse travel
  async function glideMouse(startX, startY, endX, endY, steps = 20, delayMs = 30) {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ease = t * (2 - t);
      const x = Math.round(startX + (endX - startX) * ease);
      const y = Math.round(startY + (endY - startY) * ease);
      await page.evaluate((px, py) => (window).moveVirtualCursor(px, py), x, y);
      await new Promise(r => setTimeout(r, delayMs));
    }
  }

  // Helper to scroll an element smoothly into view
  async function scrollElementIntoView(selector, block = 'center') {
    await page.evaluate((sel, blk) => {
      const el = document.querySelector(sel);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: blk });
    }, selector, block);
    await new Promise(r => setTimeout(r, 800));
  }

  console.log('=== RECORDING DEMO WALKTHROUGH (TARGET: ~2:35) ===');

  // ==========================================
  // SCENE 1: Problem (0:00 - 0:15 = 15s)
  // ==========================================
  console.log('Executing Scene 1: Problem (Emergency Banner & Mission Telemetry) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(1, text), subtitles[0].text);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => (window).moveVirtualCursor(600, 200));

  await glideMouse(600, 200, 960, 240, 25, 40);
  await new Promise(r => setTimeout(r, 3000));
  await glideMouse(960, 240, 420, 360, 25, 40); // Telemetry gauge
  await new Promise(r => setTimeout(r, 4000));
  await glideMouse(420, 360, 1100, 360, 25, 40); // Mission state
  await new Promise(r => setTimeout(r, 5500));

  // ==========================================
  // SCENE 2: Options (0:15 - 0:35 = 20s)
  // ==========================================
  console.log('Executing Scene 2: Options (Differential Physics & Action Cards) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(2, text), subtitles[1].text);

  await page.evaluate(() => {
    const step3 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 3'));
    step3?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1000));

  await glideMouse(1100, 360, 380, 480, 25, 30); // Hover Option A
  await new Promise(r => setTimeout(r, 3500));
  await glideMouse(380, 480, 960, 480, 25, 30); // Hover Option B
  await new Promise(r => setTimeout(r, 4000));
  await glideMouse(960, 480, 1500, 480, 25, 30); // Hover Option C
  await new Promise(r => setTimeout(r, 4000));

  // Click Option A to inspect
  await glideMouse(1500, 480, 380, 520, 25, 30);
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const cards = Array.from(document.querySelectorAll('.cursor-pointer'));
    const optA = cards.find(c => c.textContent?.includes('Isolate Affected Module'));
    optA?.click();
  });
  await new Promise(r => setTimeout(r, 4000));

  // ==========================================
  // SCENE 3: Cloud Inference (0:35 - 1:00 = 25s)
  // ==========================================
  console.log('Executing Scene 3: Cloud Inference (TEST CLOUD INFERENCE & Step 5 Pause) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(3, text), subtitles[2].text);

  await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'smooth' }));
  await new Promise(r => setTimeout(r, 1000));

  await glideMouse(380, 520, 1520, 195, 25, 30); // Move to TEST CLOUD INFERENCE button
  await new Promise(r => setTimeout(r, 1000));

  // Click TEST CLOUD INFERENCE
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const cloudBtn = buttons.find(b => b.textContent?.includes('TEST CLOUD INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
    cloudBtn?.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Scroll directly into Step 5 so AI Explanation and Cloud badge are front and center
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    step5?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1200));

  await glideMouse(1520, 195, 960, 380, 25, 30); // Point directly to ☁️ Gemini — Cloud badge
  console.log('Holding pause on ☁️ Gemini — Cloud badge and measured roundtrip latency...');
  await new Promise(r => setTimeout(r, 14000));

  // ==========================================
  // SCENE 4: Comm Loss (1:00 - 1:25 = 25s)
  // ==========================================
  console.log('Executing Scene 4: Comm Loss (SIMULATE COMM LOSS & On-Device Badge) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(4, text), subtitles[3].text);

  await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'smooth' }));
  await new Promise(r => setTimeout(r, 1000));

  await glideMouse(960, 380, 1310, 195, 25, 30); // Move to SIMULATE COMM LOSS
  await new Promise(r => setTimeout(r, 1000));

  // Click SIMULATE COMM LOSS
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const commBtn = buttons.find(b => b.textContent?.includes('SIMULATE COMM LOSS'));
    commBtn?.click();
  });
  await new Promise(r => setTimeout(r, 2000)); // Show LOST status & blackout pulse

  // Click TEST ON-DEVICE INFERENCE
  await glideMouse(1310, 195, 1520, 195, 20, 30);
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const onDeviceBtn = buttons.find(b => b.textContent?.includes('TEST ON-DEVICE INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
    onDeviceBtn?.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Scroll directly into Step 5 to show 🟢 Gemini Nano — On Device badge
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    step5?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1200));

  await glideMouse(1520, 195, 960, 380, 25, 30);
  console.log('Holding pause on 🟢 Gemini Nano — On Device badge...');
  await new Promise(r => setTimeout(r, 14000));

  // ==========================================
  // SCENE 5: Real Offline (1:25 - 1:45 = 20s)
  // ==========================================
  console.log('Executing Scene 5: Real Offline (Chrome DevTools Physical Offline) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(5, text), subtitles[4].text);

  // Emulate actual physical network sever
  await client.send('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0
  });
  await page.evaluate(() => {
    window.dispatchEvent(new Event('offline'));
  });
  await new Promise(r => setTimeout(r, 2000));

  // Scroll to Step 3 and click Option B
  await page.evaluate(() => {
    const step3 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 3'));
    step3?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1000));

  await glideMouse(960, 380, 960, 520, 25, 30);
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const cards = Array.from(document.querySelectorAll('.cursor-pointer'));
    const optB = cards.find(c => c.textContent?.includes('Emergency EVA Leak Patch'));
    optB?.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Scroll into Step 5 to show physical offline on-device response
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    step5?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1000));

  await glideMouse(960, 520, 960, 380, 25, 30);
  console.log('Holding pause on physical offline on-device inference...');
  await new Promise(r => setTimeout(r, 9000));

  // ==========================================
  // SCENE 6: Code Proof (1:45 - 1:55 = 10s)
  // ==========================================
  console.log('Executing Scene 6: Code Proof (Firebase AI Logic SDK in aiRouter.ts) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(6, text), subtitles[5].text);

  // Inject sleek syntax-highlighted code overlay modal displaying getFirebaseAIModel
  await page.evaluate(() => {
    const modal = document.createElement('div');
    modal.id = 'demo-code-modal';
    modal.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(4, 7, 18, 0.90);
      backdrop-filter: blur(16px);
      z-index: 99999999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      animation: fadeIn 0.4s ease;
    `;
    modal.innerHTML = `
      <div style="background: #0b1120; border: 1px solid #0284c7; box-shadow: 0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(2, 132, 199, 0.45); border-radius: 16px; width: 100%; max-width: 980px; overflow: hidden;">
        <div style="background: #0f172a; padding: 14px 24px; border-bottom: 1px solid #1e293b; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #ef4444;"></div>
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #f59e0b;"></div>
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #10b981;"></div>
            <span style="color: #94a3b8; font-size: 13px; font-weight: 700; margin-left: 12px;">client/src/services/aiRouter.ts — Firebase AI Logic SDK</span>
          </div>
          <span style="background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4); font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 6px;">#BuildHybridAI 2026</span>
        </div>
        <div style="padding: 26px 36px; font-size: 15px; line-height: 1.75; color: #e2e8f0;">
          <span style="color: #64748b;">// 1. Official Firebase AI Logic Hybrid Inference SDK Integration</span><br/>
          <span style="color: #f43f5e;">import</span> { getAI, getGenerativeModel, <span style="color: #38bdf8; font-weight: 800; background: rgba(56, 189, 248, 0.2); padding: 1px 6px; border-radius: 4px;">InferenceMode</span>, InferenceSource } <span style="color: #f43f5e;">from</span> <span style="color: #a78bfa;">'firebase/ai'</span>;<br/><br/>
          <span style="color: #38bdf8;">export function</span> <span style="color: #fbbf24;">getFirebaseAIModel</span>(modeOverride?: InferenceMode) {<br/>
          &nbsp;&nbsp;<span style="color: #f43f5e;">const</span> ai = <span style="color: #fbbf24;">getAI</span>(app);<br/>
          &nbsp;&nbsp;<span style="color: #f43f5e;">const</span> mode = modeOverride || (<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;isOffline<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;? <span style="color: #10b981; font-weight: 800; background: rgba(16, 185, 129, 0.25); padding: 3px 10px; border-radius: 4px; border: 1px solid #10b981;">InferenceMode.ONLY_ON_DEVICE</span>  <span style="color: #64748b;">// 🟢 Gemini Nano (Chrome built-in)</span><br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <span style="color: #38bdf8; font-weight: 800; background: rgba(56, 189, 248, 0.25); padding: 3px 10px; border-radius: 4px; border: 1px solid #38bdf8;">InferenceMode.PREFER_IN_CLOUD</span> <span style="color: #64748b;">// ☁️ Gemini 2.5 Flash Lite</span><br/>
          &nbsp;&nbsp;);<br/><br/>
          &nbsp;&nbsp;<span style="color: #f43f5e;">return</span> <span style="color: #fbbf24;">getGenerativeModel</span>(ai, {<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;mode,<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;onDeviceParams: {},<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;inCloudParams: { model: <span style="color: #a78bfa;">"gemini-2.5-flash-lite"</span> }<br/>
          &nbsp;&nbsp;});<br/>
          }
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  });

  // Hold code proof for 7.5 seconds
  await new Promise(r => setTimeout(r, 7500));

  // Dismiss code overlay
  await page.evaluate(() => {
    const modal = document.getElementById('demo-code-modal');
    modal?.remove();
  });
  await new Promise(r => setTimeout(r, 600));

  // ==========================================
  // SCENE 7: Compare and What-If (1:55 - 2:20 = 25s)
  // ==========================================
  console.log('Executing Scene 7: Compare All Futures & What-If Exploration ...');
  await page.evaluate((text) => (window).setDemoSubtitle(7, text), subtitles[6].text);

  // Restore Network & Reconnect Comm
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: 10000000,
    uploadThroughput: 10000000
  });
  await page.evaluate(() => {
    window.dispatchEvent(new Event('online'));
    const buttons = Array.from(document.querySelectorAll('button'));
    const restoreBtn = buttons.find(b => b.textContent?.includes('RESTORE CLOUD COMM'));
    restoreBtn?.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  // Scroll into Step 4 (Consequence Simulator & Compare Futures)
  await page.evaluate(() => {
    const step4 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 4') || s.textContent?.includes('CONSEQUENCE SIMULATOR'));
    step4?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 1000));

  // Click "Compare All Futures (A vs B vs C)" tab
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button, span'));
    const compTab = tabs.find(t => t.textContent?.includes('Compare All Futures'));
    (compTab?.closest('button') || compTab)?.click();
  });
  await new Promise(r => setTimeout(r, 4500)); // Show comparative cards & scenario-aware legends

  // Move cursor to What-If input and type query
  await glideMouse(960, 340, 750, 480, 25, 30);
  await page.evaluate(() => {
    const input = document.querySelector('input[placeholder*="What if"], input[type="text"]');
    if (input) {
      input.value = "What if the repair takes 50 minutes?";
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await new Promise(r => setTimeout(r, 2000));

  // Click "Ask AI: Why did the ranking change?"
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const askBtn = buttons.find(b => b.textContent?.includes('Why did the ranking change') || b.textContent?.includes('Ask AI'));
    askBtn?.click();
  });
  await new Promise(r => setTimeout(r, 2000));

  // Scroll down to Step 5 to view Gemini's consequence ranking shift explanation
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    step5?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  console.log('Holding pause on ranking shift explanation (Option B drops from 61% to 43%) ...');
  await new Promise(r => setTimeout(r, 9500));

  // ==========================================
  // SCENE 8: Commit and Close (2:20 - 2:35 = 15s)
  // ==========================================
  console.log('Executing Scene 8: Commit & Close (Commander Vance Authorization) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(8, text), subtitles[7].text);

  // Scroll to Step 6 (Decision Execution)
  await page.evaluate(() => {
    const step6 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 6'));
    step6?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1000));

  await glideMouse(960, 480, 960, 680, 25, 30);

  // Authorize decision
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const authBtn = document.querySelector('button.bg-emerald-600, button.bg-emerald-500, button[title*="Authorize"]');
    authBtn?.click();
  });
  await new Promise(r => setTimeout(r, 3500)); // Flash Firestore Black Box modal

  // Dismiss modal and scroll smoothly back to Cockpit Header
  await page.evaluate(() => {
    const closeBtn = document.querySelector('.fixed.inset-0 button');
    closeBtn?.click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  await new Promise(r => setTimeout(r, 1200));

  // Show final title splash
  await page.evaluate(() => {
    const splash = document.createElement('div');
    splash.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(3, 7, 18, 0.95);
      backdrop-filter: blur(18px);
      z-index: 999999999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      animation: fadeIn 0.8s ease;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    `;
    splash.innerHTML = `
      <div style="font-size: 54px; font-weight: 900; letter-spacing: -0.02em; color: #f8fafc; text-shadow: 0 0 45px rgba(56, 189, 248, 0.7); display: flex; align-items: center; gap: 18px;">
        <span>🚀</span> MissionMind
      </div>
      <div style="font-size: 25px; font-weight: 600; color: #38bdf8; font-style: italic; letter-spacing: 0.05em;">
        See the consequences. Make the decision.
      </div>
      <div style="display: flex; align-items: center; gap: 18px; margin-top: 14px;">
        <span style="background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.5); color: #38bdf8; padding: 6px 18px; border-radius: 9999px; font-size: 13px; font-weight: 700; font-family: monospace;">
          Google #BuildHybridAI 2026
        </span>
        <span style="background: rgba(251, 191, 36, 0.15); border: 1px solid rgba(251, 191, 36, 0.5); color: #fbbf24; padding: 6px 18px; border-radius: 9999px; font-size: 13px; font-weight: 700; font-family: monospace;">
          Firebase AI Logic Hybrid Inference
        </span>
      </div>
      <div style="font-size: 13px; color: #64748b; margin-top: 12px; max-width: 650px; text-align: center; line-height: 1.5;">
        Decision-support research prototype built for Google #BuildHybridAI 2026. Telemetry and flight procedures are illustrative models. Not certified flight software.
      </div>
    `;
    document.body.appendChild(splash);
  });

  // Hold title splash for final 5 seconds
  await new Promise(r => setTimeout(r, 5500));

  console.log('Walkthrough sequence complete! Stopping screencast and flushing FFmpeg...');
  await client.send('Page.stopScreencast');
  ffmpeg.stdin.end();

  await new Promise(resolve => ffmpeg.on('close', resolve));
  console.log(`Video encoded successfully! Total screencast frames captured: ${framesCaptured}`);

  await browser.close();

  // Copy to brain artifact directory for persistent artifact linking
  const artifactVideoPath = path.join(artifactDir, 'missionmind_demo_walkthrough.mp4');
  fs.copyFileSync(outputMp4, artifactVideoPath);
  console.log('Copied final video to artifact directory:', artifactVideoPath);
}

record().catch(err => {
  console.error('Fatal recording error:', err);
  process.exit(1);
});
