// Script to build UMD bundles using esbuild
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const distDir = path.join(__dirname, '../dist');
const umdDir = path.join(distDir, 'umd');

// Ensure dist directory exists
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

if (!fs.existsSync(umdDir)) {
  fs.mkdirSync(umdDir, { recursive: true });
}

// Build UMD bundle
async function buildUMD() {
  console.log('Building UMD bundle...');
  
  try {
    // Build unminified UMD
    await esbuild.build({
      entryPoints: ['src/index.ts'],
      bundle: true,
      format: 'iife',
      globalName: 'cJSON',
      outfile: path.join(umdDir, 'cjson.js'),
      platform: 'browser',
      target: 'es2020',
      sourcemap: true,
      banner: {
        js: `/**
 * cJSON TypeScript Port
 * @version ${require('../package.json').version}
 * @license MIT
 */`
      }
    });
    console.log('✓ Built UMD bundle: dist/umd/cjson.js');

    // Build minified UMD
    await esbuild.build({
      entryPoints: ['src/index.ts'],
      bundle: true,
      format: 'iife',
      globalName: 'cJSON',
      outfile: path.join(umdDir, 'cjson.min.js'),
      platform: 'browser',
      target: 'es2020',
      minify: true,
      sourcemap: true,
      banner: {
        js: `/** cJSON TypeScript Port v${require('../package.json').version} | MIT License */`
      }
    });
    console.log('✓ Built minified UMD bundle: dist/umd/cjson.min.js');

    // Copy UMD files to root dist for easier access
    fs.copyFileSync(
      path.join(umdDir, 'cjson.js'),
      path.join(distDir, 'index.umd.js')
    );
    fs.copyFileSync(
      path.join(umdDir, 'cjson.min.js'),
      path.join(distDir, 'index.umd.min.js')
    );
    console.log('✓ Copied UMD bundles to dist/');

    // Get file sizes
    const umdSize = fs.statSync(path.join(umdDir, 'cjson.js')).size;
    const minSize = fs.statSync(path.join(umdDir, 'cjson.min.js')).size;
    
    console.log(`\nBundle sizes:`);
    console.log(`  UMD: ${(umdSize / 1024).toFixed(2)} KB`);
    console.log(`  UMD (minified): ${(minSize / 1024).toFixed(2)} KB`);
    
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

buildUMD();
