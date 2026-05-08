#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const exts = new Set(['.js', '.json', '.wxml', '.wxss']);
const ignore = new Set(['node_modules', '.git']);
let failed = false;

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignore.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full);
    else if (exts.has(path.extname(ent.name))) checkFile(full);
  }
}

function checkFile(file) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('\t')) {
    failed = true;
    console.log(`❌ Tab found: ${path.relative(root, file)}`);
  }
  if (/[ \t]+$/m.test(content)) {
    failed = true;
    console.log(`❌ Trailing spaces: ${path.relative(root, file)}`);
  }
}

console.log('== Lightweight Lint ==');
walk(root);

if (failed) {
  console.log('\nLint failed. 请修复后重试。');
  process.exit(1);
}

console.log('✅ Lint passed.');
