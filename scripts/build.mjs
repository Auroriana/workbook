#!/usr/bin/env node
// Deterministic single-file HTML builder for Ataraxia.
// Emits two self-contained single-file bundles from one shared source tree:
//   - index.html (hosted online app + offline fallback)
//   - local.html (100% offline single-file work app, zero network requests)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

const faviconB64 = read('src/assets/favicon.b64').trim();
const css = read('src/styles/app.css').trim();
const shellBody = read('src/html/shell-body.html').trim();

const coreApp = read('src/core/app.js').trim();
const pageImages = read('src/core/page-images.js').trim();
const backupCommon = read('src/shells/backup-common.js').trim();
const chatTracker = read('src/core/chat-tracker.js').trim();
const ux = read('src/core/ux.js').trim();
const books = read('src/core/books.js').trim();
const settingsAcc = read('src/core/settings-acc.js').trim();
const perf = read('src/core/perf.js').trim();
const search = read('src/core/search.js').trim();
const tzPicker = read('src/core/tz-picker.js').trim();
const xlsxMin = read('vendor/xlsx.min.js').trim();
const audioAsset = read('src/assets/audio.js').trim();
const upgrades = read('src/features/upgrades.js').trim();

// Guard against accidental </script> termination inside any inlined JS/JSON.
function safeInlineScript(js, label) {
  if (/<\/script/i.test(js)) {
    throw new Error(`Unsafe </script> sequence found in ${label}`);
  }
  return js;
}

function buildHtml(mode) {
  const isOffline = mode === 'offline';
  const lockHtml = read(isOffline ? 'src/html/lock-offline.html' : 'src/html/lock-online.html').trim();
  const settingsHtml = read(isOffline ? 'src/html/settings-offline.html' : 'src/html/settings-online.html').trim();
  const initialData = read(isOffline ? 'src/data/initial-offline.json' : 'src/data/initial-online.json').trim();
  const shellScript = read(isOffline ? 'src/shells/offline.js' : 'src/shells/online.js').trim();

  const headExtra = isOffline
    ? `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'">\n<meta name="referrer" content="no-referrer">`
    : `<meta name="referrer" content="no-referrer">\n<link rel="preconnect" href="https://www.gstatic.com" crossorigin><link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"><link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"><link rel="modulepreload" href="https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js">`;

  const body = shellBody
    .replace('{{LOCK_HTML}}', lockHtml)
    .replace('{{SETTINGS_ACCOUNT_AND_DATA_HTML}}', settingsHtml)
    .replaceAll('{{APP_NAME_LABEL}}', isOffline ? 'Workbook name' : 'Website name')
    .replace('{{HELP_ACCOUNT_HTML}}', isOffline
      ? '<details><summary>Profile &amp; local backups</summary><p>Your work stays on this device in your browser and saves to a local <b>Ataraxia_userdata.txt</b> file via <b>Settings &gt; Data &amp; files</b>. You can also import older <b>.txt</b>, <b>.json</b>, or <b>.html</b> backups. <b>Lock now</b> covers the screen until you unlock again.</p></details>'
      : '<details><summary>Account, sync, backup</summary><p>Log in to sync across devices. Settings &gt; Data &amp; files imports your saved user data txt, exports an encrypted txt backup, downloads a standalone local HTML file, and lets you restore automatic cloud backups. <b>Lock now</b> covers the screen until you retype your password.</p></details>');

  const safeData = initialData.replace(/</g, '\\u003c');

  const parts = [
    '<!DOCTYPE html>',
    '<html lang="en" style="--h: 232;">',
    '<head>',
    '<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>Ataraxia</title>',
    headExtra,
    `<link rel="icon" href="data:image/webp;base64,${faviconB64}">`,
    `<style>\n${css}\n</style>`,
    '</head>',
    body,
    `<script id="data-script">\nconst INITIAL_DATA = /*DATA_START*/${safeData}/*DATA_END*/;\n</script>`,
    `<script>\n${safeInlineScript(coreApp, 'src/core/app.js')}\n</script>`,
    `<script id="page-images-script">\n${safeInlineScript(pageImages, 'src/core/page-images.js')}\n</script>`,
    `<script id="backup-common-script">\n${safeInlineScript(backupCommon, 'src/shells/backup-common.js')}\n</script>`,
    ...(isOffline ? ['<script type="text/plain" id="ATX_USERDATA"></script>'] : []),
    `<script id="lock-script">\n${safeInlineScript(shellScript, `src/shells/${mode}.js`)}\n</script>`,
    `<script>\n${safeInlineScript(chatTracker, 'src/core/chat-tracker.js')}\n</script>`,
    `<script id="ux-script">\n${safeInlineScript(ux, 'src/core/ux.js')}\n</script>`,
    `<script id="books-script">\n${safeInlineScript(books, 'src/core/books.js')}\n</script>`,
    `<script id="settings-acc-script">\n${safeInlineScript(settingsAcc, 'src/core/settings-acc.js')}\n</script>`,
    `<script id="perf-script">\n${safeInlineScript(perf, 'src/core/perf.js')}\n</script>`,
    `<script>\n${safeInlineScript(search, 'src/core/search.js')}\n</script>`,
    `<script>\n${safeInlineScript(tzPicker, 'src/core/tz-picker.js')}\n</script>`,
    `<script id="workbook-upgrades">\n${xlsxMin}\n${audioAsset}\n${safeInlineScript(upgrades, 'src/features/upgrades.js')}\n</script>`,
    '</body>',
    '</html>',
    '',
  ];

  return parts.join('\n');
}

const distDir = path.join(ROOT, 'dist');
fs.mkdirSync(distDir, { recursive: true });

for (const [mode, outFile] of [['online', 'index.html'], ['offline', 'local.html']]) {
  const html = buildHtml(mode);
  fs.writeFileSync(path.join(ROOT, outFile), html, 'utf8');
  fs.writeFileSync(path.join(distDir, outFile), html, 'utf8');
  console.log(`Built ${outFile} & dist/${outFile} (${mode}): ${(Buffer.byteLength(html, 'utf8') / 1024 / 1024).toFixed(2)} MB`);
}
