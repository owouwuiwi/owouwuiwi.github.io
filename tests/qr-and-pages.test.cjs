const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const qr = require('../assets/qr.js');

const root = path.resolve(__dirname, '..');

test('client-side QR encoder generates valid ISO/IEC 18004 matrices and crisp SVGs for release URLs', () => {
  const shortGrid = qr.matrix('https://owouwuiwi.github.io/');
  assert.ok(Array.isArray(shortGrid));
  assert.equal(shortGrid.length, 25); // Version 2 (25x25)
  // Verify top-left 7x7 finder pattern outer corners and center
  assert.equal(shortGrid[0][0], 1);
  assert.equal(shortGrid[0][6], 1);
  assert.equal(shortGrid[6][0], 1);
  assert.equal(shortGrid[3][3], 1);
  assert.equal(shortGrid[1][1], 0);
  // Dark module at (4*V + 9, 8) => (17, 8)
  assert.equal(shortGrid[17][8], 1);

  const apkUrl = 'https://github.com/owouwuiwi/nyanime/releases/download/v0.84.1.8/Nyanime-Production-0.84.1.8-arm64-v8a.apk';
  const apkGrid = qr.matrix(apkUrl);
  assert.ok(apkGrid && apkGrid.length >= 37);
  const longGrid = qr.matrix(apkUrl + '?source=owouwuiwi.github.io&arch=arm64-v8a');
  assert.ok(longGrid && longGrid.length >= 45); // Exercises V7+ multi-block + 18-bit version info
  const svg = qr.svg(apkUrl, { label: 'Download Nyanime APK' });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /aria-label="Download Nyanime APK"/);
});

test('all upgraded pages preserve their functional DOM IDs and contracts', () => {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const id of [
    'apk-download', 'download', 'release-label', 'release-notes', 'qr-dialog',
    'v3-transition-notice', 'v3-hero-pill', 'responsibility', 'highlights',
    'inside', 'specs', 'story', 'apple-intro-curtain', 'apple-float-pill', 'phone-dynamic-island',
    'loupe-canvas', 'hrtf-stage', 'sync-simulator', 'surface-studio', 'mobile-dock', 'phone-tv-canvas',
  ]) {
    assert.ok(index.includes(`id="${id}"`), `index.html missing #${id}`);
  }
  assert.ok(index.includes('100 * 60 * 60 * 1000'), 'index.html missing 100-hour v3 notice expiry');

  const openPage = fs.readFileSync(path.join(root, 'open/index.html'), 'utf8');
  for (const id of ['open-kind', 'open-title', 'open-subtitle', 'open-position', 'open-app', 'copy-link', 'open-help', 'open-status']) {
    assert.ok(openPage.includes(`id="${id}"`), `open/index.html missing #${id}`);
  }

  const watchPage = fs.readFileSync(path.join(root, 'watch/index.html'), 'utf8');
  for (const id of ['room-title', 'room-help', 'room-code', 'join-room', 'copy-room', 'room-fallback', 'room-status']) {
    assert.ok(watchPage.includes(`id="${id}"`), `watch/index.html missing #${id}`);
  }

  assert.equal(fs.existsSync(path.join(root, 'example')), false, 'example/ playground must remain disabled and inaccessible');
  assert.equal(index.includes('/example/'), false, 'index.html must not link to disabled /example/');
  const policyPage = fs.readFileSync(path.join(root, 'responsible-use/index.html'), 'utf8');
  assert.equal(policyPage.includes('/example/'), false, 'responsible-use/index.html must not link to disabled /example/');
});
