/**
 * 示例 8: 类型安全的 JSON 操作
 * 
 * 这个示例展示如何使用类型守卫进行类型安全的 JSON 操作
 */

import {
  parse,
  print,
  getObjectItem,
  getArrayItem,
  getArraySize,
  isObject,
  isArray,
  isString,
  isNumber,
  isBool,
  isNull,
  isTrue,
  isFalse
} from '../src/index';

console.log('=== 示例 8: 类型安全的 JSON 操作 ===\n');

// 1. 基本类型检查
console.log('1. 基本类型检查:\n');

const mixedJson = `{
  "string": "Hello",
  "number": 42,
  "boolean": true,
  "null": null,
  "array": [1, 2, 3],
  "object": {"key": "value"}
}`;

const mixed = parse(mixedJson);

if (mixed.value && isObject(mixed.value)) {
  console.log('检查各个字段的类型:\n');
  
  const stringItem = getObjectItem(mixed.value, 'string');
  if (stringItem) {
    console.log(`string: ${isString(stringItem) ? '✓' : '✗'} 是字符串`);
    if (isString(stringItem)) {
      console.log(`  值: "${stringItem.valueString}"`);
    }
  }
  
  const numberItem = getObjectItem(mixed.value, 'number');
  if (numberItem) {
    console.log(`number: ${isNumber(numberItem) ? '✓' : '✗'} 是数字`);
    if (isNumber(numberItem)) {
      console.log(`  值: ${numberItem.valueNumber}`);
    }
  }
  
  const boolItem = getObjectItem(mixed.value, 'boolean');
  if (boolItem) {
    console.log(`boolean: ${isBool(boolItem) ? '✓' : '✗'} 是布尔值`);
    if (isBool(boolItem)) {
      console.log(`  值: ${isTrue(boolItem) ? 'true' : 'false'}`);
    }
  }
  
  const nullItem = getObjectItem(mixed.value, 'null');
  if (nullItem) {
    console.log(`null: ${isNull(nullItem) ? '✓' : '✗'} 是 null`);
  }
  
  const arrayItem = getObjectItem(mixed.value, 'array');
  if (arrayItem) {
    console.log(`array: ${isArray(arrayItem) ? '✓' : '✗'} 是数组`);
    if (isArray(arrayItem)) {
      console.log(`  长度: ${getArraySize(arrayItem)}`);
    }
  }
  
  const objectItem = getObjectItem(mixed.value, 'object');
  if (objectItem) {
    console.log(`object: ${isObject(objectItem) ? '✓' : '✗'} 是对象`);
  }
}

// 2. 类型安全的数据提取
console.log('\n\n2. 类型安全的数据提取:\n');

interface User {
  name: string;
  age: number;
  email?: string;
  isActive: boolean;
}

function extractUser(json: string): User | null {
  const result = parse(json);
  
  if (!result.value || !isObject(result.value)) {
    console.log('✗ 不是有效的对象');
    return null;
  }
  
  const nameItem = getObjectItem(result.value, 'name');
  if (!nameItem || !isString(nameItem)) {
    console.log('✗ name 字段缺失或类型错误');
    return null;
  }
  
  const ageItem = getObjectItem(result.value, 'age');
  if (!ageItem || !isNumber(ageItem)) {
    console.log('✗ age 字段缺失或类型错误');
    return null;
  }
  
  const isActiveItem = getObjectItem(result.value, 'isActive');
  if (!isActiveItem || !isBool(isActiveItem)) {
    console.log('✗ isActive 字段缺失或类型错误');
    return null;
  }
  
  const user: User = {
    name: nameItem.valueString,
    age: ageItem.valueNumber,
    isActive: isTrue(isActiveItem)
  };
  
  // 可选字段
  const emailItem = getObjectItem(result.value, 'email');
  if (emailItem && isString(emailItem)) {
    user.email = emailItem.valueString;
  }
  
  return user;
}

const userJsons = [
  '{"name": "张三", "age": 25, "isActive": true, "email": "zhangsan@example.com"}',
  '{"name": "李四", "age": 30, "isActive": false}',
  '{"name": "王五", "age": "invalid", "isActive": true}',  // 类型错误
  '{"name": "赵六"}',  // 缺少字段
];

