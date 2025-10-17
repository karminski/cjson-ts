import { Parser } from './src/core/parser';
import { cJSONType } from './src/core/types';

console.log('=== Testing JSON Parser ===\n');

// Test 1: Parse null
console.log('Test 1: Parse null');
const test1 = Parser.parse('null');
console.log('Result:', test1.value?.type === cJSONType.Null ? 'PASS' : 'FAIL');
console.log('');

// Test 2: Parse boolean
console.log('Test 2: Parse boolean');
const test2 = Parser.parse('true');
console.log('Result:', test2.value?.valueBoolean === true ? 'PASS' : 'FAIL');
console.log('');

// Test 3: Parse number
console.log('Test 3: Parse number');
const test3 = Parser.parse('42');
console.log('Result:', test3.value?.valueNumber === 42 ? 'PASS' : 'FAIL');
console.log('');

// Test 4: Parse string
console.log('Test 4: Parse string');
const test4 = Parser.parse('"hello world"');
console.log('Result:', test4.value?.valueString === 'hello world' ? 'PASS' : 'FAIL');
console.log('');

// Test 5: Parse string with escapes
console.log('Test 5: Parse string with escapes');
const test5 = Parser.parse('"line1\\nline2"');
console.log('Result:', test5.value?.valueString === 'line1\nline2' ? 'PASS' : 'FAIL');
console.log('');

// Test 6: Parse array
console.log('Test 6: Parse array');
const test6 = Parser.parse('[1, 2, 3]');
const arr = test6.value;
const hasThreeElements = arr?.child?.valueNumber === 1 && 
                         arr?.child?.next?.valueNumber === 2 && 
                         arr?.child?.next?.next?.valueNumber === 3;
console.log('Result:', hasThreeElements ? 'PASS' : 'FAIL');
console.log('');

// Test 7: Parse object
console.log('Test 7: Parse object');
const test7 = Parser.parse('{"name": "John", "age": 30}');
const obj = test7.value;
const hasCorrectProps = obj?.child?.string === 'name' && 
                        obj?.child?.valueString === 'John' &&
                        obj?.child?.next?.string === 'age' &&
                        obj?.child?.next?.valueNumber === 30;
console.log('Result:', hasCorrectProps ? 'PASS' : 'FAIL');
console.log('');

// Test 8: Parse nested structure
console.log('Test 8: Parse nested structure');
const test8 = Parser.parse('{"users": [{"name": "Alice"}, {"name": "Bob"}]}');
console.log('Result:', test8.value !== null && !test8.error ? 'PASS' : 'FAIL');
console.log('');

// Test 9: Error handling
console.log('Test 9: Error handling');
const test9 = Parser.parse('invalid json');
console.log('Result:', test9.error !== undefined ? 'PASS' : 'FAIL');
console.log('Error message:', test9.error?.message);
console.log('');

// Test 10: UTF-8 BOM
console.log('Test 10: UTF-8 BOM handling');
const test10 = Parser.parse('\uFEFF42');
console.log('Result:', test10.value?.valueNumber === 42 ? 'PASS' : 'FAIL');
console.log('');

console.log('=== All Tests Complete ===');
