/**
 * 示例 7: 使用 JSON Merge Patch (RFC 7386)
 * 
 * JSON Merge Patch 提供了一种更简单的方式来描述 JSON 文档的修改
 */

import { parse, print, applyMergePatch, createMergePatch } from '../src/index';

console.log('=== 示例 7: 使用 JSON Merge Patch ===\n');

// 1. 基本的 Merge Patch
console.log('1. 基本的 Merge Patch:\n');

const doc1Json = `{
  "name": "张三",
  "age": 25,
  "city": "北京"
}`;

const doc1 = parse(doc1Json);

if (doc1.value) {
  console.log('原始文档:');
  console.log(print(doc1.value, { format: true }));
  
  // 修改和添加字段
  const patch1 = parse('{"age": 26, "email": "zhangsan@example.com"}');
  
  if (patch1.value) {
    console.log('\nMerge Patch:');
    console.log(print(patch1.value, { format: true }));
    
    const result = applyMergePatch(doc1.value, patch1.value);
    
    if (result) {
      console.log('\n应用后:');
      console.log(print(result, { format: true }));
    }
  }
}

// 2. 删除字段（使用 null）
console.log('\n\n2. 删除字段（使用 null）:\n');

const doc2Json = `{
  "name": "李四",
  "age": 30,
  "city": "上海",
  "phone": "13800138000"
}`;

const doc2 = parse(doc2Json);

if (doc2.value) {
  console.log('原始文档:');
  console.log(print(doc2.value, { format: true }));
  
  // 使用 null 删除字段
  const patch2 = parse('{"phone": null, "city": null}');
  
  if (patch2.value) {
    console.log('\nMerge Patch (null 表示删除):');
    console.log(print(patch2.value, { format: true }));
    
    const result = applyMergePatch(doc2.value, patch2.value);
    
    if (result) {
      console.log('\n应用后:');
      console.log(print(result, { format: true }));
    }
  }
}

// 3. 嵌套对象的合并
console.log('\n\n3. 嵌套对象的合并:\n');

const doc3Json = `{
  "user": {
    "name": "王五",
    "profile": {
      "age": 28,
      "city": "深圳"
    }
  },
  "settings": {
    "theme": "light",
    "language": "zh-CN"
  }
}`;

const doc3 = parse(doc3Json);

if (doc3.value) {
  console.log('原始文档:');
  console.log(print(doc3.value, { format: true }));
  
  // 部分更新嵌套对象
  const patch3 = parse(`{
    "user": {
      "profile": {
        "age": 29,
        "email": "wangwu@example.com"
      }
    },
    "settings": {
      "theme": "dark"
    }
  }`);
  
  if (patch3.value) {
    console.log('\nMerge Patch:');
    console.log(print(patch3.value, { format: true }));
    
    const result = applyMergePatch(doc3.value, patch3.value);
    
    if (result) {
      console.log('\n应用后:');
      console.log(print(result, { format: true }));
    }
  }
}

// 4. 替换整个对象
console.log('\n\n4. 替换整个嵌套对象:\n');

const doc4Json = `{
  "config": {
    "database": {
      "host": "localhost",
      "port": 5432,
      "name": "mydb"
    }
  }
}`;

const doc4 = parse(doc4Json);

if (doc4.value) {
  console.log('原始文档:');
  console.log(print(doc4.value, { format: true }));
  
  // 完全替换 database 配置
  const patch4 = parse(`{
    "config": {
      "database": {
        "host": "prod-server",
        "port": 3306
      }
    }
  }`);
  
  if (patch4.value) {
    console.log('\nMerge Patch:');
    console.log(print(patch4.value, { format: true }));
    
    const result = applyMergePatch(doc4.value, patch4.value);
    
    if (result) {
      console.log('\n应用后（注意 name 字段被删除了）:');
      console.log(print(result, { format: true }));
    }
  }
}

// 5. 数组的处理
console.log('\n\n5. 数组的处理:\n');

const doc5Json = `{
  "items": [1, 2, 3],
  "tags": ["tag1", "tag2"]
}`;

const doc5 = parse(doc5Json);

if (doc5.value) {
  console.log('原始文档:');
  console.log(print(doc5.value, { format: true }));
  
  // 注意：Merge Patch 会完全替换数组，而不是合并
  const patch5 = parse(`{
    "items": [4, 5, 6, 7],
    "tags": ["newTag"]
  }`);
  
  if (patch5.value) {
    console.log('\nMerge Patch:');
    console.log(print(patch5.value, { format: true }));
    
    const result = applyMergePatch(doc5.value, patch5.value);
    
    if (result) {
      console.log('\n应用后（数组被完全替换）:');
      console.log(print(result, { format: true }));
    }
  }
}

// 6. 生成 Merge Patch
console.log('\n\n6. 自动生成 Merge Patch:\n');

const beforeJson = `{
  "name": "产品A",
  "price": 100,
  "stock": 50,
  "description": "旧描述"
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
  
  // 生成 merge patch
  const patch = createMergePatch(before.value, after.value);
  
  if (patch) {
    console.log('\n生成的 Merge Patch:');
    console.log(print(patch, { format: true }));
    
    // 验证 patch
    console.log('\n应用生成的 patch:');
    const result = applyMergePatch(before.value, patch);
    
    if (result) {
      console.log(print(result, { format: true }));
    }
  }
}

// 7. 实际应用：配置更新
console.log('\n\n7. 实际应用：配置更新:\n');

const configJson = `{
  "app": {
    "name": "MyApp",
    "version": "1.0.0",
    "features": {
      "auth": true,
      "cache": false,
      "logging": true
    }
  },
  "database": {
    "host": "localhost",
    "port": 5432
  }
}`;

const config = parse(configJson);

if (config.value) {
  console.log('当前配置:');
  console.log(print(config.value, { format: true }));
  
  // 用户更新配置
  const userUpdate = parse(`{
    "app": {
      "version": "1.1.0",
      "features": {
        "cache": true
      }
    },
    "database": {
      "host": "prod-server"
    }
  }`);
  
  if (userUpdate.value) {
    console.log('\n用户更新:');
    console.log(print(userUpdate.value, { format: true }));
    
    const result = applyMergePatch(config.value, userUpdate.value);
    
    if (result) {
      console.log('\n更新后的配置:');
      console.log(print(result, { format: true }));
    }
  }
}

// 8. Merge Patch vs JSON Patch 对比
console.log('\n\n8. Merge Patch vs JSON Patch 对比:\n');

console.log('Merge Patch 的特点:');
console.log('  ✓ 语法简单，易于理解');
console.log('  ✓ 适合简单的更新场景');
console.log('  ✓ 使用 null 删除字段');
console.log('  ✓ 数组会被完全替换');
console.log('  ✗ 无法表示复杂的操作（如 move, copy）');
console.log('  ✗ 无法在数组中间插入元素');
console.log('  ✗ 无法设置值为 null（会被解释为删除）');

console.log('\nJSON Patch 的特点:');
console.log('  ✓ 功能强大，支持多种操作');
console.log('  ✓ 可以精确控制数组操作');
console.log('  ✓ 支持 test 操作进行条件检查');
console.log('  ✓ 可以设置值为 null');
console.log('  ✗ 语法相对复杂');
console.log('  ✗ 需要更多的代码来表示简单更新');

console.log('\n=== 示例完成 ===');
