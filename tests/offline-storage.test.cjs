const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function loadBackupModule() {
  const code = fs.readFileSync(path.join(ROOT, 'src/shells/backup-common.js'), 'utf8');
  const ctx = {
    window: {},
    crypto: globalThis.crypto,
    TextEncoder: globalThis.TextEncoder,
    TextDecoder: globalThis.TextDecoder,
    Uint8Array: globalThis.Uint8Array,
    btoa: globalThis.btoa,
    atob: globalThis.atob,
    validAppData(d) {
      return !!(d && typeof d === 'object' && Array.isArray(d.books) && Array.isArray(d.chapters) && Array.isArray(d.pages));
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx.window.AtaraxiaBackup;
}

const sampleAppData = {
  activeBookId: 'b1',
  activeChapterId: 'c1',
  books: [{ id: 'b1', name: 'Work' }],
  chapters: [{ id: 'c1', bookId: 'b1', name: 'General', description: '', referenceLink: '' }],
  pages: [{ id: 'p1', chapterId: 'c1', title: 'Greeting', content: 'Hello XXX', x: 2, y: 2, w: 40, h: 18 }],
  containers: [],
  folders: [],
  settings: { mode: 'light', accent: 'Indigo', title: 'Ataraxia' },
};

test('encryptEnvelope / decryptEnvelope / tryAutoDecrypt round-trips passwordless and password-protected files', async () => {
  const BK = loadBackupModule();

  // 1. Blank-password userdata file auto-decrypts with zero password prompt
  const noPwTxt = await BK.encryptEnvelope({ user: 'alex', appData: sampleAppData, store: {} }, '', 1700000000000, 100000);
  const parsedNoPw = BK.parseAnyBackupText(noPwTxt);
  assert.equal(parsedNoPw.kind, 'encrypted');
  assert.equal(parsedNoPw.saved, 1700000000000);
  const auto = await BK.tryAutoDecrypt(parsedNoPw.envelope);
  assert.equal(auto.ok, true);
  assert.equal(auto.password, '');
  assert.equal(auto.payload.appData.pages[0].title, 'Greeting');

  // 2. Password-protected userdata file fails auto-decrypt and unlocks with the real password
  const pwTxt = await BK.encryptEnvelope({ user: 'alex', appData: sampleAppData, store: {} }, 'secret-file-pw', 1700000005000, 100000);
  const parsedPw = BK.parseAnyBackupText(pwTxt);
  assert.equal((await BK.tryAutoDecrypt(parsedPw.envelope)).ok, false);
  await assert.rejects(() => BK.decryptEnvelope(parsedPw.envelope, 'wrong-pw'));
  const dec = await BK.decryptEnvelope(parsedPw.envelope, 'secret-file-pw');
  assert.equal(dec.user, 'alex');
  assert.equal(dec.appData.pages[0].content, 'Hello XXX');
});

test('parseAnyBackupText supports legacy HTML (ATX_USERDATA), legacy plain HTML (DATA_START), and legacy JSON backups', async () => {
  const BK = loadBackupModule();

  // Legacy offline HTML with embedded encrypted ATX_USERDATA
  const envTxt = await BK.encryptEnvelope({ user: 'sam', appData: sampleAppData, store: {} }, '', 1700000001000, 100000);
  const legacyEmbeddedHtml = `<!DOCTYPE html><html><body><script type="text/plain" id="ATX_USERDATA">${envTxt}</script></body></html>`;
  const p1 = BK.parseAnyBackupText(legacyEmbeddedHtml);
  assert.equal(p1.kind, 'encrypted');
  assert.equal(p1.source, 'legacy-html');
  assert.equal((await BK.tryAutoDecrypt(p1.envelope)).payload.user, 'sam');

  // Legacy plain JSON backup ({ appData, lockData })
  const legacyJson = JSON.stringify({ appData: sampleAppData, lockData: { a: 'data:image/jpeg;base64,AAAA' } });
  const p2 = BK.parseAnyBackupText(legacyJson);
  assert.equal(p2.kind, 'plain');
  assert.equal(p2.avatar, 'data:image/jpeg;base64,AAAA');
  assert.equal(p2.appData.books[0].name, 'Work');

  // Legacy raw appData JSON ({ books, chapters, pages })
  const p3 = BK.parseAnyBackupText(JSON.stringify(sampleAppData));
  assert.equal(p3.kind, 'plain');
  assert.equal(p3.appData.pages[0].id, 'p1');

  // Legacy unencrypted HTML export (/*DATA_START*/.../*DATA_END*/)
  const legacyHtmlPlain = `<!DOCTYPE html><script>const INITIAL_DATA = /*DATA_START*/${JSON.stringify(sampleAppData)}/*DATA_END*/;</script>`;
  const p4 = BK.parseAnyBackupText(legacyHtmlPlain);
  assert.equal(p4.kind, 'plain');
  assert.equal(p4.source, 'legacy-html-plain');
  assert.equal(p4.appData.pages[0].title, 'Greeting');

  // Corrupt or unrelated files are rejected
  assert.throws(() => BK.parseAnyBackupText('hello world'));
  assert.throws(() => BK.parseAnyBackupText('{}'));
  assert.throws(() => BK.parseAnyBackupText('<html><body>no data here</body></html>'));
});

test('diffData detects variant/checklist edits and mergeKeep preserves __tools__ boards and folders', () => {
  const BK = loadBackupModule();
  const local = {
    books: [{ id: 'b1', name: 'Work' }],
    folders: [{ id: 'f1', bookId: 'b1', parentId: '', name: 'Escalations', open: true }],
    chapters: [{ id: 'c1', bookId: 'b1', folderId: 'f1', name: 'General' }, { id: 'c_only', bookId: 'b1', folderId: 'f1', name: 'Local Only' }],
    containers: [
      { id: 'k_tool', chapterId: '__tools__', name: 'Tool Board', x: 2, y: 2, w: 50, h: 40 },
    ],
    pages: [
      { id: 'p1', chapterId: 'c1', title: 'Greeting', content: 'Hello', variants: [{ title: 'V1', content: 'Local Variant Edit' }] },
      { id: 'p_tool', chapterId: '__tools__', containerId: 'k_tool', title: 'Custom Calc', importData: { ok: true } },
      { id: 'p_local', chapterId: 'c_only', title: 'My Local Page', content: 'Keep me' },
    ],
  };
  const incoming = {
    books: [{ id: 'b1', name: 'Work' }],
    folders: [],
    chapters: [{ id: 'c1', bookId: 'b1', name: 'General' }],
    containers: [],
    pages: [
      { id: 'p1', chapterId: 'c1', title: 'Greeting', content: 'Hello', variants: [{ title: 'V1', content: 'Incoming Variant' }] },
    ],
  };

  const D = BK.diffData(local, incoming);
  assert.equal(BK.hasDiff(D), true);
  assert.deepEqual(Array.from(D.edited, x => x.id), ['p1']);
  assert.equal(D.edited[0].local.variants[0].content, 'Local Variant Edit');
  assert.equal(D.edited[0].incoming.variants[0].content, 'Incoming Variant');
  assert.deepEqual(Array.from(BK.changeSummaryTags(D.edited[0].local, D.edited[0].incoming)), ['Variants']);
  assert.deepEqual(Array.from(D.pages, x => x.id).sort(), ['p_local', 'p_tool']);
  assert.equal(D.pages.find(x => x.id === 'p_local').local.content, 'Keep me');

  const pairs = Array.from(BK.pairLineDiff('Line 1\nOld line\nLine 3', 'Line 1\nNew line\nLine 3\nAdded'));
  assert.equal(pairs[0].type, 'same');
  assert.equal(pairs[1].type, 'mod');
  assert.equal(pairs[1].left, 'Old line');
  assert.equal(pairs[1].right, 'New line');
  assert.equal(pairs[3].type, 'add');
  assert.equal(pairs[3].right, 'Added');

  const merged = BK.mergeKeep(incoming, local, new Set(['p:p_tool', 'p:p_local', 'e:p1']));
  // __tools__ container must be preserved!
  assert.equal(merged.containers.some(c => c.id === 'k_tool'), true);
  assert.equal(merged.pages.find(p => p.id === 'p_tool').containerId, 'k_tool');
  // Folder referenced by kept chapter must be preserved!
  assert.equal(merged.folders.some(f => f.id === 'f1'), true);
  // Edited copy created as "(my version)"
  assert.equal(merged.pages.some(p => p.title === 'Greeting (my version)'), true);
});

test('built single-file index.html and local.html are clean, self-contained, and free of removed/forbidden code', () => {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const loc = fs.readFileSync(path.join(ROOT, 'local.html'), 'utf8');

  // Both are self-contained single HTML files with SheetJS and WebP favicon
  assert.ok(idx.includes('<!DOCTYPE html>') && loc.includes('<!DOCTYPE html>'));
  assert.ok(idx.includes('data:image/webp;base64,'));
  assert.ok(loc.includes('data:image/webp;base64,'));
  assert.ok(idx.includes('id="workbook-upgrades"') && loc.includes('id="workbook-upgrades"'));
  assert.ok(loc.includes('id="fs-save-as"'), 'local.html should include Save As folder button');
  assert.ok(idx.includes('id="bk-save-as"'), 'index.html should include Save As folder button');
  assert.ok(idx.includes('openFormatPopover') && loc.includes('openFormatPopover'), 'Both bundles should include edit-mode Excel formatting popovers');
  assert.ok(idx.includes('syncCellView') && loc.includes('syncCellView'), 'Both bundles should include tab-persistent View full text popup');
  assert.ok(idx.includes('openFilesPopup') && loc.includes('openFilesPopup'), 'Both bundles should include floating Excel/TXT file switcher');
  assert.ok(idx.includes('id="doc-skip-open"') && loc.includes('id="doc-skip-open"'), 'Both bundles should include Documentation skip-opening-spiel toggle');

  // Embedded alarm sounds (including Ako Ang Bagyo) are inlined in BOTH online and offline bundles
  assert.ok(idx.includes('"Ako Ang Bagyo":"data:audio/mpeg;base64,'), 'index.html should embed Ako Ang Bagyo alarm sound');
  assert.ok(loc.includes('"Ako Ang Bagyo":"data:audio/mpeg;base64,'), 'local.html should embed Ako Ang Bagyo alarm sound');

  // No 1.9MB embedded BASE_HTML_EDIT_HERE duplicate inside index.html
  assert.equal(idx.includes('BASE_HTML_EDIT_HERE'), false);
  assert.ok(Buffer.byteLength(idx, 'utf8') < 3.6 * 1024 * 1024, 'index.html should stay compact without duplicated BASE_HTML');

  // local.html has strict offline CSP, zero external network tags, and zero website/cloud/server mentions
  assert.ok(loc.includes("connect-src 'none'"));
  assert.equal(/<(?:script|link)\b[^>]+(?:src|href)=['"]https?:\/\//i.test(loc), false);
  const locNoVendor = loc.slice(0, loc.indexOf('id="workbook-upgrades"')) + loc.slice(loc.indexOf('/* ===== Workbook add-ons v2:'));
  for (const forbidden of [
    'vercel', 'firebase', 'gstatic', 'googleapis', 'github', 'ataraxia.app',
    'live site', 'website', 'online account', 'serverRequest', 'from the server',
    'sync across devices', 'log in to sync', 'fetch(', 'XMLHttpRequest', 'WebSocket'
  ]) {
    assert.equal(locNoVendor.toLowerCase().includes(forbidden.toLowerCase()), false, `local.html must not reference "${forbidden}"`);
  }

  // PAN / credit-card detector & removed features completely wiped out from BOTH bundles
  for (const [name, content] of [['index.html', idx], ['local.html', loc]]) {
    for (const forbidden of ['hasPan', 'cardHits', 'luhn(', 'MAIL+CHAT REMOVED', 'send to Claude', 'Legal na copy', 'Specifically for Ali', 'ChatIdentity', 'lk-codebox']) {
      assert.equal(content.includes(forbidden), false, `${name} should not contain "${forbidden}"`);
    }
  }
});
