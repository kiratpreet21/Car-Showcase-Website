const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch').default || require('pixelmatch');

const widths = [1440, 560];
const screenshotsDir = path.join(__dirname, '../screenshots');

async function testProd() {
  const browser = await chromium.launch({ headless: true });
  const results = {
    networkErrors: [],
    consoleErrors: [],
    pixelDiffs: []
  };

  for (const width of widths) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') results.consoleErrors.push(msg.text());
    });
    page.on('response', res => {
      if (res.status() >= 400 && !res.url().includes('favicon')) {
        results.networkErrors.push(`${res.status()}: ${res.url()}`);
      }
    });

    await page.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });

    // Normalize
    await page.evaluate(() => {
      document.querySelectorAll('video').forEach(v => {
        v.pause();
        v.style.opacity = '0';
      });
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          transition: none !important;
          animation: none !important;
        }
      `;
      document.head.appendChild(style);
      document.querySelectorAll('.reveal-item, .car-card, .section-header, .stat-item, .contact-container, .discover-headline').forEach(el => {
        el.classList.add('is-visible');
      });
      const loader = document.querySelector('.loader-container');
      if (loader) loader.classList.add('loaded', 'loader-skip');
    });
    await page.waitForTimeout(500);

    const prodBuf = await page.screenshot({ fullPage: true });
    const prodPath = path.join(screenshotsDir, `norm_prod_${width}.png`);
    fs.writeFileSync(prodPath, prodBuf);

    // Read normalized reference from Task 1
    const refPath = path.join(screenshotsDir, `norm_ref_${width}.png`);
    if (fs.existsSync(refPath)) {
      const imgRef = PNG.sync.read(fs.readFileSync(refPath));
      const imgProd = PNG.sync.read(prodBuf);

      const matchWidth = Math.min(imgRef.width, imgProd.width);
      const matchHeight = Math.min(imgRef.height, imgProd.height);

      const diff = new PNG({ width: matchWidth, height: matchHeight });
      const numDiffPixels = pixelmatch(
        imgRef.data,
        imgProd.data,
        diff.data,
        matchWidth,
        matchHeight,
        { threshold: 0.1 }
      );

      const totalPixels = matchWidth * matchHeight;
      const diffPercent = ((numDiffPixels / totalPixels) * 100).toFixed(3);
      results.pixelDiffs.push({
        width,
        diffPixels: numDiffPixels,
        totalPixels,
        diffPercent: parseFloat(diffPercent)
      });
      console.log(`Production build at ${width}px: diff ${diffPercent}% (${numDiffPixels} / ${totalPixels} pixels)`);
    }

    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(__dirname, '../prod_verify_results.json'), JSON.stringify(results, null, 2));
  console.log('Production preview check complete!');
}

testProd().catch(err => {
  console.error('Prod test failed:', err);
  process.exit(1);
});
