/**
 * 示例 5: 使用 JSON Pointer (RFC 6901)
 * 
 * JSON Pointer 提供了一种使用字符串语法访问 JSON 文档中特定值的方法
 */

import { parse, print, getPointer, replaceItemInObject, createString, createBool } from '../src/index';

console.log('=== 示例 5: 使用 JSON Pointer ===\n');

// 测试数据
const documentJson = `{
  "user": {
    "name": "张三",
    "age": 30,
    "address": {
      "city": "北京",
      "street": "长安街1号",
      "zipCode": "100000"
    },
    "hobbies": ["阅读", "游泳", "编程"],
    "contacts": {
      "email": "zhangsan@example.com",
      "phone": "13800138000"
    }
  },
  "settings": {
    "theme": "dark",
    "language": "zh-CN",
    "notifications": {
      "email": true,
      "sms": false,
      "push": true
    }
  },
  "data": [
    {"id": 1, "value": "first"},
    {"id": 2, "value": "second"},
    {"id": 3, "value": "third"}
  ]
}`;

const result = parse(documentJson);

if (!result.value) {
    console.log('解析失败');
    process.exit(1);
}

console.log('原始文档:');
console.log(print(result.value, { format: true }));

// 1. 基本的 JSON Pointer 访问
console.log('\n\n1. 基本的 JSON Pointer 访问:');

const pointers = [
    '/user/name',
    '/user/age',
    '/user/address/city',
    '/settings/theme',
    '/settings/notifications/email',
];

pointers.forEach(pointer => {
    const value = getPointer(result.value!, pointer);
    if (value) {
        console.log(`${pointer} =>`, print(value));
    } else {
        console.log(`${pointer} => 未找到`);
    }
});

// 2. 访问数组元素
console.log('\n2. 访问数组元素:');

const arrayPointers = [
    '/user/hobbies/0',      // 第一个爱好
    '/user/hobbies/1',      // 第二个爱好
    '/user/hobbies/2',      // 第三个爱好
    '/data/0/id',           // 第一个数据项的 id
    '/data/1/value',        // 第二个数据项的 value
    '/data/2',              // 第三个数据项（整个对象）
];

arrayPointers.forEach(pointer => {
    const value = getPointer(result.value!, pointer);
    if (value) {
        console.log(`${pointer} =>`, print(value));
    } else {
        console.log(`${pointer} => 未找到`);
    }
});

// 3. 处理特殊字符
console.log('\n3. 处理特殊字符:');

// JSON Pointer 使用 ~0 表示 ~，~1 表示 /
const specialJson = `{
  "a/b": "斜杠",
  "c~d": "波浪号",
  "e^f": "插入符",
  "g|h": "竖线",
  "i\\\\j": "反斜杠",
  "k\\"l": "引号"
}`;

const specialResult = parse(specialJson);

if (specialResult.value) {
    console.log('文档:', print(specialResult.value, { format: true }));

    // 访问包含特殊字符的键
    // 注意: / 需要转义为 ~1, ~ 需要转义为 ~0
    const specialPointers = [
        '/a~1b',      // a/b
        '/c~0d',      // c~d
        '/e^f',       // e^f (^ 不需要转义)
        '/g|h',       // g|h (| 不需要转义)
    ];

    console.log('\n访问特殊键:');
    specialPointers.forEach(pointer => {
        const value = getPointer(specialResult.value!, pointer);
        if (value) {
            console.log(`${pointer} =>`, print(value));
        }
    });
}

// 4. 修改值（使用 JSON Pointer）
console.log('\n\n4. 使用 JSON Pointer 修改值:');

const modifyJson = `{
  "config": {
    "version": "1.0.0",
    "debug": false,
    "features": {
      "cache": true,
      "logging": false
    }
  }
}`;

const modifyResult = parse(modifyJson);

if (modifyResult.value) {
    console.log('修改前:');
    console.log(print(modifyResult.value, { format: true }));

    // 使用 JSON Pointer 定位，然后修改
    const configNode = getPointer(modifyResult.value, '/config');
    if (configNode) {
        replaceItemInObject(configNode, 'version', createString('2.0.0'));
        replaceItemInObject(configNode, 'debug', createBool(true));
    }

    const featuresNode = getPointer(modifyResult.value, '/config/features');
    if (featuresNode) {
        replaceItemInObject(featuresNode, 'logging', createBool(true));
    }

    console.log('\n修改后:');
    console.log(print(modifyResult.value, { format: true }));
}

// 5. 检查路径是否存在
console.log('\n5. 检查路径是否存在:');

const checkPaths = [
    '/user/name',           // 存在
    '/user/email',          // 不存在
    '/user/address/city',   // 存在
    '/user/address/country', // 不存在
    '/settings/theme',      // 存在
    '/settings/color',      // 不存在
];

checkPaths.forEach(path => {
    const value = getPointer(result.value!, path);
    console.log(`${path}: ${value ? '✓ 存在' : '✗ 不存在'}`);
});

// 6. 遍历所有路径
console.log('\n6. 列出所有可能的 JSON Pointer 路径:');

function listAllPointers(item: any, prefix: string = ''): string[] {
    const pointers: string[] = [];

    if (item.isObject()) {
        let child = item.child;
        while (child) {
            const key = child.string || '';
            const escapedKey = key.replace(/~/g, '~0').replace(/\//g, '~1');
            const path = prefix + '/' + escapedKey;

            pointers.push(path);
            pointers.push(...listAllPointers(child, path));

            child = child.next;
        }
    } else if (item.isArray()) {
        let child = item.child;
        let index = 0;
        while (child) {
            const path = prefix + '/' + index;
            pointers.push(path);
            pointers.push(...listAllPointers(child, path));

            child = child.next;
            index++;
        }
    }

    return pointers;
}

const allPointers = listAllPointers(result.value);
console.log(`\n文档中共有 ${allPointers.length} 个路径:`);
allPointers.slice(0, 20).forEach(pointer => {
    console.log(`  ${pointer}`);
});

if (allPointers.length > 20) {
    console.log(`  ... 还有 ${allPointers.length - 20} 个路径`);
}

console.log('\n=== 示例完成 ===');
