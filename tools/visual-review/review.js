#!/usr/bin/env node
'use strict';

/*
 * HireMate visual review
 *
 * Real Chrome screenshots + layout checks for every important page at
 * mobile / tablet / desktop sizes. Built so a future AI agent can run one
 * command, inspect the screenshots and report, fix the UI, and repeat.
 *
 * Usage:
 *   npm install
 *   npm run review
 *
 * See README.md for environment variables and the review workflow.
 */

const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const DEMO_USER = process.env.DEMO_USER || 'demo_customer';
const DEMO_PASS = process.env.DEMO_PASS || 'demo1234';
const HEADFUL = process.env.HEADFUL === '1';
const STRICT = process.env.STRICT === '1';
const VIEWPORTS = parseViewports(process.env.VIEWPORTS || '390x844,768x1024,1440x900');

const PUBLIC_PAGES = [
  { name: 'home', path: '/' },
  { name: 'workers', path: '/profiles/workers/' },
  { name: 'login', path: '/accounts/login/' },
  { name: 'register-customer', path: '/accounts/register/customer/' },
  { name: 'register-worker', path: '/accounts/register/worker/' },
];

const pad = (value) => String(value).padStart(2, '0');
const now = new Date();
const RUN_ID =
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_` +
  `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
const OUT_DIR = process.env.OUT_DIR
  ? path.resolve(process.env.OUT_DIR)
  : path.join(__dirname, 'artifacts', RUN_ID);

function parseViewports(spec) {
  return spec.split(',').map((raw) => {
    const value = raw.trim().toLowerCase();
    const match = value.match(/^(\d+)x(\d+)$/);
    if (!match) {
      throw new Error(`Invalid viewport "${raw}". Use WIDTHxHEIGHT, e.g. 390x844.`);
    }

    const width = Number(match[1]);
    const height = Number(match[2]);
    const mobile = width <= 480;

    return {
      label: `${width}x${height}`,
      width,
      height,
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    };
  });
}

function safeName(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
}

function isSameOrigin(url) {
  try {
    return new URL(url).origin === new URL(BASE_URL).origin;
  } catch (error) {
    return false;
  }
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: !HEADFUL, channel: 'chrome' });
  } catch (chromeError) {
    console.warn('Chrome channel unavailable; trying bundled Chromium...');
    try {
      return await chromium.launch({ headless: !HEADFUL });
    } catch (chromiumError) {
      throw new Error(
        'Could not launch a browser. Install Google Chrome, or run ' +
          '`npx playwright install chromium` inside tools/visual-review.'
      );
    }
  }
}

async function waitForPageReady(page) {
  await page.waitForTimeout(700);
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  });
}

/**
 * Scroll through the page once so IntersectionObserver reveal effects have
 * fired. Then return to the top so fixed navigation is captured at the top.
 */
async function primePage(page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.round(window.innerHeight * 0.72));
    const height = Math.min(document.body.scrollHeight, 32000);

    for (let y = 0; y <= height; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 70));
    }

    window.scrollTo(0, 0);
  });

  await page.waitForTimeout(650);
}

async function measurePage(page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const viewportWidth = doc.clientWidth;
    const causes = [];

    document.querySelectorAll('body *').forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width < 1 || rect.right <= viewportWidth + 2) return;

      const styles = getComputedStyle(element);
      if (styles.position === 'fixed') return;

      let parent = element.parentElement;
      let clipped = false;
      while (parent) {
        const parentStyles = getComputedStyle(parent);
        if (['hidden', 'clip', 'auto', 'scroll'].includes(parentStyles.overflowX)) {
          clipped = true;
          break;
        }
        parent = parent.parentElement;
      }

      if (!clipped) {
        causes.push({
          tag: element.tagName.toLowerCase(),
          className: String(element.className || '').slice(0, 90),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
        });
      }
    });

    return {
      viewportWidth,
      scrollWidth: doc.scrollWidth,
      hasOverflow: doc.scrollWidth > viewportWidth + 1,
      causes: causes.slice(0, 12),
    };
  });

  const brokenImages = await page.evaluate(() =>
    Array.from(document.images)
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src)
      .filter(Boolean)
  );

  return { overflow, brokenImages };
}

