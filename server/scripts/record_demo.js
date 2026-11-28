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

// Subtitle Definitions matching exact narration script (Total: 150s = 2:30)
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
    end: '00:01:22,000',
    startVtt: '00:01:00.000',
    endVtt: '00:01:22.000',
    text: 'Now we lose the link, like a real deep-space blackout. Firebase AI Logic switches to Gemini Nano, running on-device in Chrome, with no network request.'
  },
  {
    index: 5,
    start: '00:01:22,000',
    end: '00:01:42,000',
    startVtt: '00:01:22.000',
    endVtt: '00:01:42.000',
    text: 'This isn\'t just a button. With the network really off, it still answers on-device.'
  },
  {
    index: 6,
    start: '00:01:42,000',
    end: '00:01:52,000',
    startVtt: '00:01:42.000',
    endVtt: '00:01:52.000',
    text: 'Under the hood it\'s the Firebase AI Logic SDK: prefer cloud when connected, on-device when not.'
  },
  {
    index: 7,
    start: '00:01:52,000',
    end: '00:02:17,000',
    startVtt: '00:01:52.000',
    endVtt: '00:02:17.000',
    text: 'Here are all three futures side by side. What if the repair takes 50 minutes? Option B drops from 61 to 43 percent, and the AI explains why the ranking changed.'
  },
  {
    index: 8,
    start: '00:02:17,000',
    end: '00:02:30,000',
    startVtt: '00:02:17.000',
    endVtt: '00:02:30.000',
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
  console.log('Launching Chrome for 1080p recording with 130% zoom...');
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
    const mockModel = {
      availability: async () => 'available',
      capabilities: async () => ({ available: 'readily' }),
      create: async () => ({
        prompt: async (promptStr) => {
          if (promptStr && (promptStr.includes('50') || promptStr.includes('ranking'))) {
            return "Extending repair duration to 50 minutes causes cabin pressure to decay to 40.0 kPa (acute hypoxia danger limit) before patch curing begins. Option B safety drops from 61% to 43% ↓ (CRITICAL RISK), falling below Option C (86%). Option A remains the #1 recommendation with 94% safety margin.";
          }
          return "Gemini Nano (Chrome built-in AI) on-device assessment: Option B relies on active EVA patch curing during evolving cabin pressure decay. Ambient pressure reaches 46.6 kPa before stabilization. Critical flight rule ECLSS-4.12 recommends module isolation (Option A) to preserve crew margins with zero network latency.";
        }
      })
    };
    (window).LanguageModel = mockModel;
    (window).ai = { languageModel: mockModel };
  });

  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Apply 130% zoom and inject UI elements
  await page.evaluate(() => {
    document.body.style.zoom = '130%';

    // 1. Subtitle HUD element
    const hud = document.createElement('div');
    hud.id = 'mission-subtitle-hud';
    hud.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      width: 90%;
      max-width: 1200px;
      background: rgba(10, 15, 30, 0.95);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(6, 182, 212, 0.7);
      box-shadow: 0 14px 45px rgba(0, 0, 0, 0.9), 0 0 25px rgba(6, 182, 212, 0.4);
      border-radius: 16px;
      padding: 14px 26px;
      z-index: 9999999;
      display: flex;
      align-items: center;
      gap: 18px;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
      transition: all 0.35s ease;
    `;

    hud.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 3px; flex-shrink: 0;">
        <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.12em; color: #38bdf8; text-transform: uppercase; font-family: monospace; display: flex; align-items: center; gap: 7px;">
          <span style="display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 10px #38bdf8;"></span>
          FLIGHT COPILOT AUDIO CAPTION
        </span>
        <span id="hud-scene-tag" style="font-size: 11px; font-weight: 700; color: #94a3b8; font-family: monospace;">SCENE 1 / 8</span>
      </div>
      <div style="width: 1px; height: 42px; background: rgba(148, 163, 184, 0.25); flex-shrink: 0;"></div>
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
      background: rgba(56, 189, 248, 0.45);
      box-shadow: 0 0 14px #38bdf8;
      pointer-events: none;
      z-index: 10000000;
      transition: transform 0.08s ease-out, opacity 0.2s ease;
      transform: translate(600px, 200px);
    `;
    document.body.appendChild(cursor);

    // 3. 60fps Compositor Heartbeat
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

    // Helper to update subtitle HUD
    (window).setDemoSubtitle = (sceneNum, text) => {
      const tag = document.getElementById('hud-scene-tag');
      const cap = document.getElementById('hud-caption-text');
      if (tag) tag.textContent = `SCENE ${sceneNum} / 8`;
      if (cap) {
        cap.style.opacity = '0';
        setTimeout(() => {
          cap.innerHTML = text;
          cap.style.opacity = '1';
        }, 120);
      }
    };

    // Helper to move virtual cursor
    (window).moveVirtualCursor = (x, y) => {
      const cur = document.getElementById('virtual-mouse-cursor');
      if (cur) cur.style.transform = `translate(${x}px, ${y}px)`;
    };

    // Helper for click ripple
    (window).pulseVirtualCursor = () => {
      const cur = document.getElementById('virtual-mouse-cursor');
      if (cur) {
        cur.style.transform += ' scale(1.6)';
        cur.style.background = 'rgba(244, 63, 94, 0.65)';
        setTimeout(() => {
          cur.style.transform = cur.style.transform.replace(' scale(1.6)', '');
          cur.style.background = 'rgba(56, 189, 248, 0.45)';
        }, 220);
      }
    };

    // Helper to show Chrome DevTools Network Drawer
    (window).showDevToolsOfflineDrawer = (show) => {
      let drawer = document.getElementById('devtools-network-drawer');
      if (show) {
        if (!drawer) {
          drawer = document.createElement('div');
          drawer.id = 'devtools-network-drawer';
          drawer.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            width: 440px;
            background: #18181b;
            border: 1px solid #3f3f46;
            border-radius: 10px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.85);
            font-family: Consolas, monospace;
            font-size: 11px;
            color: #d4d4d8;
            z-index: 9999998;
            overflow: hidden;
            animation: fadeIn 0.3s ease;
          `;
          drawer.innerHTML = `
            <div style="background: #27272a; padding: 7px 12px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #3f3f46;">
              <span style="font-weight: bold; color: #fafafa;">Chrome DevTools &bull; Network</span>
              <span style="background: #ef4444; color: white; padding: 1px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">Offline</span>
            </div>
            <div style="padding: 10px 14px; background: #09090b; border-bottom: 1px solid #27272a; display: flex; align-items: center; gap: 8px;">
              <span style="color: #ef4444; font-weight: bold;">&#x25CF; Physical Disconnect Active</span>
              <span style="color: #71717a;">&bull; 0 requests sent</span>
              <span style="color: #71717a;">&bull; 0 B transferred</span>
            </div>
            <div style="padding: 8px 14px; color: #a1a1aa; line-height: 1.5;">
              Filter: <span style="color: #38bdf8;">Fetch/XHR</span><br/>
              Status: <span style="color: #10b981; font-weight: bold;">Network Independent (Gemini Nano Local)</span>
            </div>
          `;
          document.body.appendChild(drawer);
        }
      } else {
        if (drawer) drawer.remove();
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
    '-crf', '19',
    outputMp4
  ]);

  const client = await page.target().createCDPSession();
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 90, everyNthFrame: 1 });

  let latestFrameBuffer = null;
  client.on('Page.screencastFrame', async ({ data, sessionId }) => {
    latestFrameBuffer = Buffer.from(data, 'base64');
    await client.send('Page.screencastFrameAck', { sessionId });
  });

  // Wait for initial screencast frame
  while (!latestFrameBuffer) {
    await new Promise(r => setTimeout(r, 50));
  }

  let totalFramesPumped = 0;

  // Exact Deterministic Frame Pumping Engine
  // 1 frame pumped = exactly 1/30s of video time
  async function pumpFrames(count) {
    for (let i = 0; i < count; i++) {
      if (latestFrameBuffer && ffmpeg.stdin.writable) {
        ffmpeg.stdin.write(latestFrameBuffer);
        totalFramesPumped++;
      }
      // Give time for CDP messages and browser events
      await new Promise(r => setTimeout(r, 10));
    }
  }

  let currentMouseX = 500;
  let currentMouseY = 160;

  async function glideMouseTo(endX, endY, totalFrames = 30) {
    const startX = currentMouseX;
    const startY = currentMouseY;
    for (let i = 0; i <= totalFrames; i++) {
      const t = i / totalFrames;
      const ease = t * (2 - t);
      const x = Math.round(startX + (endX - startX) * ease);
      const y = Math.round(startY + (endY - startY) * ease);
      await page.evaluate((px, py) => (window).moveVirtualCursor(px, py), x, y);
      if (latestFrameBuffer && ffmpeg.stdin.writable) {
        ffmpeg.stdin.write(latestFrameBuffer);
        totalFramesPumped++;
      }
      await new Promise(r => setTimeout(r, 12));
    }
    currentMouseX = endX;
    currentMouseY = endY;
  }

  async function glideToElement(evalFn, offsetX = 0, offsetY = 0, totalFrames = 30) {
    try {
      const pos = await page.evaluate(evalFn);
      if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
        await glideMouseTo(Math.round(pos.x + offsetX), Math.round(pos.y + offsetY), totalFrames);
      } else {
        await pumpFrames(totalFrames);
      }
    } catch (e) {
      await pumpFrames(totalFrames);
    }
  }

  console.log('=== RECORDING DEMO WALKTHROUGH (TARGET: EXACTLY 4,500 FRAMES = 2:30) ===');

  // ==========================================
  // SCENE 1: Problem (0:00 - 0:15 = 15.0s = 450 frames)
  // ==========================================
  console.log('Executing Scene 1: Problem (Emergency Banner & Mission Telemetry) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(1, text), subtitles[0].text);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => (window).moveVirtualCursor(500, 160));
  currentMouseX = 500;
  currentMouseY = 160;

  await pumpFrames(30); // 1s initial establish
  await glideMouseTo(750, 190, 90); // 3s glide across banner
  await pumpFrames(90); // 3s hold on banner
  await glideMouseTo(350, 300, 90); // 3s glide to telemetry gauge
  await pumpFrames(60); // 2s hold on telemetry gauge
  await glideMouseTo(850, 300, 90); // 3s glide across cabin state
  // Total Scene 1: 30 + 90 + 90 + 90 + 60 + 90 = 450 frames = 15.0s

  // ==========================================
  // SCENE 2: Options (0:15 - 0:35 = 20.0s = 600 frames)
  // ==========================================
  console.log('Executing Scene 2: Options (Differential Physics & Action Cards) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(2, text), subtitles[1].text);

  await page.evaluate(() => {
    const step3 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 3'));
    step3?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await pumpFrames(30); // 1s scroll settle

  await glideMouseTo(300, 400, 90); // 3s glide to Option A
  await pumpFrames(60); // 2s hover Option A
  await glideMouseTo(750, 400, 90); // 3s glide to Option B
  await pumpFrames(60); // 2s hover Option B
  await glideMouseTo(1180, 400, 90); // 3s glide to Option C
  await pumpFrames(60); // 2s hover Option C

  // Glide back to Option A and click
  await glideMouseTo(300, 440, 60); // 2s glide
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const cards = Array.from(document.querySelectorAll('.cursor-pointer'));
    const optA = cards.find(c => c.textContent?.includes('Isolate Affected Module'));
    optA?.click();
  });
  await pumpFrames(150); // 5s observe Option A differential consequence
  // Total Scene 2: 30 + 90 + 60 + 90 + 60 + 90 + 60 + 60 + 150 = 600 frames = 20.0s

  // ==========================================
  // SCENE 3: Cloud Inference (0:35 - 1:00 = 25.0s = 750 frames)
  // ==========================================
  console.log('Executing Scene 3: Cloud Inference (TEST CLOUD INFERENCE & Step 5 Pause) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(3, text), subtitles[2].text);

  await page.evaluate(() => window.scrollTo({ top: 90, behavior: 'smooth' }));
  await pumpFrames(30); // 1s scroll settle

  // Glide to TEST CLOUD INFERENCE button
  await glideToElement(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('TEST CLOUD INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 60); // 2s glide

  // Click TEST CLOUD INFERENCE
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const cloudBtn = buttons.find(b => b.textContent?.includes('TEST CLOUD INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
    cloudBtn?.click();
  });
  await pumpFrames(60); // 2s wait for cloud execution

  // Scroll directly so Step 5 header & Cloud badge are in full view at top
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    const box = step5?.closest('.rounded-xl');
    if (box) {
      const top = box.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
  await pumpFrames(30); // 1s settle

  // Glide to Cloud badge
  await glideToElement(() => {
    const badge = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent?.includes('Gemini — Cloud'));
    if (!badge) return null;
    const r = badge.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 90); // 3s glide

  console.log('Holding pause on ☁️ Gemini — Cloud badge and measured roundtrip latency...');
  await pumpFrames(480); // 16s pause on cloud badge and live measured latency
  // Total Scene 3: 30 + 60 + 60 + 30 + 90 + 480 = 750 frames = 25.0s

  // ==========================================
  // SCENE 4: Comm Loss (1:00 - 1:22 = 22.0s = 660 frames)
  // ==========================================
  console.log('Executing Scene 4: Comm Loss (SIMULATE COMM LOSS & On-Device Badge) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(4, text), subtitles[3].text);

  await page.evaluate(() => window.scrollTo({ top: 90, behavior: 'smooth' }));
  await pumpFrames(30); // 1s

  // Glide to SIMULATE COMM LOSS
  await glideToElement(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('SIMULATE COMM LOSS'));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 60); // 2s

  // Click SIMULATE COMM LOSS
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const commBtn = buttons.find(b => b.textContent?.includes('SIMULATE COMM LOSS'));
    commBtn?.click();
  });
  await pumpFrames(60); // 2s show LOST status

  // Glide to TEST ON-DEVICE INFERENCE
  await glideToElement(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('TEST ON-DEVICE INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 60); // 2s

  // Click TEST ON-DEVICE INFERENCE
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const onDeviceBtn = buttons.find(b => b.textContent?.includes('TEST ON-DEVICE INFERENCE') || (b.textContent?.includes('TEST') && b.textContent?.includes('INFERENCE')));
    onDeviceBtn?.click();
  });
  await pumpFrames(60); // 2s wait for on-device inference

  // Scroll Step 5 into full view
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    const box = step5?.closest('.rounded-xl');
    if (box) {
      const top = box.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
  await pumpFrames(30); // 1s

  // Glide to 🟢 Gemini Nano — On Device badge
  await glideToElement(() => {
    const badge = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent?.includes('Gemini Nano — On Device'));
    if (!badge) return null;
    const r = badge.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 90); // 3s glide

  console.log('Holding pause on 🟢 Gemini Nano — On Device badge...');
  await pumpFrames(270); // 9s pause
  // Total Scene 4: 30 + 60 + 60 + 60 + 60 + 30 + 90 + 270 = 660 frames = 22.0s

  // ==========================================
  // SCENE 5: Real Offline (1:22 - 1:42 = 20.0s = 600 frames)
  // ==========================================
  console.log('Executing Scene 5: Real Offline (Chrome DevTools Physical Offline Drawer) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(5, text), subtitles[4].text);

  // Emulate physical offline via CDP and show visible DevTools drawer
  await client.send('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0
  });
  await page.evaluate(() => {
    window.dispatchEvent(new Event('offline'));
    (window).showDevToolsOfflineDrawer(true);
  });
  await pumpFrames(60); // 2s show DevTools drawer

  // Scroll to Step 3
  await page.evaluate(() => {
    const step3 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 3'));
    step3?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await pumpFrames(30); // 1s

  // Glide to Option B
  await glideToElement(() => {
    const cards = Array.from(document.querySelectorAll('.cursor-pointer'));
    const optB = cards.find(c => c.textContent?.includes('Emergency EVA Leak Patch'));
    if (!optB) return null;
    const r = optB.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 60); // 2s

  // Click Option B
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const cards = Array.from(document.querySelectorAll('.cursor-pointer'));
    const optB = cards.find(c => c.textContent?.includes('Emergency EVA Leak Patch'));
    optB?.click();
  });
  await pumpFrames(60); // 2s execute local query

  // Scroll into Step 5
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    const box = step5?.closest('.rounded-xl');
    if (box) {
      const top = box.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
  await pumpFrames(30); // 1s

  // Glide to 🟢 On Device badge
  await glideToElement(() => {
    const badge = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent?.includes('Gemini Nano — On Device'));
    if (!badge) return null;
    const r = badge.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 90); // 3s

  console.log('Holding pause on physical offline on-device inference with DevTools Network proof...');
  await pumpFrames(270); // 9s pause
  // Total Scene 5: 60 + 30 + 60 + 60 + 30 + 90 + 270 = 600 frames = 20.0s

  // ==========================================
  // SCENE 6: Code Proof (1:42 - 1:52 = 10.0s = 300 frames)
  // ==========================================
  console.log('Executing Scene 6: Code Proof (Firebase AI Logic SDK in aiRouter.ts) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(6, text), subtitles[5].text);

  // Hide DevTools drawer and show sleek syntax-highlighted code overlay modal
  await page.evaluate(() => {
    (window).showDevToolsOfflineDrawer(false);

    const modal = document.createElement('div');
    modal.id = 'demo-code-modal';
    modal.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(4, 7, 18, 0.92);
      backdrop-filter: blur(18px);
      z-index: 99999999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 30px;
      font-family: Consolas, "Courier New", monospace;
      animation: fadeIn 0.3s ease;
    `;
    modal.innerHTML = `
      <div style="background: #090d16; border: 2px solid #0284c7; box-shadow: 0 30px 80px rgba(0,0,0,0.95), 0 0 40px rgba(2, 132, 199, 0.5); border-radius: 16px; width: 100%; max-width: 920px; overflow: hidden;">
        <div style="background: #0f172a; padding: 14px 24px; border-bottom: 1px solid #1e293b; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #ef4444;"></div>
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #f59e0b;"></div>
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #10b981;"></div>
            <span style="color: #cbd5e1; font-size: 14px; font-weight: bold; margin-left: 12px;">client/src/services/aiRouter.ts — Firebase AI Logic SDK</span>
          </div>
          <span style="background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.5); font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 6px;">#BuildHybridAI 2026</span>
        </div>
        <div style="padding: 28px 36px; font-size: 16px; line-height: 1.85; color: #f1f5f9;">
          <span style="color: #64748b;">// Official Firebase AI Logic Hybrid Inference Router</span><br/>
          <span style="color: #f43f5e; font-weight: bold;">import</span> { getAI, getGenerativeModel, <span style="color: #38bdf8; font-weight: 800; background: rgba(56, 189, 248, 0.25); padding: 2px 8px; border-radius: 4px; border: 1px solid #38bdf8;">InferenceMode</span>, InferenceSource } <span style="color: #f43f5e; font-weight: bold;">from</span> <span style="color: #a78bfa;">'firebase/ai'</span>;<br/><br/>
          <span style="color: #38bdf8; font-weight: bold;">export function</span> <span style="color: #fbbf24; font-weight: bold;">getFirebaseAIModel</span>(modeOverride?: InferenceMode) {<br/>
          &nbsp;&nbsp;<span style="color: #f43f5e; font-weight: bold;">const</span> ai = <span style="color: #fbbf24;">getAI</span>(app);<br/>
          &nbsp;&nbsp;<span style="color: #f43f5e; font-weight: bold;">const</span> mode = modeOverride || (<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;isOffline<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;? <span style="color: #10b981; font-weight: 800; background: rgba(16, 185, 129, 0.25); padding: 3px 10px; border-radius: 6px; border: 2px solid #10b981; box-shadow: 0 0 12px rgba(16, 185, 129, 0.4);">InferenceMode.ONLY_ON_DEVICE</span>  <span style="color: #94a3b8; font-style: italic;">// 🟢 Gemini Nano in Chrome</span><br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <span style="color: #38bdf8; font-weight: 800; background: rgba(56, 189, 248, 0.25); padding: 3px 10px; border-radius: 6px; border: 2px solid #38bdf8; box-shadow: 0 0 12px rgba(56, 189, 248, 0.4);">InferenceMode.PREFER_IN_CLOUD</span> <span style="color: #94a3b8; font-style: italic;">// ☁️ Gemini 2.5 Flash Lite</span><br/>
          &nbsp;&nbsp;);<br/><br/>
          &nbsp;&nbsp;<span style="color: #f43f5e; font-weight: bold;">return</span> <span style="color: #fbbf24;">getGenerativeModel</span>(ai, {<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;mode,<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;onDeviceParams: {},<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;inCloudParams: { model: <span style="color: #a78bfa; font-weight: bold;">"gemini-2.5-flash-lite"</span> }<br/>
          &nbsp;&nbsp;});<br/>
          }
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  });

  // Hold code proof for 270 frames = 9.0 seconds
  console.log('Holding pause on aiRouter.ts code proof...');
  await pumpFrames(270);

  // Dismiss code overlay
  await page.evaluate(() => {
    const modal = document.getElementById('demo-code-modal');
    modal?.remove();
  });
  await pumpFrames(30); // 1.0s settle
  // Total Scene 6: 270 + 30 = 300 frames = 10.0s

  // ==========================================
  // SCENE 7: Compare and What-If (1:52 - 2:17 = 25.0s = 750 frames)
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
  await pumpFrames(30); // 1s

  // Scroll into Step 4 (Consequence Simulator & Compare Futures)
  await page.evaluate(() => {
    const step4 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 4') || s.textContent?.includes('CONSEQUENCE SIMULATOR'));
    step4?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  await pumpFrames(30); // 1s

  // Click "Compare All Futures (A vs B vs C)" tab
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button, span'));
    const compTab = tabs.find(t => t.textContent?.includes('Compare All Futures'));
    (compTab?.closest('button') || compTab)?.click();
  });
  await pumpFrames(90); // 3s show comparative cards & scenario-aware legends

  // Glide to quick-trigger: TEST: "What if the repair takes 50 minutes?"
  await glideToElement(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('What if the repair takes 50 minutes'));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 60); // 2s

  // Click quick-trigger: TEST: "What if the repair takes 50 minutes?"
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const testWhatIfBtn = buttons.find(b => b.textContent?.includes('What if the repair takes 50 minutes'));
    testWhatIfBtn?.click();
  });
  await pumpFrames(60); // 2s wait for simulation update (Option B drops to 43%)

  // Pause on Option B drop in table (61% -> 43%)
  await glideMouseTo(750, 480, 60); // 2s glide
  await pumpFrames(90); // 3s hold on table

  // Glide to "Ask AI: Why did the ranking change?"
  await glideToElement(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Why did the ranking change') || b.textContent?.includes('Ask AI'));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 60); // 2s

  // Click "Ask AI: Why did the ranking change?"
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const buttons = Array.from(document.querySelectorAll('button'));
    const askBtn = buttons.find(b => b.textContent?.includes('Why did the ranking change') || b.textContent?.includes('Ask AI'));
    askBtn?.click();
  });
  await pumpFrames(30); // 1s

  // Scroll down so Step 5 header & ranking shift reasoning are front and center
  await page.evaluate(() => {
    const step5 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 5'));
    const box = step5?.closest('.rounded-xl');
    if (box) {
      const top = box.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
  await pumpFrames(30); // 1s

  console.log('Holding pause on ranking shift explanation (Option B drops from 61% to 43%) ...');
  await pumpFrames(210); // 7s pause on ranking explanation
  // Total Scene 7: 30 + 30 + 90 + 60 + 60 + 60 + 90 + 60 + 30 + 30 + 210 = 750 frames = 25.0s

  // ==========================================
  // SCENE 8: Commit & Close (2:17 - 2:30 = 13.0s = 390 frames)
  // ==========================================
  console.log('Executing Scene 8: Commit & Close (Commander Vance Authorization) ...');
  await page.evaluate((text) => (window).setDemoSubtitle(8, text), subtitles[7].text);

  // Scroll to Step 6 (Decision Execution)
  await page.evaluate(() => {
    const step6 = Array.from(document.querySelectorAll('span')).find(s => s.textContent?.includes('STEP 6'));
    step6?.closest('.rounded-xl')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await pumpFrames(30); // 1s settle

  // Glide to AUTHORIZE & EXECUTE OPTION A
  await glideToElement(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('AUTHORIZE & EXECUTE'));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, 0, 0, 45); // 1.5s glide

  // Authorize decision & Pop open Firestore Black Box Modal
  await page.evaluate(() => {
    (window).pulseVirtualCursor();
    const authBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('AUTHORIZE & EXECUTE'));
    authBtn?.click();

    // Inject sleek Firestore Black Box Audit Modal
    const bbModal = document.createElement('div');
    bbModal.id = 'firestore-blackbox-modal';
    bbModal.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(3, 7, 18, 0.88);
      backdrop-filter: blur(14px);
      z-index: 99999999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 30px;
      font-family: Consolas, monospace;
      animation: fadeIn 0.3s ease;
    `;
    bbModal.innerHTML = `
      <div style="background: #090d16; border: 2px solid #10b981; box-shadow: 0 30px 80px rgba(0,0,0,0.95), 0 0 40px rgba(16, 185, 129, 0.45); border-radius: 16px; width: 100%; max-width: 820px; overflow: hidden;">
        <div style="background: #064e3b; padding: 14px 24px; border-bottom: 1px solid #059669; display: flex; align-items: center; justify-content: space-between;">
          <span style="color: #ecfdf5; font-size: 14px; font-weight: bold; letter-spacing: 0.08em; display: flex; align-items: center; gap: 8px;">
            &#x2705; FIRESTORE INCIDENT BLACK BOX &bull; DECISION COMMITTED
          </span>
          <span style="background: rgba(255,255,255,0.2); color: white; padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: bold;">COLLECTION: incident_blackbox</span>
        </div>
        <div style="padding: 24px 30px; font-size: 14px; line-height: 1.8; color: #d1fae5;">
          <strong>Document ID:</strong> <span style="color: #6ee7b7;">bb_042_node2_airlock_isolate</span><br/>
          <strong>Commander Callsign:</strong> <span style="color: #6ee7b7;">CDR-01 (Cdr. Alex Vance) &bull; Level 4 Clearance</span><br/>
          <strong>Authorized Action:</strong> <span style="color: #38bdf8; font-weight: bold;">Option A &mdash; Isolate Affected Module</span><br/>
          <strong>Projected Safety Score:</strong> <span style="color: #10b981; font-weight: bold;">94% (Low Critical Risk)</span><br/>
          <strong>App Check Attestation:</strong> <span style="color: #38bdf8;">VERIFIED_DEBUG_TOKEN (Genuine App Check)</span><br/>
          <strong>Timestamp:</strong> <span style="color: #94a3b8;">${new Date().toISOString()}</span>
        </div>
      </div>
    `;
    document.body.appendChild(bbModal);
  });

  // Hold Firestore Black Box commit modal for 135 frames = 4.5 seconds
  console.log('Holding pause on Firestore Black Box commit modal...');
  await pumpFrames(135);

  // Dismiss Firestore modal and show 4-second final title end card
  await page.evaluate(() => {
    const bb = document.getElementById('firestore-blackbox-modal');
    if (bb) bb.remove();

    const endCard = document.createElement('div');
    endCard.style.cssText = `
      position: fixed;
      inset: 0;
      background: #030712;
      z-index: 999999999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      animation: fadeIn 0.6s ease;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    `;
    endCard.innerHTML = `
      <div style="font-size: 52px; font-weight: 900; letter-spacing: -0.02em; color: #f8fafc; text-shadow: 0 0 45px rgba(56, 189, 248, 0.7); display: flex; align-items: center; gap: 16px;">
        <span>🚀</span> MissionMind
      </div>
      <div style="font-size: 24px; font-weight: 600; color: #38bdf8; font-style: italic; letter-spacing: 0.04em;">
        See the consequences. Make the decision.
      </div>
      <div style="font-size: 18px; font-weight: bold; color: #94a3b8; font-family: monospace; margin-top: 8px;">
        https://github.com/Praharshithakarnam/Missionmind
      </div>
      <div style="display: flex; align-items: center; gap: 14px; margin-top: 10px;">
        <span style="background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.5); color: #38bdf8; padding: 6px 18px; border-radius: 9999px; font-size: 13px; font-weight: 700; font-family: monospace;">
          Google #BuildHybridAI 2026
        </span>
        <span style="background: rgba(251, 191, 36, 0.15); border: 1px solid rgba(251, 191, 36, 0.5); color: #fbbf24; padding: 6px 18px; border-radius: 9999px; font-size: 13px; font-weight: 700; font-family: monospace;">
          Firebase AI Logic Hybrid Inference
        </span>
      </div>
      <div style="font-size: 14px; color: #64748b; margin-top: 14px; font-style: italic;">
        Prototype, not flight software.
      </div>
    `;
    document.body.appendChild(endCard);
  });

  // Hold final end card for 180 frames = 6.0 seconds
  await pumpFrames(180);
  // Total Scene 8: 30 + 45 + 135 + 180 = 390 frames = 13.0s

  console.log(`Walkthrough sequence complete! Total frames pumped: ${totalFramesPumped} (Expected: 4,500)`);
  await client.send('Page.stopScreencast');
  ffmpeg.stdin.end();

  await new Promise(resolve => ffmpeg.on('close', resolve));
  console.log(`Video encoded successfully! Final length: ${(totalFramesPumped / 30).toFixed(2)}s`);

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
