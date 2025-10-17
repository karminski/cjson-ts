// Script to validate the build output
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '../dist');

console.log('Validating build output...\n');

let hasErrors = false;

// Check required files exist
const requiredFiles = [
  'index.js',      // ESM
  'index.cjs',     // CommonJS
  'index.d.ts',    // Type declarations
  'index.umd.js',  // UMD
  'index.umd.min.js' // UMD minified
];

console.log('Checking required files:');
requiredFiles.forEach(file => {
  const filePath = path.join(distDir, file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    const sizeKB = (stats.size / 1024).toFixed(2);
    console.log(`  ✓ ${file} (${sizeKB} KB)`);
  } else {
    console.log(`  ✗ ${file} - MISSING`);
    hasErrors = true;
  }
});

// Check type declarations
console.log('\nChecking type declarations:');
const typesPath = path.join(distDir, 'index.d.ts');
if (fs.existsSync(typesPath)) {
  const typesContent = fs.readFileSync(typesPath, 'utf8');
  
  // Check for key exports (either direct or re-exported)
  const requiredExports = [
    'cJSON',
    'Parser',
    'Printer',
    'ParseOptions',
    'PrintOptions'
  ];
  
  requiredExports.forEach(exportName => {
    if (typesContent.includes(exportName)) {
      console.log(`  ✓ ${exportName} exported`);
    } else {
      console.log(`  ✗ ${exportName} - NOT FOUND`);
      hasErrors = true;
    }
  });
  
  // Check for re-exported modules
  if (typesContent.includes("export * from './core/types'")) {
    console.log(`  ✓ cJSONType exported (via types module)`);
  } else {
    console.log(`  ✗ cJSONType - NOT FOUND`);
    hasErrors = true;
  }
} else {
  console.log('  ✗ Type declarations file not found');
  hasErrors = true;
}

// Check ESM module
console.log('\nChecking ESM module:');
const esmPath = path.join(distDir, 'index.js');
if (fs.existsSync(esmPath)) {
  const esmContent = fs.readFileSync(esmPath, 'utf8');
  if (esmContent.includes('export')) {
    console.log('  ✓ Contains ES module exports');
  } else {
    console.log('  ✗ No ES module exports found');
    hasErrors = true;
  }
}

// Check CommonJS module
console.log('\nChecking CommonJS module:');
const cjsPath = path.join(distDir, 'index.cjs');
if (fs.existsSync(cjsPath)) {
  const cjsContent = fs.readFileSync(cjsPath, 'utf8');
  if (cjsContent.includes('exports') || cjsContent.includes('module.exports')) {
    console.log('  ✓ Contains CommonJS exports');
  } else {
    console.log('  ✗ No CommonJS exports found');
    hasErrors = true;
  }
}

// Check UMD module
console.log('\nChecking UMD module:');
const umdPath = path.join(distDir, 'index.umd.js');
if (fs.existsSync(umdPath)) {
  const umdContent = fs.readFileSync(umdPath, 'utf8');
  if (umdContent.includes('cJSON')) {
    console.log('  ✓ Contains global cJSON object');
  } else {
    console.log('  ✗ Global cJSON object not found');
    hasErrors = true;
  }
}

// Summary
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.log('❌ Build validation FAILED');
  process.exit(1);
} else {
  console.log('✅ Build validation PASSED');
  console.log('\nBuild is ready for publishing!');
}