async function capturePage(context, viewport, name, pagePath) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  const onConsole = (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  };
  const onPageError = (error) => pageErrors.push(error.message);
  const onResponse = (response) => {
    if (response.status() >= 400 && isSameOrigin(response.url())) {
      httpErrors.push(`${response.status()} ${response.url()}`);
    }
  };

  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  page.on('response', onResponse);

  const result = {
    viewport: viewport.label,
    page: name,
    path: pagePath,
    url: null,
    title: null,
    screenshots: {},
    overflow: null,
    brokenImages: [],
    consoleErrors,
    pageErrors,
    httpErrors,
  };

  try {
    await page.goto(BASE_URL + pagePath, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await waitForPageReady(page);
    await primePage(page);

    const measurements = await measurePage(page);
    result.overflow = measurements.overflow;
    result.brokenImages = measurements.brokenImages;
    result.url = page.url();
    result.title = await page.title();

    if (name === 'workers') {
      result.workerHref = await page.evaluate(() => {
        const link = document.querySelector('.worker-card a[href*="/profiles/workers/"]');
        return link ? link.getAttribute('href') : null;
      });
    }

    const base = `${safeName(name)}__${viewport.label}`;
    const topPath = path.join(OUT_DIR, `${base}-top.png`);
    const fullPath = path.join(OUT_DIR, `${base}-full.png`);

    await page.screenshot({ path: topPath, animations: 'disabled' });
    result.screenshots.top = path.relative(OUT_DIR, topPath);

    try {
      await page.screenshot({
        path: fullPath,
        fullPage: true,
        animations: 'disabled',
        scale: 'css',
      });
      result.screenshots.full = path.relative(OUT_DIR, fullPath);
    } catch (error) {
      result.screenshotError = `Full-page screenshot failed: ${error.message}`;
    }
  } catch (error) {
    result.fatalError = error.message;
  } finally {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    page.off('response', onResponse);
    await page.close().catch(() => {});
  }

  return result;
}

