#!/usr/bin/env node
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('== Miniapp Smoke Tests ==');

try {
  const appJsonPath = path.resolve(__dirname, '../miniprogram/app.json');
  assert.ok(fs.existsSync(appJsonPath), 'miniprogram/app.json should exist');
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  assert.ok(Array.isArray(appJson.pages) && appJson.pages.length > 0, 'app.json pages should not be empty');

  const hasHome = appJson.pages.includes('pages/home/index');
  assert.ok(hasHome, 'app.json should include pages/home/index');

  console.log('✅ app.json sanity passed.');

  if (fs.existsSync(path.resolve(__dirname, './cloud-verify.mjs'))) {
    execSync('node scripts/cloud-verify.mjs', {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '..'),
    });
    console.log('✅ cloud functions verify passed.');
  }

  const apiTest = path.resolve(__dirname, '../cloudhosting/admin-api/test/api.test.js');
  if (fs.existsSync(apiTest)) {
    execSync('node --test cloudhosting/admin-api/test/api.test.js', {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '..'),
    });
    console.log('✅ cloudhosting api test passed.');
  }

  console.log('✅ All tests passed.');
} catch (err) {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
}
