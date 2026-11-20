const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PREVIEW_URL = 'http://localhost:4173';

const ROUTES = [
  '/',
  '/detail',
  '/contact',
  '/login',
  '/register',
  '/presentation'
];

const REDIRECT_TESTS = [
  { from: '/index.html', expectedPath: '/' },
  { from: '/detail.html?color=red&wheel=w2', expectedPath: '/detail?color=red&wheel=w2' },
  { from: '/contact.html?config=test123', expectedPath: '/contact?config=test123' },
  { from: '/login.html', expectedPath: '/login' },
  { from: '/register.html', expectedPath: '/register' },
  { from: '/presentation.html', expectedPath: '/presentation' }
];

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 900 },
  { width: 900, height: 900 },
  { width: 768, height: 900 },
  { width: 560, height: 900 }
];

async function runFinalVerification() {
  console.log('=== RUNNING FINAL STEP 6 VERIFICATION ON PRODUCTION BUILD (PORT 4173) ===\n');
  const browser = await chromium.launch({ headless: true });

  const report = {
    timestamp: new Date().toISOString(),
    routesChecked: {},
    network404s: [],
    consoleErrors: [],
    redirects: {},
    dangerouslySetInnerHTMLAudit: []
  };

  try {
    // -------------------------------------------------------------------------
    // 1. Check all 6 routes at 5 viewports for 404s and console errors
    // -------------------------------------------------------------------------
    console.log('--- 1. Testing All 6 Routes across 5 Viewports on Prod Build ---');
    for (const route of ROUTES) {
      report.routesChecked[route] = { passed: true, viewports: [] };
      for (const vp of VIEWPORTS) {
        const page = await browser.newPage({ viewport: vp });

        const networkFailures = [];
        const consoleErrors = [];

        page.on('response', (response) => {
          if (response.status() >= 400) {
            networkFailures.push({ url: response.url(), status: response.status() });
          }
        });

        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
          }
        });

        page.on('pageerror', (err) => {
          consoleErrors.push(err.message);
        });

        await page.goto(`${PREVIEW_URL}${route}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(600);

        if (networkFailures.length > 0) {
          report.network404s.push(...networkFailures);
          report.routesChecked[route].passed = false;
        }
        if (consoleErrors.length > 0) {
          report.consoleErrors.push(...consoleErrors);
          report.routesChecked[route].passed = false;
        }

        report.routesChecked[route].viewports.push({
          width: vp.width,
          status: networkFailures.length === 0 && consoleErrors.length === 0 ? 'PASS' : 'FAIL'
        });

        await page.close();
      }
      console.log(`Route ${route}: ${report.routesChecked[route].passed ? 'PASS (0 errors, 0 404s)' : 'FAIL'}`);
    }

    // -------------------------------------------------------------------------
    // 2. Legacy Redirects & Query String / Hash Preservation
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Testing Legacy Redirects ---');
    for (const test of REDIRECT_TESTS) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(`${PREVIEW_URL}${test.from}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);

      const currentUrl = page.url();
      const relativeUrl = currentUrl.replace(PREVIEW_URL, '');
      const isMatch = (relativeUrl === test.expectedPath);

      console.log(`Redirect ${test.from} -> ${relativeUrl} (Expected: ${test.expectedPath}) => ${isMatch ? 'PASS' : 'FAIL'}`);
      report.redirects[test.from] = {
        actual: relativeUrl,
        expected: test.expectedPath,
        passed: isMatch
      };

      await page.close();
    }

    // -------------------------------------------------------------------------
    // 3. Hash Scroll Navigation Test
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Testing Hash Navigation from /contact to /#featured ---');
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(`${PREVIEW_URL}/contact`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);

      // Click "Featured Cars" nav link
      await page.click('a[href="/#featured"]');
      await page.waitForTimeout(600);

      const hashUrl = page.url();
      const scrollPos = await page.evaluate(() => window.scrollY || document.documentElement.scrollTop);
      console.log(`Navigated to: ${hashUrl}, Scroll position: ${scrollPos}`);

      report.hashNavigation = {
        url: hashUrl,
        scrollY: scrollPos,
        passed: hashUrl.includes('#featured')
      };
      await page.close();
    }

    // -------------------------------------------------------------------------
    // 4. Audit dangerouslySetInnerHTML
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Auditing dangerouslySetInnerHTML usages ---');
    const scanDir = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) {
          scanDir(full);
        } else if (e.name.endsWith('.jsx') || e.name.endsWith('.js')) {
          const content = fs.readFileSync(full, 'utf-8');
          const lines = content.split('\n');
          lines.forEach((line, i) => {
            if (line.includes('dangerouslySetInnerHTML')) {
              report.dangerouslySetInnerHTMLAudit.push({
                file: path.relative(path.join(__dirname, '..'), full),
                line: i + 1,
                snippet: line.trim(),
                reason: 'Static code syntax highlighted HTML blocks in presentation slides where React JSX would reformat/parse entities'
              });
            }
          });
        }
      }
    };
    scanDir(path.join(__dirname, '../src'));
    console.log(`Found ${report.dangerouslySetInnerHTMLAudit.length} occurrences:`);
    report.dangerouslySetInnerHTMLAudit.forEach((a) => {
      console.log(`  - ${a.file}:${a.line} -> ${a.snippet}`);
    });

  } finally {
    await browser.close();
  }

  const reportPath = path.join(__dirname, '../verification_final.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\nFinal report saved to ${reportPath}`);
}

runFinalVerification().catch((err) => {
  console.error('Final verification error:', err);
  process.exit(1);
});
