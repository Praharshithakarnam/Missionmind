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
  await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 2 });
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle0' });

  // 1. Capture primary cockpit dashboard view
  const dashPath = path.join(artifactDir, 'missionmind_dashboard.png');
  await page.screenshot({ path: dashPath });
  console.log('Saved dashboard to:', dashPath);

  // 2. Click comparative mode button ("Compare All Futures")
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Compare All Futures')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));
  const compPath = path.join(artifactDir, 'missionmind_comparative.png');
  await page.screenshot({ path: compPath });
  console.log('Saved comparative view to:', compPath);

  // 3. Click "Decision Loop" modal button
  const refreshedButtons = await page.$$('button');
  for (const b of refreshedButtons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Decision Loop')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));
  const loopPath = path.join(artifactDir, 'missionmind_loop_modal.png');
  await page.screenshot({ path: loopPath });
  console.log('Saved loop modal to:', loopPath);

  await browser.close();
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
