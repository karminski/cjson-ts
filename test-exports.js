// Test that all convenience functions are exported
const cJSON = require('./dist/index.cjs');

console.log('Testing exported functions...\n');

const functions = [
  'parse',
  'print',
  'create',
  'createObject',
  'createArray',
  'createString',
  'createNumber',
  'addItemToArray',
  'addItemToObject',
  'addStringToObject',
  'addNumberToObject',
  'getArraySize',
  'getArrayItem',
  'getObjectItem',
  'getPointer',
  'applyPatches',
  'applyMergePatch'
];

let allGood = true;

functions.forEach(fn => {
  const type = typeof cJSON[fn];
  const status = type === 'function' ? '✓' : '✗';
  console.log(`${status} ${fn}: ${type}`);
  if (type !== 'function') {
    allGood = false;
  }
});

console.log('\n' + (allGood ? '✅ All functions exported!' : '❌ Some functions missing!'));
