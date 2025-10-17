/**
 * 示例 2: 从零构建 JSON 对象
 * 
 * 这个示例展示如何使用 cJSON-TS API 构建 JSON 数据结构
 */

import {
  createObject,
  createArray,
  addStringToObject,
  addNumberToObject,
  addBoolToObject,
  addNullToObject,
  addItemToObject,
  addItemToArray,
  createString,
  createNumber,
  print
} from '../src/index';

console.log('=== 示例 2: 从零构建 JSON 对象 ===\n');

// 1. 构建简单对象
console.log('1. 构建简单对象:');
const person = createObject();
addStringToObject(person, 'name', '王五');
addNumberToObject(person, 'age', 28);
addStringToObject(person, 'city', '上海');
addBoolToObject(person, 'isActive', true);

console.log(print(person, { format: true }));

// 2. 构建包含数组的对象
console.log('\n2. 构建包含数组的对象:');
const user = createObject();
addStringToObject(user, 'username', 'zhangsan');
addNumberToObject(user, 'id', 1001);

const hobbies = createArray();
addItemToArray(hobbies, createString('阅读'));
addItemToArray(hobbies, createString('旅游'));
addItemToArray(hobbies, createString('摄影'));

addItemToObject(user, 'hobbies', hobbies);

console.log(print(user, { format: true }));

// 3. 构建嵌套对象
console.log('\n3. 构建嵌套对象:');
const company = createObject();
addStringToObject(company, 'name', '科技公司');

const address = createObject();
addStringToObject(address, 'street', '中关村大街1号');
addStringToObject(address, 'city', '北京');
addStringToObject(address, 'zipCode', '100000');

addItemToObject(company, 'address', address);

const employees = createArray();
for (let i = 1; i <= 3; i++) {
  const employee = createObject();
  addStringToObject(employee, 'name', `员工${i}`);
  addNumberToObject(employee, 'id', 1000 + i);
  addItemToArray(employees, employee);
}

addItemToObject(company, 'employees', employees);

console.log(print(company, { format: true }));

// 4. 构建复杂的数据结构
console.log('\n4. 构建 API 响应格式:');
const apiResponse = createObject();
addNumberToObject(apiResponse, 'code', 200);
addStringToObject(apiResponse, 'message', 'Success');

const data = createObject();
addStringToObject(data, 'userId', 'user_123');
addStringToObject(data, 'token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
addNumberToObject(data, 'expiresIn', 3600);

addItemToObject(apiResponse, 'data', data);

const metadata = createObject();
addStringToObject(metadata, 'timestamp', new Date().toISOString());
addStringToObject(metadata, 'version', '1.0.0');

addItemToObject(apiResponse, 'metadata', metadata);

console.log(print(apiResponse, { format: true }));

// 5. 构建配置文件
console.log('\n5. 构建配置文件:');
const config = createObject();
addStringToObject(config, 'appName', 'MyApp');
addStringToObject(config, 'version', '2.0.0');

const database = createObject();
addStringToObject(database, 'host', 'localhost');
addNumberToObject(database, 'port', 5432);
addStringToObject(database, 'database', 'mydb');
addBoolToObject(database, 'ssl', true);

addItemToObject(config, 'database', database);

const features = createObject();
addBoolToObject(features, 'enableCache', true);
addBoolToObject(features, 'enableLogging', true);
addBoolToObject(features, 'debugMode', false);

addItemToObject(config, 'features', features);

console.log(print(config, { format: true }));

// 6. 构建包含 null 值的对象
console.log('\n6. 构建包含 null 值的对象:');
const profile = createObject();
addStringToObject(profile, 'name', '赵六');
addNumberToObject(profile, 'age', 35);
addNullToObject(profile, 'avatar');  // 用户还没有上传头像
addNullToObject(profile, 'bio');     // 用户还没有填写简介

console.log(print(profile, { format: true }));

console.log('\n=== 示例完成 ===');
