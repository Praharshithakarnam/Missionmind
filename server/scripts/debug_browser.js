import puppeteer from 'puppeteer-core';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function test() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle0' });
  const html = await page.content();
  console.log('HTML LENGTH:', html.length);
  const root = await page.$('#root');
  const rootHtml = await page.evaluate(el => el.innerHTML, root);
  console.log('ROOT HTML LENGTH:', rootHtml.length);
  if (rootHtml.length < 500) {
    console.log('ROOT INNER:', rootHtml);
  }
  await browser.close();
}

test().catch(console.error);
