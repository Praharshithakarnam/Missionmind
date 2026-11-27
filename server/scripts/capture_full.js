import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\41c08076-cb05-41e0-b68b-a0104706a7db';

async function captureFull() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 2 });
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Dashboard with Firebase AI Logic pill in navbar & Step 5
  const dashPath = path.join(artifactDir, 'missionmind_firebase_hybrid.png');
  await page.screenshot({ path: dashPath });
  console.log('Saved dashboard to:', dashPath);

  // 2. Open Firebase Hybrid AI modal
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Firebase Hybrid AI')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));
  const firebaseModalPath = path.join(artifactDir, 'missionmind_firebase_modal.png');
  await page.screenshot({ path: firebaseModalPath });
  console.log('Saved firebase modal to:', firebaseModalPath);

  await browser.close();
}

captureFull().catch(console.error);
