#!/usr/bin/env npx tsx
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');
const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf-8'));
const version = pkg.version;
const distDir = resolve(rootDir, 'dist');

if (!existsSync(distDir)) {
  console.log('dist directory not found; building extension first...');
  execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
}

const zipName = `whatnot-assistant-v${version}.zip`;
const zipPath = resolve(distDir, zipName);
const shaPath = resolve(distDir, `${zipName}.sha256`);

console.log(`Packaging extension release: ${zipName}`);

// Remove prior release archive if present
if (existsSync(zipPath)) {
  execSync(`rm -f "${zipPath}" "${shaPath}"`);
}

// Package dist/ directory into zip, excluding existing zip or sha files
execSync(`zip -q -r "${zipPath}" . -x "*.zip" "*.sha256"`, {
  cwd: distDir,
  stdio: 'inherit',
});

// Calculate SHA-256 checksum
const zipBuffer = readFileSync(zipPath);
const sha256 = createHash('sha256').update(zipBuffer).digest('hex');
writeFileSync(shaPath, `${sha256}  ${zipName}\n`);

console.log(`✅ Created: ${zipPath}`);
console.log(`✅ SHA-256: ${sha256}`);
console.log(`✅ Checksum file: ${shaPath}`);
