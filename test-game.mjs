import { chromium } from 'playwright';

const browser = await chromium.launch({
  headless: true,
  executablePath: '/tmp/pw-browsers/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell',
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--disable-software-rasterizer',
    '--disable-web-security',
  ]
});

const page = await browser.newPage();

const errors = [];
page.on('console', msg => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', err => errors.push(`PAGE: ${err.message}`));

try {
  console.log('Navigating...');
  await page.goto('http://localhost:5173/', { timeout: 8000, waitUntil: 'domcontentloaded' });
  console.log('Page loaded');

  await page.waitForSelector('canvas', { timeout: 5000 });
  console.log('Canvas found');

  await page.waitForTimeout(2000);

  const buttons = await page.$$('button');
  console.log(`Buttons found: ${buttons.length}`);
  for (const btn of buttons) {
    console.log(`  "${(await btn.textContent()).trim()}"`);
  }

  const startBtn = await page.$('button');
  if (startBtn) {
    await startBtn.click();
    console.log('Clicked first button');
    await page.waitForTimeout(1500);
  }

  const text = await page.textContent('body');
  console.log(`Gold shown: ${text.includes('💰')}`);
  console.log(`Lives shown: ${text.includes('❤️')}`);
  console.log(`Pause btn shown: ${text.includes('暂停')}`);

  if (errors.length > 0) {
    console.log(`\nErrors (${errors.length}):`);
    errors.forEach(e => console.log(`  ${e}`));
  } else {
    console.log('\nNo JS errors!');
  }
} catch(e) {
  console.log(`Error: ${e.message}`);
  if (errors.length > 0) errors.forEach(e => console.log(`  ${e}`));
}

await browser.close();
console.log('Done');
