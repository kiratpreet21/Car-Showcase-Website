const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
let pixelmatch = require('pixelmatch');
if (typeof pixelmatch !== 'function' && pixelmatch.default) {
  pixelmatch = pixelmatch.default;
}

const REF_URL = 'http://localhost:8080/detail.html';
const REACT_URL = 'http://localhost:5173/detail';

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 900 },
  { width: 900, height: 900 },
  { width: 768, height: 900 },
  { width: 560, height: 900 }
];

const DIFF_DIR = path.join(__dirname, '../artifacts/diffs_detail');
if (!fs.existsSync(DIFF_DIR)) {
  fs.mkdirSync(DIFF_DIR, { recursive: true });
}

async function preparePageForCapture(page) {
  await page.evaluate(() => {
    // 1. Disable all CSS animations & transitions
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
      /* Hide 3D canvas container during full-page DOM diff to avoid WebGL frame timing differences */
      #canvas-container, .loader-spinner, #loading3D {
        visibility: hidden !important;
      }
    `;
    document.head.appendChild(style);

    // Expand body/html
    document.documentElement.style.height = 'auto';
    document.documentElement.style.overflow = 'visible';
    document.body.style.height = 'auto';
    document.body.style.overflow = 'visible';
  });
}

async function runTests() {
  console.log('=== STARTING STEP 2: DETAIL PAGE VERIFICATION ===\n');
  const browser = await chromium.launch({ headless: true });

  const results = {
    threeCars: {},
    zipFallback: false,
    memoryLeak: false,
    accordions: false,
    savedConfigJson: false,
    pixelDiffs: []
  };

  try {
    // -------------------------------------------------------------
    // TEST 1: Model Loading (BMW M4, Ferrari 812, McLaren 570S)
    // -------------------------------------------------------------
    console.log('--- TEST 1: Loading All 3 Models ---');
    const carCases = [
      {
        name: 'BMW M4 Competition',
        storage: { name: 'BMW M4 Competition', defaultColor: 'wht', stickerMain: '/BMW sticker 1.png', stickerSecondary: '/BMW sticker 2.png', accel: '4.1 s', speed: '294 km/h', power: '394 / 290' }
      },
      {
        name: 'Ferrari 812 Superfast',
        storage: { name: 'Ferrari 812 Superfast', defaultColor: 'red', stickerMain: '/Ferrari sticker 1.jpg', stickerSecondary: '/Ferrari sticker 2.webp', accel: '2.9 s', speed: '340 km/h', power: '800 / 588' }
      },
      {
        name: 'McLaren 570S',
        storage: { name: 'McLaren 570S', defaultColor: 'lav', stickerMain: '/McLaren sticker 1.png', stickerSecondary: '/McLaren sticker 2.png', accel: '3.1 s', speed: '328 km/h', power: '570 / 419' }
      }
    ];

    for (const car of carCases) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(REACT_URL, { waitUntil: 'domcontentloaded' });
      await page.evaluate((carData) => {
        localStorage.setItem('selectedCar', JSON.stringify(carData));
      }, car.storage);

      await page.reload({ waitUntil: 'domcontentloaded' });

      // Wait for #loading3D to disappear
      let loaded = false;
      try {
        await page.waitForFunction(() => {
          const badge = document.getElementById('loading3D');
          return !badge || badge.style.display === 'none';
        }, { timeout: 15000 });
        loaded = true;
      } catch (e) {
        console.warn(`Timeout waiting for 3D load of ${car.name}`);
      }

      console.log(`Car ${car.name}: 3D Loaded = ${loaded}`);
      results.threeCars[car.name] = loaded;
      await page.close();
    }

    // -------------------------------------------------------------
    // TEST 2: JSZip Fallback for McLaren
    // -------------------------------------------------------------
    console.log('\n--- TEST 2: Testing JSZip Fallback for McLaren ---');
    const mclarenFolder = path.join(__dirname, '../public/mclaren_p1__www.vecarz.com');
    const mclarenTemp = path.join(__dirname, '../public/_temp_mclaren_disabled');
    let renamed = false;

    if (fs.existsSync(mclarenFolder)) {
      fs.renameSync(mclarenFolder, mclarenTemp);
      renamed = true;
    }

    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(REACT_URL, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        localStorage.setItem('selectedCar', JSON.stringify({
          name: 'McLaren 570S',
          defaultColor: 'lav',
          stickerMain: '/McLaren sticker 1.png',
          stickerSecondary: '/McLaren sticker 2.png'
        }));
      });

      await page.reload({ waitUntil: 'domcontentloaded' });

      let zipLoaded = false;
      try {
        await page.waitForFunction(() => {
          const badge = document.getElementById('loading3D');
          return !badge || badge.style.display === 'none';
        }, { timeout: 20000 });
        zipLoaded = true;
      } catch (e) {
        console.warn('Zip fallback wait timeout');
      }

      console.log(`McLaren JSZip Fallback Loading = ${zipLoaded}`);
      results.zipFallback = zipLoaded;
      await page.close();
    } finally {
      if (renamed && fs.existsSync(mclarenTemp)) {
        fs.renameSync(mclarenTemp, mclarenFolder);
      }
    }

    // -------------------------------------------------------------
    // TEST 3: Memory Leak Check (5 transitions Index <-> Detail)
    // -------------------------------------------------------------
    console.log('\n--- TEST 3: Memory Leak Check (Index <-> Detail 5x) ---');
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      let warnings = [];
      page.on('console', (msg) => {
        if (msg.type() === 'warning' || msg.text().includes('WebGL')) {
          warnings.push(msg.text());
        }
      });

      const memorySamples = [];
      for (let i = 1; i <= 5; i++) {
        await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(400);

        await page.goto(REACT_URL, { waitUntil: 'domcontentloaded' });
        // wait for model to load
        await page.waitForFunction(() => {
          const badge = document.getElementById('loading3D');
          return !badge || badge.style.display === 'none';
        }, { timeout: 15000 });

        const mem = await page.evaluate(() => {
          return {
            geometries: window.__threeRenderer?.info.memory.geometries || 0,
            textures: window.__threeRenderer?.info.memory.textures || 0
          };
        });
        memorySamples.push(mem);
        console.log(`Pass ${i}: geometries=${mem.geometries}, textures=${mem.textures}`);
      }

      // Check that geometries and textures do not grow
      const firstSample = memorySamples[0];
      const lastSample = memorySamples[memorySamples.length - 1];
      const stableMemory = (lastSample.geometries <= firstSample.geometries && lastSample.textures <= firstSample.textures);
      const noContextLoss = !warnings.some(w => w.includes('context lost'));

      results.memoryLeak = stableMemory && noContextLoss;
      console.log(`Memory stable (last <= first): ${stableMemory}, No context warnings: ${noContextLoss} => ${results.memoryLeak ? 'PASS' : 'FAIL'}`);
      await page.close();
    }

    // -------------------------------------------------------------
    // TEST 4: Configurator Accordions & State Persistence
    // -------------------------------------------------------------
    console.log('\n--- TEST 4: Accordions & Saved Configuration ---');
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(REACT_URL, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        localStorage.removeItem('selectedCar');
        localStorage.removeItem('savedConfig');
      });
      await page.reload({ waitUntil: 'domcontentloaded' });

      // Check accordions
      const wheelsBodyVisibleBefore = await page.evaluate(() => {
        const body = document.getElementById('wheelOptions');
        return body && window.getComputedStyle(body).display !== 'none';
      });

      // Click Wheels header
      await page.evaluate(() => {
        const header = document.querySelector('.config-panel:nth-child(2) .panel-header');
        if (header) header.click();
      });
      await page.waitForTimeout(300);

      const wheelsBodyVisibleAfter = await page.evaluate(() => {
        const body = document.getElementById('wheelOptions');
        return body && window.getComputedStyle(body).display !== 'none';
      });

      results.accordions = (!wheelsBodyVisibleBefore && wheelsBodyVisibleAfter);
      console.log(`Wheels accordion toggle: ${!wheelsBodyVisibleBefore} -> ${wheelsBodyVisibleAfter} (${results.accordions ? 'PASS' : 'FAIL'})`);

      // Change swatch & select option
      await page.evaluate(() => {
        // select red color
        const redBtn = document.querySelector('.color-btn-wrapper[data-id="red"]');
        if (redBtn) redBtn.click();

        // open options panel
        const optHeader = document.querySelector('.config-panel:nth-child(4) .panel-header');
        if (optHeader) optHeader.click();
      });
      await page.waitForTimeout(300);

      await page.evaluate(() => {
        const perfCb = document.querySelector('.opt-item-cb[data-id="opt_perf"]');
        if (perfCb) perfCb.click();
      });

      // Click Save Configuration
      page.on('dialog', async (dialog) => {
        await dialog.accept();
      });

      await page.evaluate(() => {
        document.getElementById('btnSaveConfig').click();
      });
      await page.waitForTimeout(300);

      const savedJson = await page.evaluate(() => {
        return localStorage.getItem('savedConfig');
      });

      console.log(`savedConfig JSON: ${savedJson}`);
      if (savedJson) {
        const parsed = JSON.parse(savedJson);
        results.savedConfigJson = (parsed.color === 'red' && parsed.options.includes('opt_perf'));
      }
      console.log(`Configuration Saved Correctly: ${results.savedConfigJson ? 'PASS' : 'FAIL'}`);

      await page.close();
    }

    // -------------------------------------------------------------
    // TEST 5: Pixel Diff at 5 Viewports
    // -------------------------------------------------------------
    console.log('\n--- TEST 5: Full-Page Pixel Diff Across 5 Viewports ---');

    for (const vp of VIEWPORTS) {
      const pageRef = await browser.newPage({ viewport: vp });
      const pageReact = await browser.newPage({ viewport: vp });

      // Clear localStorage on both to ensure identical default BMW M4 state
      await pageRef.goto(REF_URL, { waitUntil: 'domcontentloaded' });
      await pageRef.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await pageRef.reload({ waitUntil: 'domcontentloaded' });

      await pageReact.goto(REACT_URL, { waitUntil: 'domcontentloaded' });
      await pageReact.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await pageReact.reload({ waitUntil: 'domcontentloaded' });

      await pageRef.waitForTimeout(1000);
      await pageReact.waitForTimeout(1000);

      await preparePageForCapture(pageRef);
      await preparePageForCapture(pageReact);

      // Force stat numbers to target values on both so animation timing is identical
      await pageRef.evaluate(() => {
        document.getElementById('statAccel').textContent = '4.1';
        document.getElementById('statPower').textContent = '290';
        document.getElementById('statPowerPS').textContent = '394';
        document.getElementById('statSpeed').textContent = '294';
      });
      await pageReact.evaluate(() => {
        document.getElementById('statAccel').textContent = '4.1';
        document.getElementById('statPower').textContent = '290';
        document.getElementById('statPowerPS').textContent = '394';
        document.getElementById('statSpeed').textContent = '294';
      });

      const refBuf = await pageRef.screenshot({ fullPage: true });
      const reactBuf = await pageReact.screenshot({ fullPage: true });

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

  console.log('\n=== DETAIL VERIFICATION SUMMARY ===');
  console.log(JSON.stringify(results, null, 2));
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
