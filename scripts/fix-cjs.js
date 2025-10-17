// Script to fix CommonJS output
// Renames .js files to .cjs and updates package.json references
const fs = require('fs');
const path = require('path');

const cjsDir = path.join(__dirname, '../dist/cjs');

function renameFiles(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }

  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      renameFiles(filePath);
    } else if (file.endsWith('.js')) {
      const newPath = filePath.replace(/\.js$/, '.cjs');
      fs.renameSync(filePath, newPath);
      console.log(`Renamed: ${file} -> ${file.replace('.js', '.cjs')}`);
    }
  });
}

// Copy main index file to root dist
const indexCjs = path.join(cjsDir, 'index.cjs');
const distIndex = path.join(__dirname, '../dist/index.cjs');

if (fs.existsSync(cjsDir)) {
  renameFiles(cjsDir);
  
  if (fs.existsSync(indexCjs)) {
    fs.copyFileSync(indexCjs, distIndex);
    console.log('Copied index.cjs to dist/');
  }
}

// Copy ESM index to root dist
const esmIndex = path.join(__dirname, '../dist/esm/index.js');
const distEsmIndex = path.join(__dirname, '../dist/index.js');

if (fs.existsSync(esmIndex)) {
  fs.copyFileSync(esmIndex, distEsmIndex);
  console.log('Copied index.js to dist/');
}