userJsons.forEach((json, index) => {
  console.log(`测试 ${index + 1}:`);
  const user = extractUser(json);
  if (user) {
    console.log('✓ 提取成功:', user);
  }
  console.log();
});

// 3. 类型安全的数组处理
console.log('\n3. 类型安全的数组处理:\n');

function processNumberArray(json: string): number[] {
  const result = parse(json);
  
  if (!result.value || !isArray(result.value)) {
    console.log('✗ 不是数组');
    return [];
  }
  
  const numbers: number[] = [];
  const size = getArraySize(result.value);
  
  for (let i = 0; i < size; i++) {
    const item = getArrayItem(result.value, i);
    
    if (item && isNumber(item)) {
      numbers.push(item.valueNumber);
    } else {
      console.log(`⚠ 索引 ${i} 不是数字，跳过`);
    }
  }
  
  return numbers;
}

const arrayJsons = [
  '[1, 2, 3, 4, 5]',
  '[1, "2", 3, null, 5]',  // 混合类型
  '{"not": "array"}',       // 不是数组
];

arrayJsons.forEach((json, index) => {
  console.log(`测试 ${index + 1}: ${json}`);
  const numbers = processNumberArray(json);
  console.log('结果:', numbers);
  console.log();
});

// 4. 递归类型检查
console.log('\n4. 递归类型检查:\n');

function validateStructure(item: any, depth: number = 0): void {
  const indent = '  '.repeat(depth);
  
  if (isObject(item)) {
    console.log(`${indent}对象 {`);
    
    let child = item.child;
    while (child) {
      const key = child.string || '(no key)';
      console.log(`${indent}  "${key}":`);
      validateStructure(child, depth + 2);
      child = child.next;
    }
    
    console.log(`${indent}}`);
  } else if (isArray(item)) {
    console.log(`${indent}数组 [`);
    
    let child = item.child;
    let index = 0;
    while (child) {
      console.log(`${indent}  [${index}]:`);
      validateStructure(child, depth + 2);
      child = child.next;
      index++;
    }
    
    console.log(`${indent}]`);
  } else if (isString(item)) {
    console.log(`${indent}字符串: "${item.valueString}"`);
  } else if (isNumber(item)) {
    console.log(`${indent}数字: ${item.valueNumber}`);
  } else if (isTrue(item)) {
    console.log(`${indent}布尔值: true`);
  } else if (isFalse(item)) {
    console.log(`${indent}布尔值: false`);
  } else if (isNull(item)) {
    console.log(`${indent}null`);
  } else {
    console.log(`${indent}未知类型`);
  }
}

const complexJson = `{
  "user": {
    "name": "测试",
    "tags": ["tag1", "tag2"],
    "metadata": {
      "created": "2024-01-01",
      "count": 42
    }
  }
}`;

const complex = parse(complexJson);

if (complex.value) {
  console.log('结构分析:');
  validateStructure(complex.value);
}

// 5. 类型断言辅助函数
console.log('\n\n5. 类型断言辅助函数:\n');

function assertString(item: any, fieldName: string): string {
  if (!isString(item)) {
    throw new Error(`${fieldName} 必须是字符串`);
  }
  return item.valueString;
}

function assertNumber(item: any, fieldName: string): number {
  if (!isNumber(item)) {
    throw new Error(`${fieldName} 必须是数字`);
  }
  return item.valueNumber;
}

function assertBool(item: any, fieldName: string): boolean {
  if (!isBool(item)) {
    throw new Error(`${fieldName} 必须是布尔值`);
  }
  return isTrue(item);
}

const strictJson = '{"name": "产品", "price": 99.99, "available": true}';
const strictResult = parse(strictJson);

if (strictResult.value && isObject(strictResult.value)) {
  try {
    const name = assertString(getObjectItem(strictResult.value, 'name')!, 'name');
    const price = assertNumber(getObjectItem(strictResult.value, 'price')!, 'price');
    const available = assertBool(getObjectItem(strictResult.value, 'available')!, 'available');
    
    console.log('✓ 所有类型断言通过:');
    console.log(`  name: ${name}`);
    console.log(`  price: ${price}`);
    console.log(`  available: ${available}`);
  } catch (error) {
    console.log('✗ 类型断言失败:', (error as Error).message);
  }
}

console.log('\n=== 示例完成 ===');
