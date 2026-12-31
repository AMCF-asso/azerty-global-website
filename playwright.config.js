const { defineConfig, devices } = require('@playwright/test');

const port = Number(process.env.TEST_SERVER_PORT || 4173);
const host = process.env.TEST_SERVER_HOST || process.env.HOST || '127.0.0.1';
const baseURL = `http://${host}:${port}`;
const siteRoot = process.env.TEST_SITE_ROOT || 'dist';
const desktopBrowser = process.env.TEST_BROWSER || '';
// No default channel: Edge/Chrome in headless leave ghost windows in Windows
// Alt+Tab; Playwright's bundled chromium runs as chrome-headless-shell and
// creates none (2026-10-10). TEST_BROWSER_CHANNEL=msedge still opts in.
const desktopChannel = process.env.TEST_BROWSER_CHANNEL || '';
const isCI = process.env.GITHUB_ACTIONS === 'true';

const mobileViewport = { width: 375, height: 667 };
const mobileUse = {
  baseURL,
  viewport: mobileViewport,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent: devices['iPhone SE'].userAgent,
  trace: 'retain-on-failure'
};

function desktopUse(extra = {}) {
  const use = {
    baseURL,
    trace: 'retain-on-failure',
    ...extra
  };

  // An explicit project must keep its engine even when a shell has TEST_BROWSER
  // set for the generic e2e/audit project. Otherwise a named Firefox/WebKit run
  // can silently exercise Chromium instead.
  if (desktopBrowser && !use.browserName) {
    use.browserName = desktopBrowser;
    if (desktopBrowser === 'firefox') {
      use.launchOptions = {
        ...(use.launchOptions || {}),
        firefoxUserPrefs: {
          ...((use.launchOptions && use.launchOptions.firefoxUserPrefs) || {}),
          'network.proxy.type': 0,
          'network.proxy.no_proxies_on': 'localhost, 127.0.0.1'
        }
      };
    }
  } else if (!use.browserName && desktopChannel) {
    use.channel = desktopChannel;
  }

  return use;
}

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60000,
  // One retry in CI only, never locally: a local failure stays a failure.
  // A test that passes on retry is reported "flaky" by the list reporter and
  // annotated on the GitHub run by the github reporter, so it stays visible.
  retries: isCI ? 1 : 0,
  reporter: [
    ['list'],
    ...(isCI ? [['github']] : []),
    ['./scripts/playwright-completion-reporter.js']
  ],
  webServer: {
    command: `node scripts/serve-static.js ${siteRoot} ${port}`,
    url: `${baseURL}/index.html`,
    reuseExistingServer: !isCI,
    timeout: 30000
  },
  projects: [
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: desktopUse()
    },
    {
      name: 'tester-chromium',
      testDir: './tests/e2e',
      use: desktopUse({
        browserName: 'chromium',
        launchOptions: {}
      })
    },
    /* Firefox est hors suite par defaut depuis le 2026-09-04. Sur le poste de
       developpement, `firefox.exe` fourni par Playwright ne demarre pas :
       `browserType.launch: spawn UNKNOWN` sur un binaire fraichement telecharge,
       signature de Smart App Control. Mesure du jour : 102 des 105 echecs de la
       suite ne mesuraient que ce blocage, ce qui rendait le resultat illisible.
       Le projet n'est pas supprime : il se rallume par
       `AZERTY_FIREFOX=1 npm run test:e2e`, sur une machine ou une CI sans Smart
       App Control, et c'est ainsi qu'il faut le rejouer avant la bascule. */
    ...(process.env.AZERTY_FIREFOX === '1'
      ? [{
        name: 'tester-firefox',
        testDir: './tests/e2e',
        use: desktopUse({
          browserName: 'firefox',
          launchOptions: {
            firefoxUserPrefs: {
              'network.proxy.type': 0,
              'network.proxy.no_proxies_on': 'localhost, 127.0.0.1'
            }
          }
        })
      }]
      : []),
    {
      name: 'tester-webkit',
      testDir: './tests/e2e',
      use: desktopUse({
        browserName: 'webkit'
      })
    },
    {
      // Name kept for existing `--project audit-edge` calls; runs chromium
      // (headless shell) since 2026-10-10, see desktopChannel above.
      name: 'audit-edge',
      testDir: './tests/audit-mobile',
      use: { ...mobileUse, browserName: 'chromium' }
    },
    {
      name: 'audit-webkit',
      testDir: './tests/audit-mobile',
      use: { ...mobileUse, browserName: 'webkit' }
    },
    {
      name: 'audit-desktop',
      testDir: './tests/audit-desktop',
      use: desktopUse({
        viewport: { width: 1280, height: 720 },
      })
    }
  ]
});
