/**
 * 示例 1: 基本的 JSON 解析
 * 
 * 这个示例展示如何使用 cJSON-TS 解析 JSON 字符串
 */

import { parse, print } from '../src/index';

console.log('=== 示例 1: 基本的 JSON 解析 ===\n');

// 1. 解析简单的 JSON 对象
console.log('1. 解析简单对象:');
const simpleJson = '{"name": "张三", "age": 30, "city": "北京"}';
const result1 = parse(simpleJson);

if (result1.value) {
  console.log('✓ 解析成功');
  console.log('原始 JSON:', simpleJson);
  console.log('解析后重新打印:', print(result1.value));
} else {
  console.log('✗ 解析失败:', result1.error?.message);
}

// 2. 解析数组
console.log('\n2. 解析数组:');
const arrayJson = '[1, 2, 3, "hello", true, null]';
const result2 = parse(arrayJson);

if (result2.value) {
  console.log('✓ 解析成功');
  console.log('原始 JSON:', arrayJson);
  console.log('格式化输出:', print(result2.value, { format: true }));
}

// 3. 解析嵌套结构
console.log('\n3. 解析嵌套结构:');
const nestedJson = `{
  "user": {
    "name": "李四",
    "profile": {
      "age": 25,
      "hobbies": ["阅读", "游泳", "编程"]
    }
  },
  "timestamp": 1234567890
}`;

const result3 = parse(nestedJson);

if (result3.value) {
  console.log('✓ 解析成功');
  console.log('格式化输出:');
  console.log(print(result3.value, { format: true }));
}

// 4. 解析包含特殊字符的字符串
console.log('\n4. 解析包含特殊字符的字符串:');
const specialJson = '{"message": "Hello\\nWorld\\t!", "emoji": "😀", "quote": "\\"quoted\\""}';
const result4 = parse(specialJson);

if (result4.value) {
  console.log('✓ 解析成功');
  console.log('原始 JSON:', specialJson);
  console.log('解析后:', print(result4.value, { format: true }));
}

// 5. 解析大数字
console.log('\n5. 解析数字:');
const numberJson = '{"integer": 42, "float": 3.14159, "negative": -100, "scientific": 1.23e-4}';
const result5 = parse(numberJson);

if (result5.value) {
  console.log('✓ 解析成功');
  console.log('原始 JSON:', numberJson);
  console.log('解析后:', print(result5.value, { format: true }));
}

// 6. 解析布尔值和 null
console.log('\n6. 解析布尔值和 null:');
const boolJson = '{"isActive": true, "isDeleted": false, "data": null}';
const result6 = parse(boolJson);

if (result6.value) {
  console.log('✓ 解析成功');
  console.log('原始 JSON:', boolJson);
  console.log('解析后:', print(result6.value, { format: true }));
}

console.log('\n=== 示例完成 ===');
