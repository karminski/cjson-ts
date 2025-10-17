// Test script to verify the build works in Node.js environment
const path = require('path');

console.log('Testing Node.js compatibility...\n');

// Test CommonJS import
console.log('1. Testing CommonJS import:');
try {
  const cJSON = require('../dist/index.cjs');
  console.log('  ✓ CommonJS import successful');
  
  // Test basic functionality
  const testObj = { name: 'test', value: 42, nested: { array: [1, 2, 3] } };
  const parsed = cJSON.parse(JSON.stringify(testObj));
  
  if (parsed.value && parsed.value.isObject()) {
    console.log('  ✓ Parse function works');
  } else {
    console.log('  ✗ Parse function failed');
    process.exit(1);
  }
  
  const printed = cJSON.print(parsed.value);
  if (printed && typeof printed === 'string') {
    console.log('  ✓ Print function works');
  } else {
    console.log('  ✗ Print function failed');
    process.exit(1);
  }
  
  // Test type checking
  const obj = cJSON.createObject();
  if (obj && obj.isObject()) {
    console.log('  ✓ Type checking works');
  } else {
    console.log('  ✗ Type checking failed');
    process.exit(1);
  }
  
} catch (error) {
  console.log('  ✗ CommonJS import failed:', error.message);
  process.exit(1);
}

// Test ESM import (using dynamic import)
console.log('\n2. Testing ESM import:');
(async () => {
  try {
    const cJSON = await import('../dist/index.js');
    console.log('  ✓ ESM import successful');
    
    // Test basic functionality
    const testObj = { name: 'test', value: 42 };
    const parsed = cJSON.parse(JSON.stringify(testObj));
    
    if (parsed.value && parsed.value.isObject()) {
      console.log('  ✓ Parse function works');
    } else {
      console.log('  ✗ Parse function failed');
      process.exit(1);
    }
    
    console.log('\n✅ All Node.js compatibility tests passed!');
    
  } catch (error) {
    console.log('  ✗ ESM import failed:', error.message);
    process.exit(1);
  }
})();
