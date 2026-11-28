import {defineConfig, devices} from '@playwright/test';

// Runs against the built site (pnpm run build first), served by `astro preview` at base /. By default in Chromium and
// the default skin only; SHADLEAF_TEST_FULL (`pnpm run test:full`) adds Firefox and every other skin (tests/showcase.ts).
const full = !!process.env.SHADLEAF_TEST_FULL;

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  // CI runs in shards; its docs-report job merges their blob reports into one HTML report.
  reporter: process.env.CI ? [['list'], ['blob']] : 'list',
  use: {
    baseURL: 'http://localhost:4399',
    // Keeps the skins' motion-safe transitions from leaving a computed style half-way when it is read.
    contextOptions: {reducedMotion: 'reduce'},
  },
  projects: [
    {name: 'chromium', use: {...devices['Desktop Chrome']}},
    // Firefox has no customizable select (appearance: base-select), so sl:select shows slSelect's list box there; it
    // cannot animate a height to auto (interpolate-size), and was later with find-in-page opening details and
    // hidden="until-found", which the accordion and the tabs use. The toaster moves into a modal dialog on its toggle
    // and close events, and reads Alt+T by its key code. The theme toggle depends on the storage event between tabs, on
    // matchMedia change events and on the scripting media feature. Firefox draws nothing for a broken image with
    // alt="", where Chromium draws an icon, which the avatar hides. Firefox has no search event, so a live search
    // runs on the form's submit when Enter is pressed. Row selection relies on :indeterminate, change events and the
    // scripting media feature. Firefox makes a scrolling table container a tab stop of its own. Skip links and the
    // breadcrumb's menu depend on how each browser moves the focus. htmx's HX-Redirect after an expired session is a
    // navigation each browser makes itself. The layouts are sidebars too. A restored chart's inline styles were
    // reported in Firefox only.
    ...(full ? [{name: 'firefox', use: {...devices['Desktop Firefox']},
      testMatch: /(select|combobox|calendar|date-picker|disclosure|tabs|toaster|theme-toggle|avatar|table-htmx|table-selection|dialog-body|table-scroll|sidebar|sidebar-header|breadcrumb|user-menu|session-expiry|layouts|toggle|chart|attachment|file-upload|form-validate)\.spec\.ts/}] : []),
  ],
  webServer: {
    // --ignore-lock keeps it in the foreground: Astro moves preview to the background when it detects an AI agent.
    // Not through `pnpm exec`: pnpm 12 starts astro in a process group of its own, which survives Playwright's stop
    // and keeps the test run from exiting. `pnpm test` has node_modules/.bin on the PATH.
    command: 'astro preview --port 4399 --ignore-lock',
    url: 'http://localhost:4399/showcase/',
    reuseExistingServer: !process.env.CI,
    env: {DOCS_BASE: '/'},
  },
});
