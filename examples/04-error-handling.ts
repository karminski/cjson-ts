/**
 * 示例 4: 错误处理和验证
 * 
 * 这个示例展示如何处理解析错误和验证 JSON 数据
 */

import { parse, print, getObjectItem, isObject, isArray, isString, isNumber } from '../src/index';

console.log('=== 示例 4: 错误处理和验证 ===\n');

// 1. 处理无效的 JSON
console.log('1. 处理无效的 JSON:');
const invalidJsons = [
  '{"name": "test"',           // 缺少闭合括号
  '{"name": "test",}',         // 尾随逗号
  '{name: "test"}',            // 键没有引号
  '{"name": undefined}',       // 无效的值
  "{'name': 'test'}",          // 单引号
];

invalidJsons.forEach((json, index) => {
  console.log(`\n测试 ${index + 1}: ${json}`);
  const result = parse(json);
  
  if (result.value) {
    console.log('✓ 解析成功（意外）');
  } else if (result.error) {
    console.log('✗ 解析失败（预期）');
    console.log('  错误信息:', result.error.message);
    console.log('  错误位置:', result.error.position);
    console.log('  上下文:', result.error.context);
  }
});

// 2. 验证 JSON 结构
console.log('\n\n2. 验证 JSON 结构:');

interface UserSchema {
  name: string;
  age: number;
  email: string;
}

function validateUser(json: string): { valid: boolean; errors: string[]; data?: any } {
  const errors: string[] = [];
  
  // 解析 JSON
  const result = parse(json);
  
  if (!result.value) {
    errors.push(`JSON 解析失败: ${result.error?.message}`);
    return { valid: false, errors };
  }
  
  // 检查是否是对象
  if (!isObject(result.value)) {
    errors.push('根元素必须是对象');
    return { valid: false, errors };
  }
  
  // 检查必需字段
  const nameItem = getObjectItem(result.value, 'name');
  if (!nameItem) {
    errors.push('缺少必需字段: name');
  } else if (!isString(nameItem)) {
    errors.push('name 必须是字符串');
  }
  
  const ageItem = getObjectItem(result.value, 'age');
  if (!ageItem) {
    errors.push('缺少必需字段: age');
  } else if (!isNumber(ageItem)) {
    errors.push('age 必须是数字');
  } else if (ageItem.valueNumber < 0 || ageItem.valueNumber > 150) {
    errors.push('age 必须在 0-150 之间');
  }
  
  const emailItem = getObjectItem(result.value, 'email');
  if (!emailItem) {
    errors.push('缺少必需字段: email');
  } else if (!isString(emailItem)) {
    errors.push('email 必须是字符串');
  } else if (!emailItem.valueString.includes('@')) {
    errors.push('email 格式无效');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    data: errors.length === 0 ? result.value : undefined
  };
}

// 测试验证函数
const testCases = [
  { json: '{"name": "张三", "age": 25, "email": "zhangsan@example.com"}', desc: '有效数据' },
  { json: '{"name": "李四", "age": 25}', desc: '缺少 email' },
  { json: '{"name": "王五", "age": "25", "email": "wangwu@example.com"}', desc: 'age 类型错误' },
  { json: '{"name": "赵六", "age": -5, "email": "zhaoliu@example.com"}', desc: 'age 超出范围' },
  { json: '{"name": "钱七", "age": 30, "email": "qianqi"}', desc: 'email 格式无效' },
];

testCases.forEach(({ json, desc }) => {
  console.log(`\n测试: ${desc}`);
  console.log('JSON:', json);
  
  const validation = validateUser(json);
  
  if (validation.valid) {
    console.log('✓ 验证通过');
    if (validation.data) {
      console.log('数据:', print(validation.data, { format: true }));
    }
  } else {
    console.log('✗ 验证失败');
    validation.errors.forEach(error => {
      console.log('  -', error);
    });
  }
});

// 3. 安全地访问嵌套数据
console.log('\n\n3. 安全地访问嵌套数据:');

function safeGetNestedValue(json: string, path: string[]): any {
  const result = parse(json);
  
  if (!result.value) {
    console.log('解析失败:', result.error?.message);
    return null;
  }
  
  let current = result.value;
  
  for (const key of path) {
    if (!isObject(current)) {
      console.log(`路径 ${path.join('.')} 中的 ${key} 不是对象`);
      return null;
    }
    
    const item = getObjectItem(current, key);
    if (!item) {
      console.log(`找不到键: ${key}`);
      return null;
    }
    
    current = item;
  }
  
  return current;
}

const nestedJson = `{
  "user": {
    "profile": {
      "name": "测试用户",
      "settings": {
        "theme": "dark"
      }
    }
  }
}`;

console.log('JSON:', nestedJson);

// 测试不同的路径
const paths = [
  ['user', 'profile', 'name'],
  ['user', 'profile', 'settings', 'theme'],
  ['user', 'profile', 'age'],           // 不存在
  ['user', 'invalid', 'path'],          // 无效路径
];

paths.forEach(path => {
  console.log(`\n访问路径: ${path.join('.')}`);
  const value = safeGetNestedValue(nestedJson, path);
  
  if (value) {
    if (isString(value)) {
      console.log('✓ 值:', value.valueString);
    } else {
      console.log('✓ 值:', print(value));
    }
  } else {
    console.log('✗ 无法获取值');
  }
});

// 4. 处理大型 JSON 的深度限制
console.log('\n\n4. 处理深度限制:');

// 创建一个非常深的嵌套结构
function createDeepJson(depth: number): string {
  let json = '';
  for (let i = 0; i < depth; i++) {
    json += '{"a":';
  }
  json += '1';
  for (let i = 0; i < depth; i++) {
    json += '}';
  }
  return json;
}

const depths = [10, 100, 500, 1000, 2000];

depths.forEach(depth => {
  const deepJson = createDeepJson(depth);
  console.log(`\n测试深度 ${depth}:`);
  
  const result = parse(deepJson, { maxDepth: 1000 });
  
  if (result.value) {
    console.log('✓ 解析成功');
  } else {
    console.log('✗ 解析失败:', result.error?.message);
  }
});

console.log('\n=== 示例完成 ===');
