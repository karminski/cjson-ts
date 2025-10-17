// Pre-publish verification script
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Running pre-publish checks...\n');

let hasErrors = false;
let hasWarnings = false;

function error(message) {
  console.log(`❌ ERROR: ${message}`);
  hasErrors = true;
}

function warning(message) {
  console.log(`⚠️  WARNING: ${message}`);
  hasWarnings = true;
}

function success(message) {
  console.log(`✅ ${message}`);
}

// Check 1: Required files exist
console.log('1️⃣  Checking required files...');
const requiredFiles = [
  'package.json',
  'README.md',
  'LICENSE',
  'CHANGELOG.md',
  '.npmignore'
];

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    success(`${file} exists`);
  } else {
    error(`${file} is missing`);
  }
});

// Check 2: package.json validation
console.log('\n2️⃣  Validating package.json...');
const packageJson = require('../package.json');

if (packageJson.name) {
  success(`Package name: ${packageJson.name}`);
} else {
  error('Package name is missing');
}

if (packageJson.version) {
  success(`Version: ${packageJson.version}`);
} else {
  error('Version is missing');
}

if (packageJson.description) {
  success('Description is present');
} else {
  warning('Description is missing');
}

if (packageJson.keywords && packageJson.keywords.length > 0) {
  success(`Keywords: ${packageJson.keywords.length} keywords`);
} else {
  warning('No keywords defined');
}

if (packageJson.license) {
  success(`License: ${packageJson.license}`);
} else {
  error('License is missing');
}

if (packageJson.repository) {
  success('Repository information is present');
} else {
  warning('Repository information is missing');
}

if (packageJson.main && packageJson.module && packageJson.types) {
  success('Entry points defined (main, module, types)');
} else {
  error('Missing entry points');
}

// Check 3: Build exists
console.log('\n3️⃣  Checking build output...');
const distDir = path.join(__dirname, '../dist');

if (fs.existsSync(distDir)) {
  const distFiles = [
    'index.js',
    'index.cjs',
    'index.d.ts',
    'index.umd.js',
    'index.umd.min.js'
  ];
  
  distFiles.forEach(file => {
    const filePath = path.join(distDir, file);
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      const sizeKB = (stats.size / 1024).toFixed(2);
      success(`${file} (${sizeKB} KB)`);
    } else {
      error(`${file} is missing from dist/`);
    }
  });
} else {
  error('dist/ directory does not exist. Run: npm run build');
}

// Check 4: CHANGELOG is updated
console.log('\n4️⃣  Checking CHANGELOG...');
const changelogPath = path.join(__dirname, '../CHANGELOG.md');
if (fs.existsSync(changelogPath)) {
  const changelog = fs.readFileSync(changelogPath, 'utf8');
  
  if (changelog.includes(packageJson.version)) {
    success(`CHANGELOG includes version ${packageJson.version}`);
  } else {
    warning(`CHANGELOG does not mention version ${packageJson.version}`);
  }
  
  if (changelog.includes('Unreleased')) {
    warning('CHANGELOG still has "Unreleased" section');
  }
} else {
  error('CHANGELOG.md is missing');
}

// Check 5: Git status
console.log('\n5️⃣  Checking git status...');
try {
  const gitStatus = execSync('git status --porcelain', { encoding: 'utf8' });
  if (gitStatus.trim() === '') {
    success('Working directory is clean');
  } else {
    warning('Working directory has uncommitted changes');
    console.log('   Uncommitted files:');
    gitStatus.split('\n').forEach(line => {
      if (line.trim()) console.log(`   ${line}`);
    });
  }
} catch (e) {
  warning('Could not check git status (not a git repository?)');
}

// Check 6: Test coverage
console.log('\n6️⃣  Checking test coverage...');
const coverageDir = path.join(__dirname, '../coverage');
if (fs.existsSync(coverageDir)) {
  try {
    const coverageSummary = path.join(coverageDir, 'coverage-summary.json');
    if (fs.existsSync(coverageSummary)) {
      const coverage = JSON.parse(fs.readFileSync(coverageSummary, 'utf8'));
      const totalCoverage = coverage.total;
      
      if (totalCoverage.lines.pct >= 90) {
        success(`Line coverage: ${totalCoverage.lines.pct.toFixed(2)}%`);
      } else {
        warning(`Line coverage: ${totalCoverage.lines.pct.toFixed(2)}% (target: 90%)`);
      }
      
      if (totalCoverage.branches.pct >= 85) {
        success(`Branch coverage: ${totalCoverage.branches.pct.toFixed(2)}%`);
      } else {
        warning(`Branch coverage: ${totalCoverage.branches.pct.toFixed(2)}% (target: 85%)`);
      }
    } else {
      warning('Coverage summary not found. Run: npm run test:coverage');
    }
  } catch (e) {
    warning('Could not read coverage data');
  }
} else {
  warning('No coverage data found. Run: npm run test:coverage');
}

// Check 7: Package size
console.log('\n7️⃣  Checking package size...');
try {
  // Calculate total size of files that will be published
  let totalSize = 0;
  
  function calculateDirSize(dir) {
    if (!fs.existsSync(dir)) return 0;
    
    const files = fs.readdirSync(dir);
    let size = 0;
    
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isDirectory()) {
        size += calculateDirSize(filePath);
      } else {
        size += stats.size;
      }
    });
    
    return size;
  }
  
  totalSize += calculateDirSize(distDir);
  
  // Add other files
  ['README.md', 'LICENSE', 'CHANGELOG.md', 'package.json'].forEach(file => {
    const filePath = path.join(__dirname, '..', file);
    if (fs.existsSync(filePath)) {
      totalSize += fs.statSync(filePath).size;
    }
  });
  
  const sizeMB = (totalSize / 1024 / 1024).toFixed(2);
  
  if (totalSize < 5 * 1024 * 1024) { // Less than 5MB
    success(`Package size: ${sizeMB} MB`);
  } else {
    warning(`Package size: ${sizeMB} MB (consider optimizing)`);
  }
} catch (e) {
  warning('Could not calculate package size');
}

// Final summary
console.log('\n' + '='.repeat(60));
if (hasErrors) {
  console.log('❌ Pre-publish checks FAILED');
  console.log('\nPlease fix the errors above before publishing.');
  process.exit(1);
} else if (hasWarnings) {
  console.log('⚠️  Pre-publish checks PASSED with warnings');
  console.log('\nYou can publish, but consider addressing the warnings.');
  console.log('\nTo publish, run: npm publish');
} else {
  console.log('✅ All pre-publish checks PASSED');
  console.log('\n🚀 Ready to publish!');
  console.log('\nNext steps:');
  console.log('  1. Review the package contents: npm pack --dry-run');
  console.log('  2. Test the package: npm publish --dry-run');
  console.log('  3. Publish: npm publish');
}
console.log('='.repeat(60));
