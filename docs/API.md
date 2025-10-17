# cJSON TypeScript API Documentation

Complete API reference for cJSON TypeScript library.

## Table of Contents

- [Core Types](#core-types)
- [Parsing and Printing](#parsing-and-printing)
- [Creating Nodes](#creating-nodes)
- [Array Operations](#array-operations)
- [Object Operations](#object-operations)
- [Memory Management](#memory-management)
- [JSON Pointer](#json-pointer)
- [JSON Patch](#json-patch)
- [JSON Merge Patch](#json-merge-patch)
- [Utility Functions](#utility-functions)
- [Type Guards](#type-guards)

## Core Types

### cJSON

The main class representing a JSON node.

```typescript
class cJSON {
  type: cJSONType;
  valueString: string | null;
  valueNumber: number | null;
  valueBoolean: boolean | null;
  next: cJSON | null;
  prev: cJSON | null;
  child: cJSON | null;
  string: string | null;
  isReference: boolean;
  stringIsConst: boolean;
  
  // Type checking methods
  isInvalid(): boolean;
  isFalse(): boolean;
  isTrue(): boolean;
  isBool(): boolean;
  isNull(): boolean;
  isNumber(): boolean;
  isString(): boolean;
  isArray(): boolean;
  isObject(): boolean;
  isRaw(): boolean;
}
```

### cJSONType

Enumeration of JSON types.

```typescript
enum cJSONType {
  Invalid = 0,
  False = 1 << 0,
  True = 1 << 1,
  Null = 1 << 2,
  Number = 1 << 3,
  String = 1 << 4,
  Array = 1 << 5,
  Object = 1 << 6,
  Raw = 1 << 7
}
```

### ParseOptions

Options for parsing JSON.

```typescript
interface ParseOptions {
  requireNullTerminated?: boolean; // Default: false
  maxDepth?: number;               // Default: 1000
}
```

### PrintOptions

Options for printing JSON.

```typescript
interface PrintOptions {
  format?: boolean;    // Default: false (minified)
  prebuffer?: number;  // Default: 0
}
```

### ParseResult

Result of parsing operation.

```typescript
interface ParseResult {
  value: cJSON | null;
  error?: ParseError;
}
```

### ParseError

Error information from parsing.

```typescript
interface ParseError {
  message: string;
  position: number;
  context: string;
}
```

## Parsing and Printing

### parse()

Parse a JSON string into a cJSON structure.

```typescript
function parse(input: string, options?: ParseOptions): ParseResult
```

**Parameters:**
- `input`: The JSON string to parse
- `options`: Optional parsing options

**Returns:** ParseResult containing the parsed cJSON or error information

**Example:**
```typescript
const result = parse('{"name": "John", "age": 30}');
if (result.value) {
  console.log('Success!');
} else {
  console.error(result.error?.message);
}
```

### print()

Print a cJSON structure to a JSON string.

```typescript
function print(item: cJSON, options?: PrintOptions): string
```

**Parameters:**
- `item`: The cJSON node to print
- `options`: Optional printing options

**Returns:** JSON string representation

**Example:**
```typescript
const json = print(root, { format: true });
```

### format()

Parse and immediately print JSON (useful for formatting/minifying).

```typescript
function format(input: string, options?: PrintOptions): string | null
```

**Parameters:**
- `input`: The JSON string to parse
- `options`: Optional printing options

**Returns:** Formatted JSON string, or null if parsing failed

**Example:**
```typescript
const minified = format('{"name": "John",  "age":  30}');
const formatted = format('{"name":"John","age":30}', { format: true });
```

## Creating Nodes

### createNull()

Create a null node.

```typescript
function createNull(): cJSON
```

### createTrue()

Create a true node.

```typescript
function createTrue(): cJSON
```

### createFalse()

Create a false node.

```typescript
function createFalse(): cJSON
```

### createBool()

Create a boolean node.

```typescript
function createBool(value: boolean): cJSON
```

### createNumber()

Create a number node.

```typescript
function createNumber(value: number): cJSON | null
```

Returns null if value is not finite (NaN, Infinity).

### createString()

Create a string node.

```typescript
function createString(value: string): cJSON | null
```

### createRaw()

Create a raw JSON node (unparsed JSON string).

```typescript
function createRaw(value: string): cJSON | null
```

### createArray()

Create an empty array node.

```typescript
function createArray(): cJSON
```

### createObject()

Create an empty object node.

```typescript
function createObject(): cJSON
```

### create()

Create a cJSON structure from a native JavaScript value.

```typescript
function create(value: any): cJSON | null
```

**Example:**
```typescript
const obj = create({ name: 'John', age: 30, tags: ['user', 'admin'] });
```

### toNative()

Convert a cJSON structure to a native JavaScript value.

```typescript
function toNative(item: cJSON): any
```

**Example:**
```typescript
const native = toNative(cjsonNode);
console.log(native.name);
```

## Array Operations

All array operations are static methods of the `ArrayOperations` class.

### ArrayOperations.getSize()

Get the size of an array.

```typescript
static getSize(array: cJSON | null): number
```

### ArrayOperations.getItem()

Get an item from an array by index.

```typescript
static getItem(array: cJSON | null, index: number): cJSON | null
```

### ArrayOperations.addItem()

Add an item to the end of an array.

```typescript
static addItem(array: cJSON, item: cJSON): boolean
```

Returns true on success, false on failure.

### ArrayOperations.insertItem()

Insert an item at a specific position in an array.

```typescript
static insertItem(array: cJSON, index: number, item: cJSON): boolean
```

### ArrayOperations.replaceItem()

Replace an item in an array.

```typescript
static replaceItem(array: cJSON, index: number, newItem: cJSON): boolean
```

### ArrayOperations.detachItem()

Detach an item from an array without deleting it.

```typescript
static detachItem(array: cJSON, index: number): cJSON | null
```

### ArrayOperations.deleteItem()

Delete an item from an array.

```typescript
static deleteItem(array: cJSON, index: number): void
```

## Object Operations

All object operations are static methods of the `ObjectOperations` class.

### ObjectOperations.getSize()

Get the number of properties in an object.

```typescript
static getSize(object: cJSON | null): number
```

### ObjectOperations.getItem()

Get an item from an object by key.

```typescript
static getItem(
  object: cJSON | null,
  key: string,
  caseSensitive?: boolean
): cJSON | null
```

**Parameters:**
- `object`: The object node
- `key`: The property key
- `caseSensitive`: Whether to use case-sensitive lookup (default: true)

### ObjectOperations.hasItem()

Check if an object has a specific key.

```typescript
static hasItem(object: cJSON | null, key: string): boolean
```

### ObjectOperations.addItem()

Add an item to an object.

```typescript
static addItem(object: cJSON, key: string, item: cJSON): boolean
```

### ObjectOperations.replaceItem()

Replace an item in an object.

```typescript
static replaceItem(
  object: cJSON,
  key: string,
  newItem: cJSON,
  caseSensitive?: boolean
): boolean
```

### ObjectOperations.detachItem()

Detach an item from an object without deleting it.

```typescript
static detachItem(
  object: cJSON,
  key: string,
  caseSensitive?: boolean
): cJSON | null
```

### ObjectOperations.deleteItem()

Delete an item from an object.

```typescript
static deleteItem(
  object: cJSON,
  key: string,
  caseSensitive?: boolean
): void
```

## Memory Management

All memory operations are static methods of the `MemoryOperations` class.

### MemoryOperations.delete()

Delete a cJSON node and all its children.

```typescript
static delete(item: cJSON | null): void
```

### MemoryOperations.duplicate()

Duplicate a cJSON node.

```typescript
static duplicate(item: cJSON, recurse: boolean): cJSON | null
```

**Parameters:**
- `item`: The node to duplicate
- `recurse`: If true, performs deep copy; if false, performs shallow copy

## JSON Pointer

JSON Pointer implementation (RFC 6901).

### JSONPointer.get()

Get a value at a JSON Pointer path.

```typescript
static get(
  root: cJSON,
  pointer: string,
  caseSensitive?: boolean
): cJSON | null
```

**Parameters:**
- `root`: The root JSON node
- `pointer`: The JSON Pointer path (e.g., "/foo/bar/0")
- `caseSensitive`: Whether to use case-sensitive lookup (default: true)

**Example:**
```typescript
const value = JSONPointer.get(root, '/users/0/name');
const escaped = JSONPointer.get(root, '/a~1b'); // ~1 = /
const tilde = JSONPointer.get(root, '/m~0n');   // ~0 = ~
```

## JSON Patch

JSON Patch implementation (RFC 6902).

### PatchOperation

Interface for patch operations.

```typescript
interface PatchOperation {
  op: 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';
  path: string;
  value?: any;
  from?: string;
}
```

### JSONPatch.apply()

Apply a JSON Patch to a document.

```typescript
static apply(
  target: cJSON,
  patches: PatchOperation[],
  caseSensitive?: boolean
): number
```

**Returns:** 0 on success, non-zero on failure

**Example:**
```typescript
const patches = [
  { op: 'add', path: '/name', value: 'John' },
  { op: 'remove', path: '/age' },
  { op: 'replace', path: '/city', value: 'NYC' }
];
const result = JSONPatch.apply(doc, patches);
```

### JSONPatch.generate()

Generate a JSON Patch from two documents.

```typescript
static generate(
  from: cJSON,
  to: cJSON,
  caseSensitive?: boolean
): PatchOperation[]
```

## JSON Merge Patch

JSON Merge Patch implementation (RFC 7386).

### JSONMergePatch.apply()

Apply a JSON Merge Patch to a document.

```typescript
static apply(
  target: cJSON,
  patch: cJSON,
  caseSensitive?: boolean
): cJSON | null
```

**Example:**
```typescript
const target = parse('{"a": "b", "c": {"d": "e"}}').value!;
const patch = parse('{"a": "z", "c": {"f": null}}').value!;
const result = JSONMergePatch.apply(target, patch);
```

### JSONMergePatch.generate()

Generate a JSON Merge Patch from two documents.

```typescript
static generate(
  from: cJSON,
  to: cJSON,
  caseSensitive?: boolean
): cJSON | null
```

## Utility Functions

### compare()

Compare two JSON nodes for equality.

```typescript
function compare(
  a: cJSON,
  b: cJSON,
  caseSensitive: boolean
): boolean
```

### minify()

Minify a JSON string by removing whitespace.

```typescript
function minify(json: string): string
```

### sortObject()

Sort an object's properties by key.

```typescript
function sortObject(
  object: cJSON,
  caseSensitive: boolean
): void
```

## Type Guards

Type guard functions for runtime type checking.

### isNullNode()

```typescript
function isNullNode(node: cJSON): node is cJSON & { type: cJSONType.Null }
```

### isBoolNode()

```typescript
function isBoolNode(node: cJSON): node is cJSON & { valueBoolean: boolean }
```

### isNumberNode()

```typescript
function isNumberNode(node: cJSON): node is cJSON & { valueNumber: number }
```

### isStringNode()

```typescript
function isStringNode(node: cJSON): node is cJSON & { valueString: string }
```

### isArrayNode()

```typescript
function isArrayNode(node: cJSON): node is cJSON & { type: cJSONType.Array }
```

### isObjectNode()

```typescript
function isObjectNode(node: cJSON): node is cJSON & { type: cJSONType.Object }
```

## Batch Operations

### createIntArray()

Create an array from a native number array.

```typescript
function createIntArray(numbers: number[]): cJSON | null
```

### createFloatArray()

Create an array from a native number array.

```typescript
function createFloatArray(numbers: number[]): cJSON | null
```

### createDoubleArray()

Create an array from a native number array.

```typescript
function createDoubleArray(numbers: number[]): cJSON | null
```

### createStringArray()

Create an array from a native string array.

```typescript
function createStringArray(strings: string[]): cJSON | null
```

### addNullToObject()

Add a null property to an object.

```typescript
function addNullToObject(object: cJSON, name: string): cJSON | null
```

### addBoolToObject()

Add a boolean property to an object.

```typescript
function addBoolToObject(
  object: cJSON,
  name: string,
  value: boolean
): cJSON | null
```

### addNumberToObject()

Add a number property to an object.

```typescript
function addNumberToObject(
  object: cJSON,
  name: string,
  value: number
): cJSON | null
```

### addStringToObject()

Add a string property to an object.

```typescript
function addStringToObject(
  object: cJSON,
  name: string,
  value: string
): cJSON | null
```

## Constants

### NESTING_LIMIT

Maximum nesting depth for parsing (default: 1000).

```typescript
const NESTING_LIMIT = 1000;
```

### CIRCULAR_LIMIT

Maximum circular reference depth for printing (default: 1000).

```typescript
const CIRCULAR_LIMIT = 1000;
```

### VERSION

Library version string.

```typescript
const VERSION = '1.0.0';
```

### LIBRARY_NAME

Library name.

```typescript
const LIBRARY_NAME = 'cjson-ts';
```

## Error Handling

All parsing errors are returned in the `ParseResult` object:

```typescript
const result = parse(invalidJson);
if (result.error) {
  console.error(`Error: ${result.error.message}`);
  console.error(`Position: ${result.error.position}`);
  console.error(`Context: ${result.error.context}`);
}
```

Operations that can fail typically return `null` or `false`:

```typescript
const item = ArrayOperations.getItem(array, 999);
if (item === null) {
  console.error('Item not found');
}

const success = ObjectOperations.addItem(obj, 'key', value);
if (!success) {
  console.error('Failed to add item');
}
```

## Best Practices

1. **Always check parse results:**
   ```typescript
   const result = parse(jsonString);
   if (result.value) {
     // Use result.value
   } else {
     // Handle result.error
   }
   ```

2. **Use type guards for type safety:**
   ```typescript
   if (isStringNode(node)) {
     // TypeScript knows node.valueString is string
     console.log(node.valueString.toUpperCase());
   }
   ```

3. **Clean up resources when needed:**
   ```typescript
   const temp = createObject();
   // Use temp...
   MemoryOperations.delete(temp); // Clean up if not added to parent
   ```

4. **Use batch operations for efficiency:**
   ```typescript
   const array = createIntArray([1, 2, 3, 4, 5]);
   // Instead of:
   // const array = createArray();
   // ArrayOperations.addItem(array, createNumber(1));
   // ArrayOperations.addItem(array, createNumber(2));
   // ...
   ```

5. **Handle case sensitivity explicitly:**
   ```typescript
   // Case-sensitive (default)
   const item = ObjectOperations.getItem(obj, 'Name');
   
   // Case-insensitive
   const item = ObjectOperations.getItem(obj, 'name', false);
   ```
