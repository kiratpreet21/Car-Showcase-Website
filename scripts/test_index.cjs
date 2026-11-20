const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const widths = [1440, 1024, 900, 768, 560];
const screenshotsDir = path.join(__dirname, 'screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = {
    screenshots: [],
    consoleErrors: { ref: [], react: [] },
    networkErrors: { ref: [], react: [] },
    tests: {}
  };

  for (const width of widths) {
    console.log(`Testing width: ${width}px...`);

    // 1. Reference Site
    const pageRef = await browser.newPage({ viewport: { width, height: 900 } });
    pageRef.on('console', msg => {
      if (msg.type() === 'error') results.consoleErrors.ref.push(msg.text());
    });
    pageRef.on('response', res => {
      if (res.status() >= 400 && !res.url().includes('favicon')) {
        results.networkErrors.ref.push(`${res.status()}: ${res.url()}`);
      }
    });

    await pageRef.addInitScript(() => {
      sessionStorage.setItem('loaderShown', 'true');
    });

    await pageRef.goto('http://localhost:8080/index.html', { waitUntil: 'networkidle' });
    await pageRef.waitForTimeout(1000);

    const refScreenshotPath = path.join(screenshotsDir, `ref_${width}.png`);
    await pageRef.screenshot({ path: refScreenshotPath, fullPage: true });

    // 2. React Site
    const pageReact = await browser.newPage({ viewport: { width, height: 900 } });
    pageReact.on('console', msg => {
      if (msg.type() === 'error') results.consoleErrors.react.push(msg.text());
    });
    pageReact.on('response', res => {
      if (res.status() >= 400 && !res.url().includes('favicon')) {
        results.networkErrors.react.push(`${res.status()}: ${res.url()}`);
      }
    });

    await pageReact.addInitScript(() => {
      sessionStorage.setItem('loaderShown', 'true');
    });

    await pageReact.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
    await pageReact.waitForTimeout(1000);

    const reactScreenshotPath = path.join(screenshotsDir, `react_${width}.png`);
    await pageReact.screenshot({ path: reactScreenshotPath, fullPage: true });

    results.screenshots.push({ width, ref: refScreenshotPath, react: reactScreenshotPath });

    await pageRef.close();
    await pageReact.close();
  }

  // Functional Tests on React Site
  console.log('Running functional tests on React site...');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    sessionStorage.setItem('loaderShown', 'true');
  });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // Test 1: Car Card hover play video
  const firstCard = page.locator('.premium-card').first();
  await firstCard.hover();
  await page.waitForTimeout(500);
  const isVideoPlaying = await firstCard.locator('video').evaluate(v => !v.paused && v.readyState >= 2);
  results.tests.cardHoverVideo = isVideoPlaying;
  console.log(`Test - Card Hover Video Playing: ${isVideoPlaying}`);

  // Test 2: Click Explore button opens Modal with telemetry
  const exploreBtn = firstCard.locator('.premium-btn-arrow');
  await exploreBtn.click();
  await page.waitForTimeout(500);

  const modal = page.locator('#carModal');
  const isModalActive = await modal.evaluate(el => el.classList.contains('active'));
  const modalCarName = await page.locator('#modalCarName').textContent();
  const selectedCarInStorage = await page.evaluate(() => localStorage.getItem('selectedCar'));
  results.tests.modalOpens = isModalActive;
  results.tests.modalCarName = modalCarName;
  results.tests.selectedCarInStorage = !!selectedCarInStorage;
  console.log(`Test - Modal Active: ${isModalActive}, Name: "${modalCarName}", Saved in Storage: ${!!selectedCarInStorage}`);

  // Test 3: Close modal with Escape key
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const isModalClosed = await modal.count() === 0 || !(await modal.evaluate(el => el.classList.contains('active')));
  results.tests.modalClosesOnEscape = isModalClosed;
  console.log(`Test - Modal Closes on Escape: ${isModalClosed}`);

  // Test 4: Mobile Hamburger Menu at 768px
  const mobilePage = await browser.newPage({ viewport: { width: 768, height: 900 } });
  await mobilePage.addInitScript(() => {
    sessionStorage.setItem('loaderShown', 'true');
  });
  await mobilePage.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  const menuCheckbox = mobilePage.locator('#menu-toggle-cb');
  const menuIcon = mobilePage.locator('.menu-icon');
  await menuIcon.click();
  await mobilePage.waitForTimeout(300);
  const isMenuChecked = await menuCheckbox.isChecked();
  results.tests.hamburgerToggle = isMenuChecked;
  console.log(`Test - Mobile Hamburger Toggled: ${isMenuChecked}`);
  await mobilePage.close();

  // Test 5: Route navigation & Back/Forward
  await page.goto('http://localhost:5173/detail.html');
  await page.waitForTimeout(500);
  const detailUrl = page.url();
  results.tests.legacyRedirect = detailUrl.includes('/detail');
  console.log(`Test - Legacy Redirect /detail.html -> ${detailUrl}`);

  await page.goBack();
  await page.waitForTimeout(500);
  const backUrl = page.url();
  results.tests.historyBack = backUrl.endsWith(':5173/');
  console.log(`Test - Browser Back to Home: ${backUrl}`);

  await browser.close();

  fs.writeFileSync(path.join(__dirname, 'test_results.json'), JSON.stringify(results, null, 2));
  console.log('All tests finished successfully. Results saved to test_results.json.');
}

run().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
