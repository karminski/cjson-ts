/**
 * 示例 3: 修改和操作 JSON 数据
 * 
 * 这个示例展示如何修改现有的 JSON 数据结构
 */

import {
  parse,
  print,
  getObjectItem,
  deleteItemFromObject,
  replaceItemInObject,
  addStringToObject,
  addNumberToObject,
  addItemToObject,
  getArrayItem,
  getArraySize,
  replaceItemInArray,
  deleteItemFromArray,
  addItemToArray,
  createString,
  createNumber,
  createObject,
  detachItemFromObject,
  detachItemFromArray
} from '../src/index';

console.log('=== 示例 3: 修改和操作 JSON 数据 ===\n');

// 1. 修改对象属性
console.log('1. 修改对象属性:');
const userJson = '{"name": "张三", "age": 25, "city": "北京"}';
const userResult = parse(userJson);

if (userResult.value) {
  console.log('原始数据:', print(userResult.value));
  
  // 修改年龄
  replaceItemInObject(userResult.value, 'age', createNumber(26));
  
  // 修改城市
  replaceItemInObject(userResult.value, 'city', createString('上海'));
  
  // 添加新属性
  addStringToObject(userResult.value, 'email', 'zhangsan@example.com');
  
  console.log('修改后:', print(userResult.value, { format: true }));
}

// 2. 删除对象属性
console.log('\n2. 删除对象属性:');
const profileJson = '{"name": "李四", "age": 30, "password": "secret123", "email": "lisi@example.com"}';
const profileResult = parse(profileJson);

if (profileResult.value) {
  console.log('原始数据:', print(profileResult.value));
  
  // 删除敏感信息
  deleteItemFromObject(profileResult.value, 'password');
  
  console.log('删除密码后:', print(profileResult.value, { format: true }));
}

// 3. 操作数组
console.log('\n3. 操作数组:');
const listJson = '{"items": [1, 2, 3, 4, 5]}';
const listResult = parse(listJson);

if (listResult.value) {
  const items = getObjectItem(listResult.value, 'items');
  
  if (items) {
    console.log('原始数组:', print(items));
    console.log('数组大小:', getArraySize(items));
    
    // 修改第一个元素
    replaceItemInArray(items, 0, createNumber(10));
    
    // 删除第二个元素
    deleteItemFromArray(items, 1);
    
    // 添加新元素
    addItemToArray(items, createNumber(6));
    addItemToArray(items, createNumber(7));
    
    console.log('修改后:', print(listResult.value, { format: true }));
    console.log('新数组大小:', getArraySize(items));
  }
}

// 4. 遍历和修改数组中的对象
console.log('\n4. 遍历和修改数组中的对象:');
const studentsJson = `{
  "students": [
    {"name": "学生A", "score": 85},
    {"name": "学生B", "score": 92},
    {"name": "学生C", "score": 78}
  ]
}`;

const studentsResult = parse(studentsJson);

if (studentsResult.value) {
  console.log('原始数据:', print(studentsResult.value, { format: true }));
  
  const students = getObjectItem(studentsResult.value, 'students');
  
  if (students) {
    const size = getArraySize(students);
    
    // 给每个学生的分数加 5 分
    for (let i = 0; i < size; i++) {
      const student = getArrayItem(students, i);
      if (student) {
        const scoreItem = getObjectItem(student, 'score');
        if (scoreItem && scoreItem.isNumber()) {
          const newScore = scoreItem.valueNumber + 5;
          replaceItemInObject(student, 'score', createNumber(newScore));
        }
      }
    }
    
    console.log('\n加分后:', print(studentsResult.value, { format: true }));
  }
}

// 5. 移动和重组数据
console.log('\n5. 移动和重组数据:');
const dataJson = `{
  "temp": {"value": 123, "unit": "celsius"},
  "other": "data"
}`;

const dataResult = parse(dataJson);

if (dataResult.value) {
  console.log('原始数据:', print(dataResult.value, { format: true }));
  
  // 从对象中分离一个项目
  const tempItem = detachItemFromObject(dataResult.value, 'temp');
  
  if (tempItem) {
    // 创建新的结构
    const measurement = createObject();
    addStringToObject(measurement, 'type', 'temperature');
    addItemToObject(measurement, 'data', tempItem);
    
    // 添加到原对象
    addItemToObject(dataResult.value, 'measurement', measurement);
    
    console.log('\n重组后:', print(dataResult.value, { format: true }));
  }
}

// 6. 合并对象
console.log('\n6. 合并对象:');
const obj1Json = '{"name": "产品A", "price": 100}';
const obj2Json = '{"description": "这是一个产品", "stock": 50}';

const obj1Result = parse(obj1Json);
const obj2Result = parse(obj2Json);

if (obj1Result.value && obj2Result.value) {
  console.log('对象1:', print(obj1Result.value));
  console.log('对象2:', print(obj2Result.value));
  
  // 将 obj2 的所有属性添加到 obj1
  let child = obj2Result.value.child;
  while (child) {
    const next = child.next;
    const key = child.string;
    
    if (key) {
      // 分离并添加到 obj1
      const item = detachItemFromObject(obj2Result.value, key);
      if (item) {
        addItemToObject(obj1Result.value, key, item);
      }
    }
    
    child = next;
  }
  
  console.log('\n合并后:', print(obj1Result.value, { format: true }));
}

console.log('\n=== 示例完成 ===');
