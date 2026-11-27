import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\41c08076-cb05-41e0-b68b-a0104706a7db';

async function verifyPhase2() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1300, deviceScaleFactor: 2 });
  
  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Verify Item 8: Structured Mission State (Inspect Structured State JSON)
  console.log('Testing Item 8: Structured Mission State Inspector...');
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Inspect Structured State JSON')) {
      await b.click();
      console.log('Clicked "Inspect Structured State JSON"');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));
  const telemPath = path.join(artifactDir, 'missionmind_phase2_structured_telemetry.png');
  await page.screenshot({ path: telemPath });
  console.log('Saved Item 8 screenshot to:', telemPath);

  // 2. Verify Item 11: Natural-Language What-If Query
  console.log('Testing Item 11: Natural-Language What-If Input...');
  const inputEl = await page.$('input[placeholder*="Ask MissionMind"]');
  if (inputEl) {
    await inputEl.type('What if the repair takes 50 minutes?');
    await new Promise(r => setTimeout(r, 200));
    await page.keyboard.press('Enter');
    console.log('Entered What-If query and pressed Enter');
  }
  await new Promise(r => setTimeout(r, 1500));

  // Scroll to Consequence Simulator
  await page.evaluate(() => {
    const el = document.getElementById('simulation-view');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  const whatIfPath = path.join(artifactDir, 'missionmind_phase2_whatif_natural_language.png');
  await page.screenshot({ path: whatIfPath });
  console.log('Saved Item 11 screenshot to:', whatIfPath);

  // 3. Verify Item 12: Compare A/B/C Futures (Side-by-Side Tri-Future Cards)
  console.log('Testing Item 12: Compare All Futures...');
  const clickedCompare = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Compare All Futures'));
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  });
  console.log('DOM Click on Compare All Futures result:', clickedCompare);
  await new Promise(r => setTimeout(r, 1000));

  // Scroll so both the multi-line comparative chart and Tri-Future cards are visible
  await page.evaluate(() => {
    const el = document.getElementById('simulation-view');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  const compPath = path.join(artifactDir, 'missionmind_phase2_comparative_futures.png');
  await page.screenshot({ path: compPath });
  console.log('Saved Item 12 screenshot to:', compPath);

  // 4. Verify Item 13: Structured AI Response JSON Inspector
  console.log('Testing Item 13: Structured AI Response Schema Inspector...');
  const buttonsSchema = await page.$$('button');
  for (const b of buttonsSchema) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('View Structured JSON')) {
      await b.click();
      console.log('Clicked "{ } View Structured JSON"');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));

  // Scroll into AI explanation panel
  await page.evaluate(() => {
    const headings = Array.from(document.querySelectorAll('h2'));
    const copilotHeading = headings.find(h => h.textContent.includes('MissionMind Copilot'));
    if (copilotHeading) copilotHeading.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  const schemaPath = path.join(artifactDir, 'missionmind_phase2_structured_ai_schema.png');
  await page.screenshot({ path: schemaPath });
  console.log('Saved Item 13 screenshot to:', schemaPath);

  await browser.close();
  console.log('Phase 2 verification completed successfully.');
}

verifyPhase2().catch(err => {
  console.error('Error during Phase 2 verification:', err);
  process.exit(1);
});
