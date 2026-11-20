const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch').default || require('pixelmatch');
const { execSync } = require('child_process');

const widths = [1440, 1024, 900, 768, 560];
const screenshotsDir = path.join(__dirname, '../screenshots/fullpage');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function normalizeForFullPage(page) {
  return page.evaluate(() => {
    // 1. Expand cinematic-container so full scrollHeight is rendered into document
    const c = document.querySelector('.cinematic-container');
    if (c) {
      c.style.height = 'auto';
      c.style.overflow = 'visible';
    }
    document.documentElement.style.height = 'auto';
    document.documentElement.style.overflow = 'visible';
    document.body.style.height = 'auto';
    document.body.style.overflow = 'visible';

    // 2. Hide videos to avoid decoding/jitter differences
    document.querySelectorAll('video').forEach(v => {
      v.pause();
      v.style.opacity = '0';
    });

    // 3. Disable animations/transitions
    const style = document.createElement('style');
    style.id = '__disable_anim_full__';
    style.textContent = `
      *, *::before, *::after {
        transition: none !important;
        animation: none !important;
        caret-color: transparent !important;
      }
    `;
    document.head.appendChild(style);

    // 4. Force reveal items to visible
    document.querySelectorAll('.reveal-item, .car-card, .section-header, .stat-item, .contact-container, .discover-headline').forEach(el => {
      el.classList.add('is-visible');
    });

    // 5. Hide loader
    const loader = document.querySelector('.loader-container');
    if (loader) loader.classList.add('loaded', 'loader-skip');
  });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = {
    devDiffs: [],
    prodDiffs: [],
    canaryTest: {},
    themeMorphAndParallax: {},
    repoCheck: {}
  };

  console.log('=== Step 1a: True Full-Page Pixel Diffing (Dev 5173 vs Ref 8080) ===');

  for (const width of widths) {
    // Capture Ref
    const ctxRef = await browser.newContext({ viewport: { width, height: 900 } });
    const pageRef = await ctxRef.newPage();
    await pageRef.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await pageRef.goto('http://localhost:8080/index.html', { waitUntil: 'networkidle' });
    await normalizeForFullPage(pageRef);
    await pageRef.waitForTimeout(600);

    const refBuf = await pageRef.screenshot({ fullPage: true });
    const refPath = path.join(screenshotsDir, `full_ref_${width}.png`);
    fs.writeFileSync(refPath, refBuf);

    // Capture React Dev
    const ctxReact = await browser.newContext({ viewport: { width, height: 900 } });
    const pageReact = await ctxReact.newPage();
    await pageReact.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await pageReact.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
    await normalizeForFullPage(pageReact);
    await pageReact.waitForTimeout(600);

    const reactBuf = await pageReact.screenshot({ fullPage: true });
    const reactPath = path.join(screenshotsDir, `full_react_${width}.png`);
    fs.writeFileSync(reactPath, reactBuf);

    const imgRef = PNG.sync.read(refBuf);
    const imgReact = PNG.sync.read(reactBuf);

    const heightMatch = imgRef.height === imgReact.height;
    const widthMatch = imgRef.width === imgReact.width;

    const diffW = Math.min(imgRef.width, imgReact.width);
    const diffH = Math.min(imgRef.height, imgReact.height);
    const diff = new PNG({ width: diffW, height: diffH });

    const numDiffPixels = pixelmatch(imgRef.data, imgReact.data, diff.data, diffW, diffH, { threshold: 0.1 });
    const totalPixels = diffW * diffH;
    const diffPercent = ((numDiffPixels / totalPixels) * 100).toFixed(4);

    const diffPath = path.join(screenshotsDir, `diff_full_${width}.png`);
    fs.writeFileSync(diffPath, PNG.sync.write(diff));

    results.devDiffs.push({
      width,
      dimensionsRef: `${imgRef.width}x${imgRef.height}`,
      dimensionsReact: `${imgReact.width}x${imgReact.height}`,
      dimensionsMatch: heightMatch && widthMatch,
      totalPixels,
      diffPixels: numDiffPixels,
      diffPercent: parseFloat(diffPercent),
      diffImage: diffPath
    });

    console.log(`Width ${width}px: Ref ${imgRef.width}x${imgRef.height} vs React ${imgReact.width}x${imgReact.height} | Diff: ${diffPercent}% (${numDiffPixels} px)`);

    await ctxRef.close();
    await ctxReact.close();
  }

  // Canary test
  console.log('\n=== Step 1b: Canary Test ===');
  const footerFile = path.join(__dirname, '../src/components/Footer.jsx');
  const originalFooterContent = fs.readFileSync(footerFile, 'utf8');

  // Introduce canary change: bright red border on footer
  const canaryFooterContent = originalFooterContent.replace(
    "style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '60px 0 30px 0' }}",
    "style={{ width: '100%', borderTop: '8px solid #FF0000', padding: '60px 0 30px 0', backgroundColor: '#330000' }}"
  );
  fs.writeFileSync(footerFile, canaryFooterContent);
  console.log('Applied canary modification to Footer.jsx...');

  // Wait for Vite HMR
  await new Promise(r => setTimeout(r, 1500));

  {
    const ctxCanary = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pageCanary = await ctxCanary.newPage();
    await pageCanary.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await pageCanary.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
    await normalizeForFullPage(pageCanary);
    await pageCanary.waitForTimeout(600);

    const canaryBuf = await pageCanary.screenshot({ fullPage: true });
    const canaryPath = path.join(screenshotsDir, 'canary_react_1440.png');
    fs.writeFileSync(canaryPath, canaryBuf);

    const refBuf = fs.readFileSync(path.join(screenshotsDir, 'full_ref_1440.png'));
    const imgRef = PNG.sync.read(refBuf);
    const imgCanary = PNG.sync.read(canaryBuf);

    const diffW = Math.min(imgRef.width, imgCanary.width);
    const diffH = Math.min(imgRef.height, imgCanary.height);
    const diff = new PNG({ width: diffW, height: diffH });

    const numDiffPixels = pixelmatch(imgRef.data, imgCanary.data, diff.data, diffW, diffH, { threshold: 0.1 });
    const diffPercent = ((numDiffPixels / (diffW * diffH)) * 100).toFixed(4);

    const diffPath = path.join(screenshotsDir, 'canary_diff_1440.png');
    fs.writeFileSync(diffPath, PNG.sync.write(diff));

    results.canaryTest = {
      detectedDiff: numDiffPixels > 0,
      diffPixels: numDiffPixels,
      diffPercent: parseFloat(diffPercent),
      diffImage: diffPath
    };
    console.log(`Canary Test Result: Detected ${numDiffPixels} diff pixels (${diffPercent}%)!`);

    await ctxCanary.close();
  }

  // Revert canary modification
  fs.writeFileSync(footerFile, originalFooterContent);
  console.log('Reverted canary modification in Footer.jsx.');
  await new Promise(r => setTimeout(r, 1500));

  // Step 1c: Theme Morph & Parallax at 3 identical scroll positions
  console.log('\n=== Step 1c: Theme Morph and Parallax Comparison ===');
  const scrollTestPositions = [900, 1400, 2000]; // Inside discover, morphing halfway, inside featured

  async function captureScrollMetrics(url) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await p.goto(url, { waitUntil: 'networkidle' });

    const metrics = [];
    for (const scrollY of scrollTestPositions) {
      await p.evaluate((y) => {
        const c = document.querySelector('.cinematic-container');
        if (c) c.scrollTo({ top: y, behavior: 'instant' });
        else window.scrollTo({ top: y, behavior: 'instant' });
      }, scrollY);

      // Wait two animation frames
      await p.evaluate(() => new Promise(resolve => {
        requestAnimationFrame(() => {
          requestAnimationFrame(resolve);
        });
      }));

      const state = await p.evaluate(() => {
        const d = document.getElementById('discover');
        const dCont = document.querySelector('.discover-container');
        const fHead = document.querySelector('#featured .section-header');
        const fGrid = document.querySelector('#featured .car-grid');
        const nav = document.querySelector('.cinematic-nav');

        return {
          themeLight: document.body.classList.contains('theme-light'),
          discoverBg: window.getComputedStyle(d).backgroundColor,
          discoverContainerTransform: window.getComputedStyle(dCont).transform,
          featuredHeaderTransform: window.getComputedStyle(fHead).transform,
          featuredGridTransform: window.getComputedStyle(fGrid).transform,
          navBg: window.getComputedStyle(nav).backgroundColor
        };
      });

      metrics.push({ scrollY, ...state });
    }

    await ctx.close();
    return metrics;
  }

  const refMetrics = await captureScrollMetrics('http://localhost:8080/index.html');
  const reactMetrics = await captureScrollMetrics('http://localhost:5173/');

  results.themeMorphAndParallax = {
    ref: refMetrics,
    react: reactMetrics
  };

  for (let i = 0; i < scrollTestPositions.length; i++) {
    const rm = refMetrics[i];
    const xm = reactMetrics[i];
    console.log(`ScrollY ${rm.scrollY}px:`);
    console.log(`  theme-light: Ref=${rm.themeLight}, React=${xm.themeLight}`);
    console.log(`  discoverBg: Ref=${rm.discoverBg}, React=${xm.discoverBg}`);
    console.log(`  discoverContainerTransform: Ref=${rm.discoverContainerTransform}, React=${xm.discoverContainerTransform}`);
    console.log(`  featuredHeaderTransform: Ref=${rm.featuredHeaderTransform}, React=${xm.featuredHeaderTransform}`);
  }

  // Step 1d: Git count objects & files over 50MB
  console.log('\n=== Step 1d: Git Count Objects and Large Files Check ===');
  const countOutput = execSync('git count-objects -vH', { encoding: 'utf8' });
  const largeFilesOutput = execSync('find public -type f -size +50M -exec ls -lh {} +', { encoding: 'utf8' });

  results.repoCheck = {
    countObjects: countOutput.trim(),
    filesOver50MB: largeFilesOutput.trim().split('\n').filter(Boolean)
  };
  console.log('Count objects:\n', countOutput);
  console.log('Files over 50MB:\n', largeFilesOutput);

  fs.writeFileSync(path.join(__dirname, '../step1_verification_report.json'), JSON.stringify(results, null, 2));
  console.log('Step 1 verification complete! Report saved to step1_verification_report.json.');

  await browser.close();
}

run().catch(err => {
  console.error('Step 1 verification failed:', err);
  process.exit(1);
});
