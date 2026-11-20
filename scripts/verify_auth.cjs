const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
let pixelmatch = require('pixelmatch');
if (typeof pixelmatch !== 'function' && pixelmatch.default) {
  pixelmatch = pixelmatch.default;
}

const REF_LOGIN_URL = 'http://localhost:8080/login.html';
const REACT_LOGIN_URL = 'http://localhost:5173/login';
const REF_REGISTER_URL = 'http://localhost:8080/register.html';
const REACT_REGISTER_URL = 'http://localhost:5173/register';

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 900 },
  { width: 900, height: 900 },
  { width: 768, height: 900 },
  { width: 560, height: 900 }
];

const DIFF_DIR = path.join(__dirname, '../artifacts/diffs_auth');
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

    document.documentElement.style.height = 'auto';
    document.documentElement.style.overflow = 'visible';
    document.body.style.height = 'auto';
    document.body.style.overflow = 'visible';
  });
}

async function runTests() {
  console.log('=== STARTING STEP 4: LOGIN & REGISTER VERIFICATION ===\n');
  const browser = await chromium.launch({ headless: true });

  const results = {
    registerValidation: false,
    registerSuccessStorage: false,
    duplicateRegisterPrevention: false,
    loginValidation: false,
    loginInvalidCredentials: false,
    loginSuccessStorage: false,
    loginPixelDiffs: [],
    registerPixelDiffs: []
  };

  try {
    // -------------------------------------------------------------
    // TEST 1: Register Flow
    // -------------------------------------------------------------
    console.log('--- TEST 1: Register Flow ---');
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(REACT_REGISTER_URL, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        localStorage.clear();
      });
      await page.reload({ waitUntil: 'domcontentloaded' });

      // Empty submit
      await page.click('#registerForm button[type="submit"]');
      await page.waitForTimeout(200);

      const errCount = await page.evaluate(() => document.querySelectorAll('.field-error').length);
      console.log(`Register empty validation errors: ${errCount} (expected 4)`);
      results.registerValidation = (errCount === 4);

      // Password mismatch
      await page.fill('#name', 'Selina Kyle');
      await page.fill('#email', 'selina@catburglar.com');
      await page.fill('#phone', '+1 555-9999');
      await page.fill('#password', 'password123');
      await page.fill('#confirm-password', 'wrongpassword');
      await page.click('#registerForm button[type="submit"]');
      await page.waitForTimeout(200);

      const mismatchText = await page.evaluate(() => {
        return document.querySelector('#confirm-password + .field-error')?.textContent;
      });
      console.log(`Password mismatch text: "${mismatchText}"`);

      // Valid register
      await page.fill('#confirm-password', 'password123');
      await page.click('#registerForm button[type="submit"]');
      await page.waitForTimeout(300);

      const usersJson = await page.evaluate(() => localStorage.getItem('luxeAutoUsers'));
      const currentUserJson = await page.evaluate(() => localStorage.getItem('luxeAutoCurrentUser'));

      console.log('Registered user storage:', usersJson);
      console.log('Current user storage:', currentUserJson);

      if (usersJson && currentUserJson) {
        const users = JSON.parse(usersJson);
        const current = JSON.parse(currentUserJson);
        results.registerSuccessStorage = (
          users.length === 1 &&
          users[0].name === 'Selina Kyle' &&
          current.name === 'Selina Kyle'
        );
      }
      console.log(`Register storage: ${results.registerSuccessStorage ? 'PASS' : 'FAIL'}`);

      // Test duplicate register
      await page.goto(REACT_REGISTER_URL, { waitUntil: 'domcontentloaded' });
      await page.fill('#name', 'Selina Duplicate');
      await page.fill('#email', 'selina@catburglar.com');
      await page.fill('#phone', '+1 555-9999');
      await page.fill('#password', 'password123');
      await page.fill('#confirm-password', 'password123');
      await page.click('#registerForm button[type="submit"]');
      await page.waitForTimeout(200);

      const dupError = await page.evaluate(() => {
        const el = document.getElementById('formError');
        return el && window.getComputedStyle(el).display !== 'none' ? el.textContent : '';
      });
      console.log(`Duplicate register error text: "${dupError}"`);
      results.duplicateRegisterPrevention = dupError.includes('already exists');
      console.log(`Duplicate register prevented: ${results.duplicateRegisterPrevention ? 'PASS' : 'FAIL'}`);

      await page.close();
    }

    // -------------------------------------------------------------
    // TEST 2: Login Flow
    // -------------------------------------------------------------
    console.log('\n--- TEST 2: Login Flow ---');
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(REACT_LOGIN_URL, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        localStorage.setItem('luxeAutoUsers', JSON.stringify([
          { name: 'Selina Kyle', email: 'selina@catburglar.com', phone: '+1 555-9999', password: 'password123' }
        ]));
        localStorage.removeItem('luxeAutoCurrentUser');
      });
      await page.reload({ waitUntil: 'domcontentloaded' });

      // Empty submit
      await page.click('#loginForm button[type="submit"]');
      await page.waitForTimeout(200);

      const loginErrCount = await page.evaluate(() => document.querySelectorAll('.field-error').length);
      console.log(`Login empty validation errors: ${loginErrCount} (expected 2)`);
      results.loginValidation = (loginErrCount === 2);

      // Wrong password
      await page.fill('#email', 'selina@catburglar.com');
      await page.fill('#password', 'wrongsecret');
      await page.click('#loginForm button[type="submit"]');
      await page.waitForTimeout(200);

      const loginErrorText = await page.evaluate(() => {
        const el = document.getElementById('formError');
        return el && window.getComputedStyle(el).display !== 'none' ? el.textContent : '';
      });
      console.log(`Invalid login error: "${loginErrorText}"`);
      results.loginInvalidCredentials = loginErrorText.includes('Incorrect email or password');

      // Valid password
      await page.fill('#password', 'password123');
      await page.click('#loginForm button[type="submit"]');
      await page.waitForTimeout(300);

      const successText = await page.evaluate(() => {
        const el = document.getElementById('formSuccess');
        return el && window.getComputedStyle(el).display !== 'none' ? el.textContent : '';
      });
      const loggedInUser = await page.evaluate(() => localStorage.getItem('luxeAutoCurrentUser'));

      console.log(`Login success message: "${successText}"`);
      console.log(`Logged in user: ${loggedInUser}`);

      results.loginSuccessStorage = (
        successText.includes('Welcome back, Selina') &&
        loggedInUser &&
        JSON.parse(loggedInUser).name === 'Selina Kyle'
      );
      console.log(`Login success & storage: ${results.loginSuccessStorage ? 'PASS' : 'FAIL'}`);

      await page.close();
    }

    // -------------------------------------------------------------
    // TEST 3: Login Pixel Diff Across 5 Viewports
    // -------------------------------------------------------------
    console.log('\n--- TEST 3: Login Full-Page Pixel Diff Across 5 Viewports ---');
    for (const vp of VIEWPORTS) {
      const pageRef = await browser.newPage({ viewport: vp });
      const pageReact = await browser.newPage({ viewport: vp });

      await pageRef.goto(REF_LOGIN_URL, { waitUntil: 'domcontentloaded' });
      await pageReact.goto(REACT_LOGIN_URL, { waitUntil: 'domcontentloaded' });

      await pageRef.waitForTimeout(400);
      await pageReact.waitForTimeout(400);

      await preparePageForCapture(pageRef);
      await preparePageForCapture(pageReact);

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

      const diffPath = path.join(DIFF_DIR, `diff_login_${vp.width}.png`);
      fs.writeFileSync(diffPath, PNG.sync.write(diff));

      console.log(`Login ${vp.width}px (${targetWidth}x${targetHeight}): diff = ${diffPercent.toFixed(4)}% (${diffPixels} px)`);
      results.loginPixelDiffs.push({
        width: vp.width,
        dimensions: `${targetWidth}x${targetHeight}`,
        diffPercent: diffPercent.toFixed(4),
        diffPixels
      });

      await pageRef.close();
      await pageReact.close();
    }

    // -------------------------------------------------------------
    // TEST 4: Register Pixel Diff Across 5 Viewports
    // -------------------------------------------------------------
    console.log('\n--- TEST 4: Register Full-Page Pixel Diff Across 5 Viewports ---');
    for (const vp of VIEWPORTS) {
      const pageRef = await browser.newPage({ viewport: vp });
      const pageReact = await browser.newPage({ viewport: vp });

      await pageRef.goto(REF_REGISTER_URL, { waitUntil: 'domcontentloaded' });
      await pageReact.goto(REACT_REGISTER_URL, { waitUntil: 'domcontentloaded' });

      await pageRef.waitForTimeout(400);
      await pageReact.waitForTimeout(400);

      await preparePageForCapture(pageRef);
      await preparePageForCapture(pageReact);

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

      const diffPath = path.join(DIFF_DIR, `diff_register_${vp.width}.png`);
      fs.writeFileSync(diffPath, PNG.sync.write(diff));

      console.log(`Register ${vp.width}px (${targetWidth}x${targetHeight}): diff = ${diffPercent.toFixed(4)}% (${diffPixels} px)`);
      results.registerPixelDiffs.push({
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

  console.log('\n=== AUTH VERIFICATION SUMMARY ===');
  console.log(JSON.stringify(results, null, 2));
}

runTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
