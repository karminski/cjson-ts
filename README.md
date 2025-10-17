# cJSON TypeScript

A complete TypeScript port of the [cJSON](https://github.com/DaveGamble/cJSON) C library - a lightweight JSON parser and printer.

## Features

- 🎯 **Type-Safe**: Full TypeScript support with comprehensive type definitions
- 🚀 **Fast**: Efficient parsing and printing with minimal overhead
- 📦 **Lightweight**: No external dependencies
- 🔧 **Flexible**: Support for both formatted and minified JSON
- 🎨 **Complete**: Full implementation of cJSON API
- 📚 **Standards Compliant**: Implements RFC 8259 (JSON), RFC 6901 (JSON Pointer), RFC 6902 (JSON Patch), and RFC 7386 (JSON Merge Patch)

## Installation

```bash
npm install cjson-ts
```

## Quick Start

```typescript
import { parse, print, create } from 'cjson-ts';

// Parse JSON string
const result = parse('{"name": "John", "age": 30}');
if (result.value) {
  console.log('Parsed successfully!');
}

// Create and print JSON
const obj = create({ name: 'Alice', age: 25 });
const jsonString = print(obj, { format: true });
console.log(jsonString);
```

## Core API

### Parsing

```typescript
import { parse } from 'cjson-ts';

// Basic parsing
const result = parse('{"key": "value"}');
if (result.value) {
  // Success
  const root = result.value;
} else {
  // Error
  console.error(result.error?.message);
  console.error(`Position: ${result.error?.position}`);
}

// Parsing with options
const result = parse(jsonString, {
  maxDepth: 1000,              // Maximum nesting depth
  requireNullTerminated: false  // Require null-terminated string
});
```

### Printing

```typescript
import { print } from 'cjson-ts';

// Minified output
const minified = print(root);

// Formatted output
const formatted = print(root, { format: true });

// With prebuffer
const output = print(root, {
  format: true,
  prebuffer: 256  // Pre-allocate buffer size
});
```

### Creating JSON Structures

```typescript
import {
  createNull,
  createBool,
  createNumber,
  createString,
  createArray,
  createObject,
  create
} from 'cjson-ts';

// Create primitives
const nullNode = createNull();
const boolNode = createBool(true);
const numberNode = createNumber(42);
const stringNode = createString('hello');

// Create structures
const arrayNode = createArray();
const objectNode = createObject();

// Create from native JavaScript values
const node = create({
  name: 'John',
  age: 30,
  active: true,
  tags: ['user', 'admin']
});
```

## Array Operations

```typescript
import { ArrayOperations, createNumber } from 'cjson-ts';

// Get array size
const size = ArrayOperations.getSize(arrayNode);

// Get item by index
const item = ArrayOperations.getItem(arrayNode, 0);

// Add item to array
const newItem = createNumber(42);
ArrayOperations.addItem(arrayNode, newItem);

// Insert item at position
ArrayOperations.insertItem(arrayNode, 1, newItem);

// Replace item
ArrayOperations.replaceItem(arrayNode, 0, newItem);

// Delete item
ArrayOperations.deleteItem(arrayNode, 0);

// Detach item (remove without deleting)
const detached = ArrayOperations.detachItem(arrayNode, 0);
```

## Object Operations

```typescript
import { ObjectOperations, createString } from 'cjson-ts';

// Get object size
const size = ObjectOperations.getSize(objectNode);

// Get item by key
const item = ObjectOperations.getItem(objectNode, 'name');

// Case-insensitive lookup
const item = ObjectOperations.getItem(objectNode, 'NAME', false);

// Check if key exists
const exists = ObjectOperations.hasItem(objectNode, 'name');

// Add item to object
const value = createString('John');
ObjectOperations.addItem(objectNode, 'name', value);

// Replace item
ObjectOperations.replaceItem(objectNode, 'name', newValue);

// Delete item
ObjectOperations.deleteItem(objectNode, 'name');

// Detach item (remove without deleting)
const detached = ObjectOperations.detachItem(objectNode, 'name');
```

## Memory Management

```typescript
import { MemoryOperations } from 'cjson-ts';

// Delete node and all children
MemoryOperations.delete(node);

// Duplicate node (deep copy)
const copy = MemoryOperations.duplicate(node, true);

// Shallow copy
const shallowCopy = MemoryOperations.duplicate(node, false);
```

## JSON Pointer (RFC 6901)

```typescript
import { JSONPointer } from 'cjson-ts';

const doc = parse('{"foo": ["bar", "baz"], "": 0, "a/b": 1, "m~n": 8}').value!;

// Get value at pointer
const value = JSONPointer.get(doc, '/foo/0');  // "bar"
const root = JSONPointer.get(doc, '');         // entire document
const escaped1 = JSONPointer.get(doc, '/a~1b'); // 1 (~1 = /)
const escaped2 = JSONPointer.get(doc, '/m~0n'); // 8 (~0 = ~)

// Case-insensitive lookup
const value = JSONPointer.get(doc, '/FOO', false);
```

## JSON Patch (RFC 6902)

```typescript
import { JSONPatch } from 'cjson-ts';

const doc = parse('{"a": 1, "b": [1, 2, 3]}').value!;

// Apply patches
const patches = [
  { op: 'add', path: '/c', value: 4 },
  { op: 'remove', path: '/a' },
  { op: 'replace', path: '/b/0', value: 10 },
  { op: 'move', from: '/b/1', path: '/d' },
  { op: 'copy', from: '/b/0', path: '/e' },
  { op: 'test', path: '/b/0', value: 10 }
];

const result = JSONPatch.apply(doc, patches);
if (result === 0) {
  console.log('All patches applied successfully');
}

// Generate patches
const from = parse('{"a": 1, "b": 2}').value!;
const to = parse('{"a": 1, "b": 3, "c": 4}').value!;
const patches = JSONPatch.generate(from, to);
```

## JSON Merge Patch (RFC 7386)

```typescript
import { JSONMergePatch } from 'cjson-ts';

const target = parse('{"a": "b", "c": {"d": "e", "f": "g"}}').value!;
const patch = parse('{"a": "z", "c": {"f": null, "h": "i"}}').value!;

// Apply merge patch
const result = JSONMergePatch.apply(target, patch);
// Result: {"a": "z", "c": {"d": "e", "h": "i"}}

// Generate merge patch
const from = parse('{"a": 1, "b": 2}').value!;
const to = parse('{"a": 1, "b": 3, "c": 4}').value!;
const patch = JSONMergePatch.generate(from, to);
```

## Utility Functions

```typescript
import { compare, minify, sortObject } from 'cjson-ts';

// Compare two JSON nodes
const equal = compare(node1, node2, true); // case-sensitive

// Minify JSON string
const minified = minify('{"name":  "John",  "age":  30}');
// Result: '{"name":"John","age":30}'

// Sort object keys
sortObject(objectNode, true); // case-sensitive
```

## Type Guards

```typescript
import {
  isNullNode,
  isBoolNode,
  isNumberNode,
  isStringNode,
  isArrayNode,
  isObjectNode
} from 'cjson-ts';

if (isStringNode(node)) {
  // TypeScript knows node.valueString is string
  console.log(node.valueString);
}

if (isArrayNode(node)) {
  // TypeScript knows node is an array
  let child = node.child;
  while (child) {
    console.log(child);
    child = child.next;
  }
}
```

## Advanced Usage

### Working with Linked Lists

cJSON uses a linked list structure for arrays and objects:

```typescript
// Traverse array
let current = arrayNode.child;
while (current) {
  console.log(current);
  current = current.next;
}

// Traverse object
let current = objectNode.child;
while (current) {
  console.log(`${current.string}: ${current.valueString}`);
  current = current.next;
}
```

### Reference Types

Create nodes that reference existing data without copying:

```typescript
import { createStringReference, createArrayReference } from 'cjson-ts';

// String reference (doesn't own the string)
const ref = createStringReference('constant string');

// Array/Object reference (doesn't own children)
const arrayRef = createArrayReference();
```

### Batch Operations

```typescript
import {
  createIntArray,
  createFloatArray,
  createStringArray,
  addNullToObject,
  addBoolToObject,
  addNumberToObject,
  addStringToObject
} from 'cjson-ts';

// Create arrays from native arrays
const intArray = createIntArray([1, 2, 3, 4, 5]);
const floatArray = createFloatArray([1.1, 2.2, 3.3]);
const stringArray = createStringArray(['a', 'b', 'c']);

// Add items to object in one call
const obj = createObject();
addStringToObject(obj, 'name', 'John');
addNumberToObject(obj, 'age', 30);
addBoolToObject(obj, 'active', true);
addNullToObject(obj, 'data');
```

### Converting to Native JavaScript

```typescript
import { toNative } from 'cjson-ts';

const result = parse('{"name": "John", "age": 30}');
if (result.value) {
  const obj = toNative(result.value);
  console.log(obj.name); // "John"
  console.log(obj.age);  // 30
}
```

## Error Handling

```typescript
import { parse } from 'cjson-ts';

const result = parse('{"invalid": json}');
if (result.error) {
  console.error(`Parse error: ${result.error.message}`);
  console.error(`Position: ${result.error.position}`);
  console.error(`Context: ${result.error.context}`);
}
```

## Configuration

### Parse Options

```typescript
interface ParseOptions {
  requireNullTerminated?: boolean; // Require null-terminated string
  maxDepth?: number;               // Maximum nesting depth (default: 1000)
}
```

### Print Options

```typescript
interface PrintOptions {
  format?: boolean;    // Pretty-print with indentation
  prebuffer?: number;  // Pre-allocate buffer size
}
```

## Performance

The library is optimized for performance while maintaining type safety:

- Parse 10,000 element array: ~14ms
- Parse 1,000 property object: ~5ms
- Print 10,000 element array: ~6ms
- Deep nesting (100 levels): ~0.3ms

Performance is typically 2-10x slower than native `JSON.parse`/`JSON.stringify`, which is expected for a pure TypeScript implementation.

## Browser Support

Works in all modern browsers and Node.js environments:

- Node.js >= 14
- Chrome, Firefox, Safari, Edge (latest versions)
- ES2020+ features required

## TypeScript Support

Full TypeScript support with:

- Complete type definitions
- Type guards for runtime type checking
- Generic type support
- Strict null checking

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Credits

This is a TypeScript port of [cJSON](https://github.com/DaveGamble/cJSON) by Dave Gamble.

## Related Projects

- [cJSON](https://github.com/DaveGamble/cJSON) - Original C implementation
- [cJSON Utils](https://github.com/DaveGamble/cJSON) - Additional utilities for cJSON

## API Reference

For complete API documentation, see the [API Documentation](./docs/API.md).

## Examples

查看 [examples](./examples) 目录获取更多实际使用示例：

- **01-basic-parsing.ts** - 基本的 JSON 解析
- **02-building-json.ts** - 从零构建 JSON 对象
- **03-manipulating-json.ts** - 修改和操作 JSON 数据
- **04-error-handling.ts** - 错误处理和验证
- **05-json-pointer.ts** - 使用 JSON Pointer (RFC 6901)
- **06-json-patch.ts** - 使用 JSON Patch (RFC 6902)
- **07-json-merge-patch.ts** - 使用 JSON Merge Patch (RFC 7386)
- **08-type-guards.ts** - 类型安全的 JSON 操作
- **browser-example.html** - 浏览器中的交互式示例

### 运行示例

```bash
# 使用 tsx (推荐)
npm install -g tsx
tsx examples/01-basic-parsing.ts

# 或使用 ts-node
npm install -g ts-node
ts-node examples/01-basic-parsing.ts

# 或使用辅助脚本
node examples/run-example.js 1
node examples/run-example.js all  # 运行所有示例
```

查看 [examples/README.md](./examples/README.md) 了解更多运行方式。
