import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\41c08076-cb05-41e0-b68b-a0104706a7db';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1300, deviceScaleFactor: 2 });
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // 1. Scroll down to Step 5 (AI Explanation) and Step 6 (Decision Execution)
  await page.evaluate(() => {
    window.scrollTo(0, 1600);
  });
  await new Promise(r => setTimeout(r, 800));

  const aiPath = path.join(artifactDir, 'missionmind_ai_structured_output.png');
  await page.screenshot({ path: aiPath });
  console.log('Saved AI structured output to:', aiPath);

  // 2. Click "Audit Assumption Fragility" button
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Audit Assumption Fragility')) {
      await b.click();
      console.log('Clicked Audit Assumption Fragility');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));

  // 3. Click "TEST: PERTURB CONDITIONS (INJECT DIVERGENCE ANOMALY)"
  const buttons2 = await page.$$('button');
  for (const b of buttons2) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('INJECT DIVERGENCE ANOMALY')) {
      await b.click();
      console.log('Clicked INJECT DIVERGENCE ANOMALY');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));

  await page.evaluate(() => {
    window.scrollTo(0, 1800);
  });
  await new Promise(r => setTimeout(r, 600));

  const anomalyPath = path.join(artifactDir, 'missionmind_divergence_monitoring.png');
  await page.screenshot({ path: anomalyPath });
  console.log('Saved divergence monitoring to:', anomalyPath);

  await browser.close();
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
