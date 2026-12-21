# Tests

## Building single-file outputs

Run `npm run build` after editing files in `src/` to regenerate the standalone single-file `index.html` (hosted online) and `local.html` (offline work copy).

## Unit & API tests (Node 22+, no browser required)

```sh
npm test
```

Runs:
- `tests/api.test.cjs` — Vercel API handler tests (`/api/key`, `/api/signup`, `/api/reset`, `/api/media`) using an in-memory Firebase mock.
- `tests/offline-storage.test.cjs` — Universal legacy backup parser (`.txt`, `.json`, legacy embedded `.html`, plain `.html`), encryption/auto-decrypt, diff/merge, and single-file build hygiene checks.

## Browser regression tests (Playwright)

Browser tests serve the built single-file HTML locally, block external requests, and use offline mode. No Firebase credentials or live accounts are used.

```sh
npm install --prefix /tmp/ataraxia-tests playwright
NODE_PATH=/tmp/ataraxia-tests/node_modules /tmp/ataraxia-tests/node_modules/.bin/playwright install chromium
NODE_PATH=/tmp/ataraxia-tests/node_modules npm run test:ui
NODE_PATH=/tmp/ataraxia-tests/node_modules npm run test:ui:local
```

If Chromium or Chrome is already installed, skip the browser download and set `CHROMIUM_PATH` to its executable when running the tests.
