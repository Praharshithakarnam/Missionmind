import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\41c08076-cb05-41e0-b68b-a0104706a7db';

async function diagnose() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const errors = [];
  const logs = [];
  const failedRequests = [];

  page.on('pageerror', err => {
    errors.push({ type: 'UNCAUGHT_PAGE_ERROR', message: err.message, stack: err.stack });
    console.error('BROWSER PAGE ERROR:', err);
  });

  page.on('console', msg => {
    logs.push({ type: msg.type(), text: msg.text() });
    if (msg.type() === 'error') {
      console.error('BROWSER CONSOLE ERROR:', msg.text());
    } else {
      console.log(`BROWSER CONSOLE [${msg.type()}]:`, msg.text());
    }
  });

  page.on('requestfailed', req => {
    failedRequests.push({ url: req.url(), failure: req.failure()?.errorText });
    console.error('FAILED NETWORK REQUEST:', req.url(), req.failure()?.errorText);
  });

  page.on('response', res => {
    if (res.status() >= 400) {
      console.error(`HTTP ${res.status()} on ${res.url()}`);
    }
  });

  console.log('Navigating to http://localhost:5173 ...');
  try {
    const response = await page.goto('http://localhost:5173', { waitUntil: 'networkidle2', timeout: 15000 });
    console.log('HTTP Status:', response.status());
  } catch (err) {
    console.error('Navigation error:', err.message);
  }

  await new Promise(r => setTimeout(r, 2000));

  const screenshotPath = path.join(artifactDir, 'vite_diagnostic_screenshot.png');
  await page.screenshot({ path: screenshotPath });
  console.log('Saved screenshot to:', screenshotPath);

  const title = await page.title();
  const bodyTextLength = await page.evaluate(() => document.body.innerText.length);
  const rootContent = await page.evaluate(() => document.getElementById('root')?.innerHTML.substring(0, 300));

  console.log('--- DIAGNOSTIC RESULTS ---');
  console.log('Page Title:', title);
  console.log('Body Text Length:', bodyTextLength);
  console.log('Root HTML Preview:', rootContent);
  console.log('Total Errors:', errors.length);
  console.log('Total Failed Requests:', failedRequests.length);

  await browser.close();
}

diagnose().catch(err => {
  console.error('Diagnostic failed:', err);
  process.exit(1);
});
