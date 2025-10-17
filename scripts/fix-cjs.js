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

function fixRequires(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }

  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      fixRequires(filePath);
    } else if (file.endsWith('.cjs')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Fix relative requires to add .cjs extension
      // Handle both ./ and ../ paths
      content = content.replace(/require\("(\.\.?\/[^"]+)"\)/g, (match, p1) => {
        // Don't add extension if it already has one
        if (p1.endsWith('.cjs') || p1.endsWith('.js') || p1.endsWith('.json')) {
          return match;
        }
        return `require("${p1}.cjs")`;
      });
      
      fs.writeFileSync(filePath, content);
    }
  });
}

// Copy main index file to root dist and fix imports
const indexCjs = path.join(cjsDir, 'index.cjs');
const distIndex = path.join(__dirname, '../dist/index.cjs');

if (fs.existsSync(cjsDir)) {
  renameFiles(cjsDir);
  fixRequires(cjsDir);
  
  if (fs.existsSync(indexCjs)) {
    // Read the file and fix relative imports
    let content = fs.readFileSync(indexCjs, 'utf8');
    
    // Fix require paths to point to cjs subdirectory
    content = content.replace(/require\("\.\/core\/([^"]+)"\)/g, (match, p1) => {
      return `require("./cjs/core/${p1}")`;
    });
    content = content.replace(/require\("\.\/utils\/([^"]+)"\)/g, (match, p1) => {
      return `require("./cjs/utils/${p1}")`;
    });
    
    fs.writeFileSync(distIndex, content);
    console.log('Copied index.cjs to dist/ (with fixed imports)');
  }
}

// Copy ESM index to root dist
const esmIndex = path.join(__dirname, '../dist/esm/index.js');
const distEsmIndex = path.join(__dirname, '../dist/index.js');

if (fs.existsSync(esmIndex)) {
  fs.copyFileSync(esmIndex, distEsmIndex);
  console.log('Copied index.js to dist/');
}
