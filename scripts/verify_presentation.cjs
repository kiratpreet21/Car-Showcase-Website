const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
let pixelmatch = require('pixelmatch');
if (typeof pixelmatch !== 'function' && pixelmatch.default) {
  pixelmatch = pixelmatch.default;
}

const REF_URL = 'http://localhost:8080/presentation.html';
const REACT_URL = 'http://localhost:5173/presentation';

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 900 },
  { width: 900, height: 900 },
  { width: 768, height: 900 },
  { width: 560, height: 900 }
];

const DIFF_DIR = path.join(__dirname, '../artifacts/diffs_presentation');
if (!fs.existsSync(DIFF_DIR)) {
  fs.mkdirSync(DIFF_DIR, { recursive: true });
}

async function preparePageForCapture(page) {
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.id = 'test-freeze-style';
    style.innerHTML = `
      *, *::before, *::after {
        -webkit-transition: none !important;
        -moz-transition: none !important;
        -o-transition: none !important;
        -ms-transition: none !important;
        transition: none !important;
        -webkit-animation: none !important;
        -moz-animation: none !important;
        -o-animation: none !important;
        -ms-animation: none !important;
        animation: none !important;
        caret-color: transparent !important;
      }
    `;
    document.head.appendChild(style);
  });
}

async function runTests() {
  console.log('=== STARTING STEP 5: PRESENTATION VERIFICATION ===\n');
  const browser = await chromium.launch({ headless: true });

  const results = {
    slideCount: 0,
    nextPrevButtons: false,
    keyboardNav: false,
    pixelDiffs: []
  };

  try {
    // -------------------------------------------------------------
    // TEST 1: Navigation Controls (Buttons & Keyboard)
    // -------------------------------------------------------------
    console.log('--- TEST 1: Deck Navigation (Buttons & Keyboard) ---');
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(REACT_URL, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);

      // Verify initial state
      let ctrText = await page.textContent('#ctr');
      console.log(`Initial slide counter: "${ctrText}"`);
      results.slideCount = await page.evaluate(() => document.querySelectorAll('.slide').length);

      // Click Next 8 times to reach Slide 9
      for (let s = 1; s <= 8; s++) {
        await page.click('#nx');
        await page.waitForTimeout(100);
      }
      ctrText = await page.textContent('#ctr');
      console.log(`After 8 Next clicks: "${ctrText}"`);

      const reachedLast = ctrText.includes('Slide 9 / 9');

      // Click Prev 8 times to return to Slide 1
      for (let s = 1; s <= 8; s++) {
        await page.click('#pv');
        await page.waitForTimeout(100);
      }
      ctrText = await page.textContent('#ctr');
      console.log(`After 8 Prev clicks: "${ctrText}"`);
      const returnedFirst = ctrText.includes('Slide 1 / 9');

      results.nextPrevButtons = reachedLast && returnedFirst;
      console.log(`Button navigation: ${results.nextPrevButtons ? 'PASS' : 'FAIL'}`);

      // Test Keyboard Navigation
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(100);
      const afterArrowRight = await page.textContent('#ctr');

      await page.keyboard.press('Space');
      await page.waitForTimeout(100);
      const afterSpace = await page.textContent('#ctr');

      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(100);
      const afterArrowLeft = await page.textContent('#ctr');

      console.log(`Keyboard: ArrowRight="${afterArrowRight}", Space="${afterSpace}", ArrowLeft="${afterArrowLeft}"`);
      results.keyboardNav = (
        afterArrowRight.includes('Slide 2') &&
        afterSpace.includes('Slide 3') &&
        afterArrowLeft.includes('Slide 2')
      );
      console.log(`Keyboard navigation: ${results.keyboardNav ? 'PASS' : 'FAIL'}`);

      await page.close();
    }

    // -------------------------------------------------------------
    // TEST 2: Full-Page Pixel Diff Across 5 Viewports
    // -------------------------------------------------------------
    console.log('\n--- TEST 2: Full-Page Pixel Diff Across 5 Viewports ---');

    for (const vp of VIEWPORTS) {
      const pageRef = await browser.newPage({ viewport: vp });
      const pageReact = await browser.newPage({ viewport: vp });

      await pageRef.goto(REF_URL, { waitUntil: 'domcontentloaded' });
      await pageReact.goto(REACT_URL, { waitUntil: 'domcontentloaded' });

      await pageRef.waitForTimeout(400);
      await pageReact.waitForTimeout(400);

      await preparePageForCapture(pageRef);
      await preparePageForCapture(pageReact);

      const refBuf = await pageRef.screenshot();
      const reactBuf = await pageReact.screenshot();

      const imgRef = PNG.sync.read(refBuf);
      const imgReact = PNG.sync.read(reactBuf);

      const targetWidth = Math.max(imgRef.width, imgReact.width);
      const targetHeight = Math.max(imgRef.height, imgReact.height);

      const pad = (img, w, h) => {
        if (img.width === w && img.height === h) return img;
        const padded = new PNG({ width: w, height: h });
        PNG.bitblt(img, padded, 0, 0, img.width, img.height, 0, 0);
        return padded;
      };

      const finalRef = pad(imgRef, targetWidth, targetHeight);
      const finalReact = pad(imgReact, targetWidth, targetHeight);

      const diff = new PNG({ width: targetWidth, height: targetHeight });
      const diffPixels = pixelmatch(
        finalRef.data,
        finalReact.data,
        diff.data,
        targetWidth,
        targetHeight,
        { threshold: 0.1 }
      );

      const totalPixels = targetWidth * targetHeight;
      const diffPercent = (diffPixels / totalPixels) * 100;

      const diffPath = path.join(DIFF_DIR, `diff_${vp.width}.png`);
      fs.writeFileSync(diffPath, PNG.sync.write(diff));

      console.log(`Viewport ${vp.width}px (${targetWidth}x${targetHeight}): diff = ${diffPercent.toFixed(4)}% (${diffPixels} px)`);
      results.pixelDiffs.push({
        width: vp.width,
        dimensions: `${targetWidth}x${targetHeight}`,
        diffPercent: diffPercent.toFixed(4),
        diffPixels
      });

      await pageRef.close();
      await pageReact.close();
    }

  } finally {
    await browser.close();
  }

  console.log('\n=== PRESENTATION VERIFICATION SUMMARY ===');
  console.log(JSON.stringify(results, null, 2));
}

runTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
