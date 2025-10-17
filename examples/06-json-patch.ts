/**
 * 示例 6: 使用 JSON Patch (RFC 6902)
 * 
 * JSON Patch 定义了一种表示 JSON 文档修改的格式
 */

import { parse, print, applyPatches, createPatch } from '../src/index';

console.log('=== 示例 6: 使用 JSON Patch ===\n');

// 1. 基本的 Patch 操作
console.log('1. 基本的 Patch 操作:\n');

const originalJson = `{
  "name": "张三",
  "age": 25,
  "city": "北京"
}`;

const original = parse(originalJson);

if (original.value) {
  console.log('原始文档:');
  console.log(print(original.value, { format: true }));
  
  // Add 操作 - 添加新字段
  console.log('\n--- Add 操作 ---');
  const addPatch = parse('[{"op": "add", "path": "/email", "value": "zhangsan@example.com"}]');
  if (addPatch.value) {
    const result1 = applyPatches(original.value, addPatch.value);
    if (result1.success && result1.result) {
      console.log('添加 email 后:');
      console.log(print(result1.result, { format: true }));
    }
  }
  
  // Replace 操作 - 替换现有字段
  console.log('\n--- Replace 操作 ---');
  const replacePatch = parse('[{"op": "replace", "path": "/age", "value": 26}]');
  if (replacePatch.value) {
    const result2 = applyPatches(original.value, replacePatch.value);
    if (result2.success && result2.result) {
      console.log('修改年龄后:');
      console.log(print(result2.result, { format: true }));
    }
  }
  
  // Remove 操作 - 删除字段
  console.log('\n--- Remove 操作 ---');
  const removePatch = parse('[{"op": "remove", "path": "/city"}]');
  if (removePatch.value) {
    const result3 = applyPatches(original.value, removePatch.value);
    if (result3.success && result3.result) {
      console.log('删除城市后:');
      console.log(print(result3.result, { format: true }));
    }
  }
}

// 2. 数组操作
console.log('\n\n2. 数组操作:\n');

const arrayJson = `{
  "items": ["苹果", "香蕉", "橙子"]
}`;

const arrayDoc = parse(arrayJson);

if (arrayDoc.value) {
  console.log('原始数组:');
  console.log(print(arrayDoc.value, { format: true }));
  
  // 在数组末尾添加
  console.log('\n--- 在末尾添加 ---');
  const addEndPatch = parse('[{"op": "add", "path": "/items/-", "value": "葡萄"}]');
  if (addEndPatch.value) {
    const result = applyPatches(arrayDoc.value, addEndPatch.value);
    if (result.success && result.result) {
      console.log(print(result.result, { format: true }));
    }
  }
  
  // 在指定位置插入
  console.log('\n--- 在索引 1 插入 ---');
  const insertPatch = parse('[{"op": "add", "path": "/items/1", "value": "西瓜"}]');
  if (insertPatch.value) {
    const result = applyPatches(arrayDoc.value, insertPatch.value);
    if (result.success && result.result) {
      console.log(print(result.result, { format: true }));
    }
  }
  
  // 删除数组元素
  console.log('\n--- 删除索引 0 ---');
  const removeItemPatch = parse('[{"op": "remove", "path": "/items/0"}]');
  if (removeItemPatch.value) {
    const result = applyPatches(arrayDoc.value, removeItemPatch.value);
    if (result.success && result.result) {
      console.log(print(result.result, { format: true }));
    }
  }
}

// 3. Move 和 Copy 操作
console.log('\n\n3. Move 和 Copy 操作:\n');

const structureJson = `{
  "personal": {
    "name": "李四",
    "age": 30
  },
  "work": {
    "company": "科技公司"
  }
}`;

const structureDoc = parse(structureJson);

