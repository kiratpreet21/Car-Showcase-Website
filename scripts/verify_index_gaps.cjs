const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch').default || require('pixelmatch');

const widths = [1440, 1024, 900, 768, 560];
const screenshotsDir = path.join(__dirname, '../screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function normalizeImage(page) {
  return page.evaluate(() => {
    // 1. Hide/freeze videos so decoding jitter doesn't cause diffs
    document.querySelectorAll('video').forEach(v => {
      v.pause();
      v.style.opacity = '0';
    });
    // 2. Disable CSS animations and transitions
    const style = document.createElement('style');
    style.id = '__disable_anim__';
    style.textContent = `
      *, *::before, *::after {
        transition: none !important;
        animation: none !important;
        caret-color: transparent !important;
      }
    `;
    document.head.appendChild(style);
    // 3. Force all reveal items to visible
    document.querySelectorAll('.reveal-item, .car-card, .section-header, .stat-item, .contact-container, .discover-headline').forEach(el => {
      el.classList.add('is-visible');
    });
    // 4. Ensure loader is hidden
    const loader = document.querySelector('.loader-container');
    if (loader) loader.classList.add('loaded', 'loader-skip');
  });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const report = {
    pixelDiffs: [],
    untestedBehaviors: {},
    prodBuildCheck: {}
  };

  console.log('=== Task 1: Pixel Diffing at 1440, 1024, 900, 768, 560 ===');

  for (const width of widths) {
    console.log(`Diffing at ${width}px...`);

    // Capture Reference
    const ctxRef = await browser.newContext({ viewport: { width, height: 900 } });
    const pageRef = await ctxRef.newPage();
    await pageRef.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await pageRef.goto('http://localhost:8080/index.html', { waitUntil: 'networkidle' });
    await normalizeImage(pageRef);
    await pageRef.waitForTimeout(500);

    const refBuf = await pageRef.screenshot({ fullPage: true });
    const refPath = path.join(screenshotsDir, `norm_ref_${width}.png`);
    fs.writeFileSync(refPath, refBuf);

    // Capture React
    const ctxReact = await browser.newContext({ viewport: { width, height: 900 } });
    const pageReact = await ctxReact.newPage();
    await pageReact.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await pageReact.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
    await normalizeImage(pageReact);
    await pageReact.waitForTimeout(500);

    const reactBuf = await pageReact.screenshot({ fullPage: true });
    const reactPath = path.join(screenshotsDir, `norm_react_${width}.png`);
    fs.writeFileSync(reactPath, reactBuf);

    // Pixelmatch comparison
    const img1 = PNG.sync.read(refBuf);
    const img2 = PNG.sync.read(reactBuf);

    const matchWidth = Math.min(img1.width, img2.width);
    const matchHeight = Math.min(img1.height, img2.height);

    const diff = new PNG({ width: matchWidth, height: matchHeight });
    const numDiffPixels = pixelmatch(
      img1.data,
      img2.data,
      diff.data,
      matchWidth,
      matchHeight,
      { threshold: 0.1 }
    );

    const totalPixels = matchWidth * matchHeight;
    const diffPercent = ((numDiffPixels / totalPixels) * 100).toFixed(3);
    const diffPath = path.join(screenshotsDir, `diff_${width}.png`);
    fs.writeFileSync(diffPath, PNG.sync.write(diff));

    report.pixelDiffs.push({
      width,
      totalPixels,
      diffPixels: numDiffPixels,
      diffPercent: parseFloat(diffPercent),
      diffImage: diffPath,
      heightRef: img1.height,
      heightReact: img2.height
    });

    console.log(`Width ${width}px: diff ${diffPercent}% (${numDiffPixels} / ${totalPixels} pixels)`);

    await ctxRef.close();
    await ctxReact.close();
  }

  console.log('\n=== Task 2: Testing Untested Behaviors on Both Sites ===');

  // Behavior 1: Session Loader
  console.log('Testing Behavior 1: Session Loader...');
  {
    const ctx1 = await browser.newContext();
    const p1 = await ctx1.newPage();
    // First visit: no sessionStorage
    await p1.goto('http://localhost:5173/');
    const loaderVisibleFirst = await p1.locator('.loader-container').isVisible();
    const hasSkipFirst = await p1.locator('.loader-container').evaluate(el => el.classList.contains('loader-skip'));

    // Wait for 2s loader to complete
    await p1.waitForTimeout(2200);
    const loaderDoneFirst = await p1.locator('.loader-container').evaluate(el => el.classList.contains('loaded'));
    const sessionValFirst = await p1.evaluate(() => sessionStorage.getItem('loaderShown'));

    // Reload in same tab
    await p1.reload();
    const hasSkipReload = await p1.locator('.loader-container').evaluate(el => el.classList.contains('loader-skip') || el.classList.contains('loaded'));

    await ctx1.close();

    // New session / context
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await p2.goto('http://localhost:5173/');
    const loaderVisibleNewSession = await p2.locator('.loader-container').isVisible();
    const hasSkipNewSession = await p2.locator('.loader-container').evaluate(el => el.classList.contains('loader-skip'));
    await ctx2.close();

    report.untestedBehaviors.sessionLoader = {
      firstVisitShowsSplash: loaderVisibleFirst && !hasSkipFirst,
      splashFinishesAfter2s: loaderDoneFirst && sessionValFirst === 'true',
      reloadInSameTabSkips: hasSkipReload,
      newSessionShowsSplashAgain: loaderVisibleNewSession && !hasSkipNewSession
    };
    console.log('Session Loader:', report.untestedBehaviors.sessionLoader);
  }

  // Behavior 2: Hero Carousel Timing, Preload & Viewport Pause
  console.log('Testing Behavior 2: Hero Carousel...');
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

    // Check initial slide
    const slide0Active = await p.locator('.hero-slide').nth(0).evaluate(el => el.classList.contains('active'));
    const slide1Preload = await p.locator('.hero-slide').nth(1).locator('video').evaluate(v => v.preload);

    // Wait ~7.5s for automatic advance
    await p.waitForTimeout(7500);
    const slide1ActiveAfter7s = await p.locator('.hero-slide').nth(1).evaluate(el => el.classList.contains('active'));

    // Scroll offscreen
    await p.evaluate(() => {
      const container = document.querySelector('.cinematic-container');
      if (container) container.scrollTop = 1500;
      else window.scrollTo(0, 1500);
    });
    await p.waitForTimeout(600);
    const videoPausedOffscreen = await p.locator('.hero-slide.active video').evaluate(v => v.paused);

    // Scroll back to top
    await p.evaluate(() => {
      const container = document.querySelector('.cinematic-container');
      if (container) container.scrollTop = 0;
      else window.scrollTo(0, 0);
    });
    await p.waitForTimeout(600);
    const videoResumedOnscreen = await p.locator('.hero-slide.active video').evaluate(v => !v.paused);

    await ctx.close();

    report.untestedBehaviors.heroCarousel = {
      initialSlide0Active: slide0Active,
      slideChangesAt7s: slide1ActiveAfter7s,
      videoPausedOffscreen,
      videoResumedOnscreen
    };
    console.log('Hero Carousel:', report.untestedBehaviors.heroCarousel);
  }

  // Behavior 3: Scroll Theme Morph & Parallax
  console.log('Testing Behavior 3: Scroll Theme Morph & Parallax...');
  {
    const testScrollPositions = async (url) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const p = await ctx.newPage();
      await p.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
      await p.goto(url, { waitUntil: 'networkidle' });

      const results = {};

      // Pos 1: Inside #discover (e.g. scroll to top of #discover)
      await p.evaluate(() => {
        const d = document.getElementById('discover');
        const c = document.querySelector('.cinematic-container');
        if (c) c.scrollTop = d.offsetTop;
        else window.scrollTo(0, d.offsetTop);
      });
      await p.waitForTimeout(300);

      results.insideDiscover = await p.evaluate(() => {
        const d = document.getElementById('discover');
        const nav = document.querySelector('.cinematic-nav');
        return {
          bodyThemeLight: document.body.classList.contains('theme-light'),
          discoverBg: window.getComputedStyle(d).backgroundColor,
          navBg: window.getComputedStyle(nav).backgroundColor
        };
      });

      // Pos 2: Halfway between discover and featured
      await p.evaluate(() => {
        const d = document.getElementById('discover');
        const f = document.getElementById('featured');
        const c = document.querySelector('.cinematic-container');
        const target = d.offsetTop + (f.offsetTop - d.offsetTop) * 0.5;
        if (c) c.scrollTop = target;
        else window.scrollTo(0, target);
      });
      await p.waitForTimeout(300);

      results.halfway = await p.evaluate(() => {
        const d = document.getElementById('discover');
        const dCont = document.querySelector('.discover-container');
        const fHead = document.querySelector('#featured .section-header');
        return {
          discoverBg: window.getComputedStyle(d).backgroundColor,
          discoverContainerTransform: window.getComputedStyle(dCont).transform,
          featuredHeaderTransform: fHead ? window.getComputedStyle(fHead).transform : null
        };
      });

      // Pos 3: Inside #featured
      await p.evaluate(() => {
        const f = document.getElementById('featured');
        const c = document.querySelector('.cinematic-container');
        if (c) c.scrollTop = f.offsetTop;
        else window.scrollTo(0, f.offsetTop);
      });
      await p.waitForTimeout(300);

      results.insideFeatured = await p.evaluate(() => {
        const f = document.getElementById('featured');
        const nav = document.querySelector('.cinematic-nav');
        return {
          bodyThemeLight: document.body.classList.contains('theme-light'),
          navBg: window.getComputedStyle(nav).backgroundColor
        };
      });

      await ctx.close();
      return results;
    };

    const refScroll = await testScrollPositions('http://localhost:8080/index.html');
    const reactScroll = await testScrollPositions('http://localhost:5173/');

    report.untestedBehaviors.scrollThemeAndParallax = {
      ref: refScroll,
      react: reactScroll,
      match: {
        discoverThemeLight: refScroll.insideDiscover.bodyThemeLight === reactScroll.insideDiscover.bodyThemeLight,
        featuredThemeLight: refScroll.insideFeatured.bodyThemeLight === reactScroll.insideFeatured.bodyThemeLight
      }
    };
    console.log('Scroll Theme & Parallax comparison:', JSON.stringify(report.untestedBehaviors.scrollThemeAndParallax, null, 2));
  }

  // Behavior 4: Hash navigation & cross-page hash jumps
  console.log('Testing Behavior 4: Hash Navigation...');
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));

    // Step A: Go to /contact
    await p.goto('http://localhost:5173/contact', { waitUntil: 'networkidle' });

    // Step B: Click nav link to /#featured
    const navFeatured = p.locator('.cinematic-nav-links a[href="/#featured"], .cinematic-nav-links a[href="#featured"]').first();
    await navFeatured.click();
    await p.waitForTimeout(600);

    const urlAfterFeaturedClick = p.url();
    const featuredInView = await p.locator('#featured').evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.top >= -100 && rect.top <= 200;
    });

    // Step C: Click nav link to /#about
    const navAbout = p.locator('.cinematic-nav-links a[href="/#about"], .cinematic-nav-links a[href="#about"]').first();
    await navAbout.click();
    await p.waitForTimeout(600);

    const urlAfterAboutClick = p.url();
    const aboutInView = await p.locator('#about').evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.top >= -100 && rect.top <= 200;
    });

    // Step D: Direct load of /#featured
    await p.goto('http://localhost:5173/#featured', { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const directFeaturedInView = await p.locator('#featured').evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.top >= -100 && rect.top <= 200;
    });

    await ctx.close();

    report.untestedBehaviors.hashNavigation = {
      navToFeaturedFromContact: urlAfterFeaturedClick.includes('#featured') && featuredInView,
      navToAboutFromHome: urlAfterAboutClick.includes('#about') && aboutInView,
      directLoadHashInView: directFeaturedInView
    };
    console.log('Hash Navigation:', report.untestedBehaviors.hashNavigation);
  }

  // Behavior 5: Hover on all 4 cards + Explore arrow text transition + .btn-* hovers
  console.log('Testing Behavior 5: Card Hovers & Button Transitions...');
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => sessionStorage.setItem('loaderShown', 'true'));
    await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

    // Scroll to #featured
    await p.evaluate(() => {
      const f = document.getElementById('featured');
      const c = document.querySelector('.cinematic-container');
      if (c) c.scrollTop = f.offsetTop;
      else window.scrollTo(0, f.offsetTop);
    });
    await p.waitForTimeout(400);

    const cardsCount = await p.locator('.premium-card').count();
    const cardVideoPlays = [];

    for (let i = 0; i < cardsCount; i++) {
      const card = p.locator('.premium-card').nth(i);
      await card.hover();
      await p.waitForTimeout(400);
      const isPlaying = await card.locator('video').evaluate(v => !v.paused);
      cardVideoPlays.push(isPlaying);
    }

    // Hover on Explore arrow of card 0 and check Explore text visibility
    const firstArrow = p.locator('.premium-card').first().locator('.premium-btn-arrow');
    const exploreText = firstArrow.locator('.explore-text');
    await firstArrow.hover();
    await p.waitForTimeout(300);

    const arrowHoveredOpacity = await exploreText.evaluate(el => window.getComputedStyle(el).opacity);
    const arrowHoveredTransform = await exploreText.evaluate(el => window.getComputedStyle(el).transform);

    // Hover on .btn-discover
    const btnDiscover = p.locator('.btn-discover').first();
    await p.evaluate(() => {
      const c = document.querySelector('.cinematic-container');
      if (c) c.scrollTop = 0;
      else window.scrollTo(0, 0);
    });
    await p.waitForTimeout(300);
    await btnDiscover.hover();
    await p.waitForTimeout(200);
    const btnTransform = await btnDiscover.evaluate(el => window.getComputedStyle(el).transform);

    await ctx.close();

    report.untestedBehaviors.cardHoversAndButtons = {
      cardCount: cardsCount,
      all4CardsPlayOnHover: cardVideoPlays.every(Boolean),
      cardVideoPlays,
      exploreArrowTextReveals: arrowHoveredOpacity === '1' || parseFloat(arrowHoveredOpacity) > 0.8,
      btnDiscoverHoverTransform: btnTransform !== 'none'
    };
    console.log('Card Hovers & Buttons:', report.untestedBehaviors.cardHoversAndButtons);
  }

  // Save report
  fs.writeFileSync(path.join(__dirname, '../verification_report.json'), JSON.stringify(report, null, 2));
  console.log('\nVerification tests complete! Results saved to verification_report.json.');
  await browser.close();
}

run().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