async function login(context) {
  const page = await context.newPage();
  try {
    await page.goto(BASE_URL + '/accounts/login/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await page.fill('#id_username', DEMO_USER);
    await page.fill('#id_password', DEMO_PASS);
    await page.click('.auth-form button[type=submit]');
    await page.waitForURL((url) => !url.pathname.startsWith('/accounts/login'), {
      timeout: 20000,
    });
    return { ok: true, url: page.url() };
  } catch (error) {
    return { ok: false, error: error.message, url: page.url() };
  } finally {
    await page.close().catch(() => {});
  }
}

function buildSummary({ startedAt, finishedAt, results, loginResults }) {
  const totals = results.reduce(
    (acc, result) => {
      acc.consoleErrors += result.consoleErrors.length;
      acc.pageErrors += result.pageErrors.length;
      acc.httpErrors += result.httpErrors.length;
      acc.brokenImages += result.brokenImages.length;
      if (result.overflow && result.overflow.hasOverflow) acc.overflowPages += 1;
      if (result.fatalError) acc.fatalPages += 1;
      if (result.screenshotError) acc.screenshotErrors += 1;
      return acc;
    },
    {
      pages: results.length,
      consoleErrors: 0,
      pageErrors: 0,
      httpErrors: 0,
      overflowPages: 0,
      brokenImages: 0,
      fatalPages: 0,
      screenshotErrors: 0,
    }
  );

  const failedLogins = loginResults.filter((item) => !item.ok);
  totals.failedLogins = failedLogins.length;
  totals.hasFindings =
    totals.consoleErrors > 0 ||
    totals.pageErrors > 0 ||
    totals.httpErrors > 0 ||
    totals.overflowPages > 0 ||
    totals.brokenImages > 0 ||
    totals.fatalPages > 0 ||
    totals.screenshotErrors > 0 ||
    failedLogins.length > 0;

  return {
    runId: RUN_ID,
    baseUrl: BASE_URL,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    viewports: VIEWPORTS,
    loginResults,
    totals,
    results,
  };
}

function writeReports(summary) {
  const reportPath = path.join(OUT_DIR, 'report.json');
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2));

  const lines = [];
  lines.push(`# HireMate visual review — ${summary.runId}`);
  lines.push('');
  lines.push(`- Base URL: ${summary.baseUrl}`);
  lines.push(`- Viewports: ${summary.viewports.map((item) => item.label).join(', ')}`);
  lines.push(`- Pages captured: ${summary.totals.pages}`);
  lines.push('');
  lines.push('## Findings');
  lines.push('');
  lines.push(`- Console errors: ${summary.totals.consoleErrors}`);
  lines.push(`- Page errors: ${summary.totals.pageErrors}`);
  lines.push(`- HTTP errors (same origin): ${summary.totals.httpErrors}`);
  lines.push(`- Pages with horizontal overflow: ${summary.totals.overflowPages}`);
  lines.push(`- Broken images: ${summary.totals.brokenImages}`);
  lines.push(`- Fatal page loads: ${summary.totals.fatalPages}`);
  lines.push(`- Failed demo logins: ${summary.totals.failedLogins}`);
  lines.push('');

  const problemRows = summary.results.filter(
    (result) =>
      result.fatalError ||
      result.screenshotError ||
      result.consoleErrors.length ||
      result.pageErrors.length ||
      result.httpErrors.length ||
      (result.overflow && result.overflow.hasOverflow) ||
      result.brokenImages.length
  );

  if (problemRows.length) {
    lines.push('### Pages needing attention');
    lines.push('');
    lines.push('| Viewport | Page | Problems |');
    lines.push('| --- | --- | --- |');

    problemRows.forEach((result) => {
      const problems = [];
      if (result.fatalError) problems.push(`load failed: ${result.fatalError}`);
      if (result.screenshotError) problems.push(result.screenshotError);
      if (result.consoleErrors.length) problems.push(`${result.consoleErrors.length} console error(s)`);
      if (result.pageErrors.length) problems.push(`${result.pageErrors.length} page error(s)`);
      if (result.httpErrors.length) problems.push(`${result.httpErrors.length} HTTP error(s)`);
      if (result.overflow && result.overflow.hasOverflow) {
        const causes = result.overflow.causes.map((cause) => `${cause.tag}.${cause.className}`).join(', ');
        problems.push(`overflow ${result.overflow.scrollWidth}px > ${result.overflow.viewportWidth}px${causes ? ` (${causes})` : ''}`);
      }
      if (result.brokenImages.length) problems.push(`${result.brokenImages.length} broken image(s)`);

      lines.push(
        `| ${result.viewport} | ${result.page} | ${problems.join('; ').replace(/\|/g, '\\|')} |`
      );
    });
    lines.push('');
  } else {
    lines.push('No layout, console, HTTP or image problems found.');
    lines.push('');
  }

  if (summary.loginResults.length) {
    lines.push('## Demo login');
    lines.push('');
    summary.loginResults.forEach((item) => {
      lines.push(`- ${item.viewport}: ${item.ok ? 'OK' : `FAILED — ${item.error}`}`);
    });
    lines.push('');
  }

  lines.push('## Screenshots');
  lines.push('');
  summary.results.forEach((result) => {
    const shots = [result.screenshots.top, result.screenshots.full].filter(Boolean);
    if (!shots.length) return;
    lines.push(`- ${result.page} @ ${result.viewport}: ${shots.join(', ')}`);
  });
  lines.push('');

  const summaryPath = path.join(OUT_DIR, 'summary.md');
  fs.writeFileSync(summaryPath, lines.join('\n'));

  return { reportPath, summaryPath };
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const startedAt = new Date();
  console.log('HireMate visual review');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Viewports: ${VIEWPORTS.map((item) => item.label).join(', ')}`);
  console.log(`Output: ${OUT_DIR}`);
  console.log('');

  let browser;
  try {
    browser = await launchBrowser();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  const results = [];
  const loginResults = [];

  try {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.isMobile,
        hasTouch: viewport.hasTouch,
        deviceScaleFactor: viewport.deviceScaleFactor,
      });

      let workerDetailPath = null;

      for (const item of PUBLIC_PAGES) {
        const result = await capturePage(context, viewport, item.name, item.path);
        results.push(result);

        if (item.name === 'workers' && result.workerHref) {
          workerDetailPath = result.workerHref;
        }

        const status = result.fatalError ? 'FAILED' : 'ok';
        console.log(`  ${viewport.label} ${item.name}: ${status}`);
      }

      if (workerDetailPath) {
        const result = await capturePage(
          context,
          viewport,
          'worker-detail',
          workerDetailPath
        );
        results.push(result);
        console.log(`  ${viewport.label} worker-detail: ${result.fatalError ? 'FAILED' : 'ok'}`);
      }

      const auth = await login(context);
      loginResults.push({ viewport: viewport.label, ...auth });
      console.log(`  ${viewport.label} demo login: ${auth.ok ? 'ok' : 'FAILED'}`);

      if (auth.ok) {
        const authPages = [
          { name: 'dashboard', path: '/accounts/dashboard/' },
          { name: 'bookings', path: '/bookings/' },
        ];

        if (workerDetailPath) {
          authPages.push({ name: 'worker-detail-auth', path: workerDetailPath });
          const match = workerDetailPath.match(/\/profiles\/workers\/(\d+)\//);
          if (match) {
            authPages.push({
              name: 'booking-create',
              path: `/bookings/create/${match[1]}/`,
            });
          }
        }

        for (const item of authPages) {
          const result = await capturePage(context, viewport, item.name, item.path);
          results.push(result);
          console.log(`  ${viewport.label} ${item.name}: ${result.fatalError ? 'FAILED' : 'ok'}`);
        }
      }

      await context.close();
      console.log('');
    }
  } finally {
    await browser.close();
  }

  const finishedAt = new Date();
  const summary = buildSummary({ startedAt, finishedAt, results, loginResults });
  const paths = writeReports(summary);

  console.log('Findings');
  console.log(`  console errors: ${summary.totals.consoleErrors}`);
  console.log(`  page errors:    ${summary.totals.pageErrors}`);
  console.log(`  HTTP errors:    ${summary.totals.httpErrors}`);
  console.log(`  overflow pages: ${summary.totals.overflowPages}`);
  console.log(`  broken images:  ${summary.totals.brokenImages}`);
  console.log(`  failed logins:  ${summary.totals.failedLogins}`);
  console.log('');
  console.log(`Report:    ${paths.reportPath}`);
  console.log(`Summary:   ${paths.summaryPath}`);

  if (STRICT && summary.totals.hasFindings) {
    process.exitCode = 1;
  }
})();