if (structureDoc.value) {
  console.log('原始结构:');
  console.log(print(structureDoc.value, { format: true }));
  
  // Move 操作 - 移动字段
  console.log('\n--- Move 操作: 将 age 移到 work ---');
  const movePatch = parse('[{"op": "move", "from": "/personal/age", "path": "/work/age"}]');
  if (movePatch.value) {
    const result = applyPatches(structureDoc.value, movePatch.value);
    if (result.success && result.result) {
      console.log(print(result.result, { format: true }));
    }
  }
  
  // Copy 操作 - 复制字段
  console.log('\n--- Copy 操作: 复制 name 到 work ---');
  const copyPatch = parse('[{"op": "copy", "from": "/personal/name", "path": "/work/employeeName"}]');
  if (copyPatch.value) {
    const result = applyPatches(structureDoc.value, copyPatch.value);
    if (result.success && result.result) {
      console.log(print(result.result, { format: true }));
    }
  }
}

// 4. Test 操作
console.log('\n\n4. Test 操作（条件检查）:\n');

const testJson = `{
  "version": "1.0.0",
  "status": "active"
}`;

const testDoc = parse(testJson);

if (testDoc.value) {
  console.log('文档:');
  console.log(print(testDoc.value, { format: true }));
  
  // Test 成功的情况
  console.log('\n--- Test: 检查 version 是否为 1.0.0 ---');
  const testSuccessPatch = parse('[{"op": "test", "path": "/version", "value": "1.0.0"}]');
  if (testSuccessPatch.value) {
    const result = applyPatches(testDoc.value, testSuccessPatch.value);
    console.log(result.success ? '✓ 测试通过' : '✗ 测试失败');
  }
  
  // Test 失败的情况
  console.log('\n--- Test: 检查 version 是否为 2.0.0 ---');
  const testFailPatch = parse('[{"op": "test", "path": "/version", "value": "2.0.0"}]');
  if (testFailPatch.value) {
    const result = applyPatches(testDoc.value, testFailPatch.value);
    console.log(result.success ? '✓ 测试通过' : '✗ 测试失败');
    if (!result.success) {
      console.log('错误:', result.error);
    }
  }
}

// 5. 批量操作
console.log('\n\n5. 批量操作（多个 patch）:\n');

const batchJson = `{
  "user": {
    "name": "王五",
    "age": 28,
    "city": "上海"
  },
  "settings": {
    "theme": "light"
  }
}`;

const batchDoc = parse(batchJson);

if (batchDoc.value) {
  console.log('原始文档:');
  console.log(print(batchDoc.value, { format: true }));
  
  // 一次应用多个 patch
  const batchPatch = parse(`[
    {"op": "replace", "path": "/user/age", "value": 29},
    {"op": "add", "path": "/user/email", "value": "wangwu@example.com"},
    {"op": "replace", "path": "/settings/theme", "value": "dark"},
    {"op": "add", "path": "/settings/language", "value": "zh-CN"}
  ]`);
  
  if (batchPatch.value) {
    console.log('\n应用批量修改...');
    const result = applyPatches(batchDoc.value, batchPatch.value);
    
    if (result.success && result.result) {
      console.log('\n修改后:');
      console.log(print(result.result, { format: true }));
    } else {
      console.log('批量操作失败:', result.error);
    }
  }
}

// 6. 生成 Patch
console.log('\n\n6. 自动生成 Patch:\n');

const beforeJson = `{
  "name": "产品A",
  "price": 100,
  "stock": 50
}`;

const afterJson = `{
  "name": "产品A",
  "price": 120,
  "stock": 45,
  "discount": 0.1
}`;

const before = parse(beforeJson);
const after = parse(afterJson);

if (before.value && after.value) {
  console.log('修改前:');
  console.log(print(before.value, { format: true }));
  
  console.log('\n修改后:');
  console.log(print(after.value, { format: true }));
  
  // 生成 patch
  const patch = createPatch(before.value, after.value);
  
  if (patch) {
    console.log('\n生成的 Patch:');
    console.log(print(patch, { format: true }));
    
    // 验证 patch
    console.log('\n应用生成的 patch:');
    const result = applyPatches(before.value, patch);
    
    if (result.success && result.result) {
      console.log(print(result.result, { format: true }));
    }
  }
}

console.log('\n=== 示例完成 ===');
