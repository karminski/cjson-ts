# cJSON TypeScript Examples

Practical examples demonstrating common use cases.

## Table of Contents

- [Basic Parsing and Printing](#basic-parsing-and-printing)
- [Creating JSON Structures](#creating-json-structures)
- [Manipulating Arrays](#manipulating-arrays)
- [Manipulating Objects](#manipulating-objects)
- [Working with JSON Pointer](#working-with-json-pointer)
- [Applying JSON Patches](#applying-json-patches)
- [Using JSON Merge Patch](#using-json-merge-patch)
- [Real-World Scenarios](#real-world-scenarios)

## Basic Parsing and Printing

### Parse and Access Data

```typescript
import { parse, ObjectOperations, ArrayOperations } from 'cjson-ts';

const jsonStr = `{
  "name": "John Doe",
  "age": 30,
  "email": "john@example.com",
  "tags": ["developer", "typescript"]
}`;

const result = parse(jsonStr);
if (result.value) {
  const root = result.value;
  
  // Access object properties
  const name = ObjectOperations.getItem(root, 'name');
  console.log(name?.valueString); // "John Doe"
  
  // Access array
  const tags = ObjectOperations.getItem(root, 'tags');
  if (tags) {
    const firstTag = ArrayOperations.getItem(tags, 0);
    console.log(firstTag?.valueString); // "developer"
  }
}
```

### Pretty Print JSON

```typescript
import { parse, print } from 'cjson-ts';

const minified = '{"name":"John","age":30,"city":"NYC"}';
const result = parse(minified);

if (result.value) {
  const formatted = print(result.value, { format: true });
  console.log(formatted);
  /*
  {
    "name": "John",
    "age": 30,
    "city": "NYC"
  }
  */
}
```

### Minify JSON

```typescript
import { minify } from 'cjson-ts';

const formatted = `{
  "name": "John",
  "age": 30,
  "city": "NYC"
}`;

const minified = minify(formatted);
console.log(minified); // {"name":"John","age":30,"city":"NYC"}
```

## Creating JSON Structures

### Build Object from Scratch

```typescript
import {
  createObject,
  addStringToObject,
  addNumberToObject,
  addBoolToObject,
  print
} from 'cjson-ts';

const user = createObject();
addStringToObject(user, 'name', 'Alice');
addNumberToObject(user, 'age', 25);
addBoolToObject(user, 'active', true);

console.log(print(user));
// {"name":"Alice","age":25,"active":true}
```

### Build Array from Scratch

```typescript
import {
  createArray,
  createString,
  createNumber,
  ArrayOperations,
  print
} from 'cjson-ts';

const tags = createArray();
ArrayOperations.addItem(tags, createString('javascript')!);
ArrayOperations.addItem(tags, createString('typescript')!);
ArrayOperations.addItem(tags, createString('node')!);

console.log(print(tags));
// ["javascript","typescript","node"]
```

### Build Nested Structure

```typescript
import {
  createObject,
  createArray,
  addStringToObject,
  addNumberToObject,
  ObjectOperations,
  ArrayOperations,
  print
} from 'cjson-ts';

const company = createObject();
addStringToObject(company, 'name', 'Tech Corp');

// Add employees array
const employees = createArray();

const emp1 = createObject();
addStringToObject(emp1, 'name', 'Alice');
addNumberToObject(emp1, 'id', 1);
ArrayOperations.addItem(employees, emp1);

const emp2 = createObject();
addStringToObject(emp2, 'name', 'Bob');
addNumberToObject(emp2, 'id', 2);
ArrayOperations.addItem(employees, emp2);

ObjectOperations.addItem(company, 'employees', employees);

console.log(print(company, { format: true }));
```

### Use Native JavaScript Values

```typescript
import { create, print } from 'cjson-ts';

const data = {
  company: 'Tech Corp',
  employees: [
    { id: 1, name: 'Alice', role: 'Developer' },
    { id: 2, name: 'Bob', role: 'Designer' }
  ],
  founded: 2020,
  active: true
};

const root = create(data);
if (root) {
  console.log(print(root, { format: true }));
}
```

## Manipulating Arrays

### Add Items to Array

```typescript
import { createArray, createNumber, ArrayOperations, print } from 'cjson-ts';

const numbers = createArray();

// Add items
ArrayOperations.addItem(numbers, createNumber(1)!);
ArrayOperations.addItem(numbers, createNumber(2)!);
ArrayOperations.addItem(numbers, createNumber(3)!);

console.log(print(numbers)); // [1,2,3]
```

### Insert Item at Position

```typescript
import { createIntArray, createNumber, ArrayOperations, print } from 'cjson-ts';

const numbers = createIntArray([1, 2, 4, 5])!;

// Insert 3 at index 2
ArrayOperations.insertItem(numbers, 2, createNumber(3)!);

console.log(print(numbers)); // [1,2,3,4,5]
```

### Remove Items from Array

```typescript
import { createIntArray, ArrayOperations, print } from 'cjson-ts';

const numbers = createIntArray([1, 2, 3, 4, 5])!;

// Remove item at index 2 (value 3)
ArrayOperations.deleteItem(numbers, 2);

console.log(print(numbers)); // [1,2,4,5]
```

### Replace Array Item

```typescript
import { createIntArray, createNumber, ArrayOperations, print } from 'cjson-ts';

const numbers = createIntArray([1, 2, 3, 4, 5])!;

// Replace item at index 2 with 99
ArrayOperations.replaceItem(numbers, 2, createNumber(99)!);

console.log(print(numbers)); // [1,2,99,4,5]
```

### Iterate Over Array

```typescript
import { parse, ArrayOperations } from 'cjson-ts';

const result = parse('[1, 2, 3, 4, 5]');
if (result.value) {
  const array = result.value;
  
  // Method 1: Using linked list
  let current = array.child;
  while (current) {
    console.log(current.valueNumber);
    current = current.next;
  }
  
  // Method 2: Using index
  const size = ArrayOperations.getSize(array);
  for (let i = 0; i < size; i++) {
    const item = ArrayOperations.getItem(array, i);
    console.log(item?.valueNumber);
  }
}
```

## Manipulating Objects

### Add Properties to Object

```typescript
import {
  createObject,
  createString,
  createNumber,
  ObjectOperations,
  print
} from 'cjson-ts';

const user = createObject();

ObjectOperations.addItem(user, 'name', createString('John')!);
ObjectOperations.addItem(user, 'age', createNumber(30)!);

console.log(print(user)); // {"name":"John","age":30}
```

### Remove Properties from Object

```typescript
import { parse, ObjectOperations, print } from 'cjson-ts';

const result = parse('{"name":"John","age":30,"city":"NYC"}');
if (result.value) {
  const obj = result.value;
  
  // Remove 'age' property
  ObjectOperations.deleteItem(obj, 'age');
  
  console.log(print(obj)); // {"name":"John","city":"NYC"}
}
```

### Update Object Property

```typescript
import {
  parse,
  createString,
  ObjectOperations,
  print
} from 'cjson-ts';

const result = parse('{"name":"John","age":30}');
if (result.value) {
  const obj = result.value;
  
  // Update name
  ObjectOperations.replaceItem(obj, 'name', createString('Jane')!);
  
  console.log(print(obj)); // {"name":"Jane","age":30}
}
```

### Check if Property Exists

```typescript
import { parse, ObjectOperations } from 'cjson-ts';

const result = parse('{"name":"John","age":30}');
if (result.value) {
  const obj = result.value;
  
  console.log(ObjectOperations.hasItem(obj, 'name')); // true
  console.log(ObjectOperations.hasItem(obj, 'email')); // false
}
```

### Iterate Over Object Properties

```typescript
import { parse } from 'cjson-ts';

const result = parse('{"name":"John","age":30,"city":"NYC"}');
if (result.value) {
  const obj = result.value;
  
  let current = obj.child;
  while (current) {
    console.log(`${current.string}: ${current.valueString || current.valueNumber}`);
    current = current.next;
  }
}
```

## Working with JSON Pointer

### Access Nested Values

```typescript
import { parse, JSONPointer, print } from 'cjson-ts';

const json = `{
  "users": [
    {"id": 1, "name": "Alice"},
    {"id": 2, "name": "Bob"}
  ],
  "metadata": {
    "version": "1.0",
    "count": 2
  }
}`;

const result = parse(json);
if (result.value) {
  const root = result.value;
  
  // Get first user
  const firstUser = JSONPointer.get(root, '/users/0');
  console.log(print(firstUser!)); // {"id":1,"name":"Alice"}
  
  // Get user name
  const name = JSONPointer.get(root, '/users/0/name');
  console.log(name?.valueString); // "Alice"
  
  // Get metadata version
  const version = JSONPointer.get(root, '/metadata/version');
  console.log(version?.valueString); // "1.0"
}
```

### Handle Special Characters

```typescript
import { parse, JSONPointer } from 'cjson-ts';

const json = `{
  "a/b": 1,
  "m~n": 2,
  "": 3
}`;

const result = parse(json);
if (result.value) {
  const root = result.value;
  
  // ~1 represents /
  const slash = JSONPointer.get(root, '/a~1b');
  console.log(slash?.valueNumber); // 1
  
  // ~0 represents ~
  const tilde = JSONPointer.get(root, '/m~0n');
  console.log(tilde?.valueNumber); // 2
  
  // Empty string key
  const empty = JSONPointer.get(root, '/');
  console.log(empty?.valueNumber); // 3
}
```

## Applying JSON Patches

### Add, Remove, Replace Operations

```typescript
import { parse, JSONPatch, print } from 'cjson-ts';

const doc = parse('{"name":"John","age":30}').value!;

const patches = [
  { op: 'add' as const, path: '/email', value: 'john@example.com' },
  { op: 'remove' as const, path: '/age' },
  { op: 'replace' as const, path: '/name', value: 'Jane' }
];

JSONPatch.apply(doc, patches);

console.log(print(doc));
// {"name":"Jane","email":"john@example.com"}
```

### Move and Copy Operations

```typescript
import { parse, JSONPatch, print } from 'cjson-ts';

const doc = parse('{"a":1,"b":2,"c":3}').value!;

const patches = [
  { op: 'move' as const, from: '/a', path: '/d' },
  { op: 'copy' as const, from: '/b', path: '/e' }
];

JSONPatch.apply(doc, patches);

console.log(print(doc));
// {"b":2,"c":3,"d":1,"e":2}
```

### Test Operation

```typescript
import { parse, JSONPatch } from 'cjson-ts';

const doc = parse('{"name":"John","age":30}').value!;

const patches = [
  { op: 'test' as const, path: '/name', value: 'John' },
  { op: 'replace' as const, path: '/age', value: 31 }
];

const result = JSONPatch.apply(doc, patches);
if (result === 0) {
  console.log('All patches applied successfully');
} else {
  console.log('Patch application failed');
}
```

### Generate Patch

```typescript
import { parse, JSONPatch, print } from 'cjson-ts';

const from = parse('{"name":"John","age":30}').value!;
const to = parse('{"name":"Jane","age":30,"email":"jane@example.com"}').value!;

const patches = JSONPatch.generate(from, to);

console.log(JSON.stringify(patches, null, 2));
/*
[
  {
    "op": "replace",
    "path": "/name",
    "value": "Jane"
  },
  {
    "op": "add",
    "path": "/email",
    "value": "jane@example.com"
  }
]
*/
```

## Using JSON Merge Patch

### Apply Merge Patch

```typescript
import { parse, JSONMergePatch, print } from 'cjson-ts';

const target = parse('{"a":"b","c":{"d":"e","f":"g"}}').value!;
const patch = parse('{"a":"z","c":{"f":null,"h":"i"}}').value!;

const result = JSONMergePatch.apply(target, patch);

console.log(print(result!));
// {"a":"z","c":{"d":"e","h":"i"}}
```

### Generate Merge Patch

```typescript
import { parse, JSONMergePatch, print } from 'cjson-ts';

const from = parse('{"a":1,"b":2,"c":3}').value!;
const to = parse('{"a":1,"b":99,"d":4}').value!;

const patch = JSONMergePatch.generate(from, to);

console.log(print(patch!, { format: true }));
/*
{
  "b": 99,
  "c": null,
  "d": 4
}
*/
```

## Real-World Scenarios

### Configuration File Management

```typescript
import { parse, ObjectOperations, print } from 'cjson-ts';
import * as fs from 'fs';

// Read config file
const configStr = fs.readFileSync('config.json', 'utf-8');
const result = parse(configStr);

if (result.value) {
  const config = result.value;
  
  // Update a setting
  const dbConfig = ObjectOperations.getItem(config, 'database');
  if (dbConfig) {
    ObjectOperations.replaceItem(
      dbConfig,
      'host',
      createString('localhost')!
    );
  }
  
  // Save back to file
  fs.writeFileSync('config.json', print(config, { format: true }));
}
```

### API Response Transformation

```typescript
import { parse, ObjectOperations, ArrayOperations, create, print } from 'cjson-ts';

// Parse API response
const apiResponse = parse(`{
  "data": [
    {"id": 1, "name": "Alice", "status": "active"},
    {"id": 2, "name": "Bob", "status": "inactive"},
    {"id": 3, "name": "Charlie", "status": "active"}
  ]
}`).value!;

// Filter active users
const data = ObjectOperations.getItem(apiResponse, 'data')!;
const filtered = createArray();

let current = data.child;
while (current) {
  const status = ObjectOperations.getItem(current, 'status');
  if (status?.valueString === 'active') {
    ArrayOperations.addItem(filtered, current);
  }
  current = current.next;
}

// Create new response
const newResponse = createObject();
ObjectOperations.addItem(newResponse, 'activeUsers', filtered);

console.log(print(newResponse, { format: true }));
```

### Data Validation

```typescript
import { parse, ObjectOperations, isStringNode, isNumberNode } from 'cjson-ts';

function validateUser(userJson: string): boolean {
  const result = parse(userJson);
  if (!result.value) {
    console.error('Invalid JSON');
    return false;
  }
  
  const user = result.value;
  
  // Check required fields
  const name = ObjectOperations.getItem(user, 'name');
  if (!name || !isStringNode(name)) {
    console.error('Missing or invalid name');
    return false;
  }
  
  const age = ObjectOperations.getItem(user, 'age');
  if (!age || !isNumberNode(age)) {
    console.error('Missing or invalid age');
    return false;
  }
  
  if (age.valueNumber! < 0 || age.valueNumber! > 150) {
    console.error('Age out of range');
    return false;
  }
  
  return true;
}

console.log(validateUser('{"name":"John","age":30}')); // true
console.log(validateUser('{"name":"John","age":-5}')); // false
```

### Deep Clone and Modify

```typescript
import { parse, MemoryOperations, ObjectOperations, createString, print } from 'cjson-ts';

const original = parse('{"name":"John","settings":{"theme":"dark"}}').value!;

// Deep clone
const clone = MemoryOperations.duplicate(original, true)!;

// Modify clone
const settings = ObjectOperations.getItem(clone, 'settings')!;
ObjectOperations.replaceItem(settings, 'theme', createString('light')!);

// Original is unchanged
console.log('Original:', print(original));
// {"name":"John","settings":{"theme":"dark"}}

console.log('Clone:', print(clone));
// {"name":"John","settings":{"theme":"light"}}
```

### Merge Multiple JSON Documents

```typescript
import { parse, ObjectOperations, print } from 'cjson-ts';

function mergeObjects(target: cJSON, source: cJSON): void {
  let current = source.child;
  while (current) {
    const key = current.string!;
    const existing = ObjectOperations.getItem(target, key);
    
    if (existing) {
      ObjectOperations.replaceItem(target, key, current);
    } else {
      ObjectOperations.addItem(target, key, current);
    }
    
    current = current.next;
  }
}

const base = parse('{"a":1,"b":2}').value!;
const override = parse('{"b":99,"c":3}').value!;

mergeObjects(base, override);

console.log(print(base)); // {"a":1,"b":99,"c":3}
```

### Build Query String from JSON

```typescript
import { parse } from 'cjson-ts';

function jsonToQueryString(json: string): string {
  const result = parse(json);
  if (!result.value) return '';
  
  const params: string[] = [];
  let current = result.value.child;
  
  while (current) {
    const key = encodeURIComponent(current.string || '');
    const value = encodeURIComponent(
      current.valueString || current.valueNumber?.toString() || ''
    );
    params.push(`${key}=${value}`);
    current = current.next;
  }
  
  return params.join('&');
}

const query = jsonToQueryString('{"search":"hello world","page":1,"limit":10}');
console.log(query); // search=hello%20world&page=1&limit=10
```
