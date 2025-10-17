import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { cJSONType } from '../src/core/types';
import { compare, sortObject, minify, findPointerFromObjectTo } from '../src/utils/utilities';
import { createNumber, createString, createArray, createObject, createTrue, createFalse, createNull } from '../src/core/helpers';
import { ObjectOperations } from '../src/core/object';

// Helper function to add items to objects
function addToObject(object: cJSON, key: string, item: cJSON): void {
  item.string = key;
  ObjectOperations.addItem(object, key, item);
}

describe('Utilities - compare', () => {
  it('should return true for two null values', () => {
    expect(compare(null, null)).toBe(true);
  });

  it('should return false when one value is null', () => {
    const node = createNumber(42)!;
    expect(compare(node, null)).toBe(false);
    expect(compare(null, node)).toBe(false);
  });

  it('should return false for different types', () => {
    const num = createNumber(42)!;
    const str = createString('42')!;
    expect(compare(num, str)).toBe(false);
  });

  it('should compare numbers correctly', () => {
    const num1 = createNumber(42)!;
    const num2 = createNumber(42)!;
    const num3 = createNumber(43)!;
    
    expect(compare(num1, num2)).toBe(true);
    expect(compare(num1, num3)).toBe(false);
  });

  it('should compare floating point numbers with epsilon', () => {
    const num1 = createNumber(0.1 + 0.2)!;
    const num2 = createNumber(0.3)!;
    
    // Should be equal within epsilon
    expect(compare(num1, num2)).toBe(true);
  });

  it('should compare strings correctly', () => {
    const str1 = createString('hello')!;
    const str2 = createString('hello')!;
    const str3 = createString('world')!;
    
    expect(compare(str1, str2)).toBe(true);
    expect(compare(str1, str3)).toBe(false);
  });

  it('should compare booleans correctly', () => {
    const t1 = createTrue()!;
    const t2 = createTrue()!;
    const f1 = createFalse()!;
    
    expect(compare(t1, t2)).toBe(true);
    expect(compare(t1, f1)).toBe(false);
  });

  it('should compare null values correctly', () => {
    const n1 = createNull()!;
    const n2 = createNull()!;
    
    expect(compare(n1, n2)).toBe(true);
  });

  it('should compare arrays correctly', () => {
    const arr1 = createArray()!;
    arr1.child = createNumber(1)!;
    arr1.child!.next = createNumber(2)!;
    arr1.child!.next!.prev = arr1.child;
    arr1.child!.next!.next = createNumber(3)!;
    arr1.child!.next!.next!.prev = arr1.child!.next;
    
    const arr2 = createArray()!;
    arr2.child = createNumber(1)!;
    arr2.child!.next = createNumber(2)!;
    arr2.child!.next!.prev = arr2.child;
    arr2.child!.next!.next = createNumber(3)!;
    arr2.child!.next!.next!.prev = arr2.child!.next;
    
    expect(compare(arr1, arr2)).toBe(true);
  });

  it('should return false for arrays with different lengths', () => {
    const arr1 = createArray()!;
    arr1.child = createNumber(1)!;
    arr1.child!.next = createNumber(2)!;
    arr1.child!.next!.prev = arr1.child;
    
    const arr2 = createArray()!;
    arr2.child = createNumber(1)!;
    
    expect(compare(arr1, arr2)).toBe(false);
  });

  it('should return false for arrays with different elements', () => {
    const arr1 = createArray()!;
    arr1.child = createNumber(1)!;
    arr1.child!.next = createNumber(2)!;
    arr1.child!.next!.prev = arr1.child;
    
    const arr2 = createArray()!;
    arr2.child = createNumber(1)!;
    arr2.child!.next = createNumber(3)!;
    arr2.child!.next!.prev = arr2.child;
    
    expect(compare(arr1, arr2)).toBe(false);
  });

  it('should compare objects correctly (case sensitive)', () => {
    const obj1 = createObject()!;
    addToObject(obj1, 'name', createString('John')!);
    addToObject(obj1, 'age', createNumber(30)!);
    
    const obj2 = createObject()!;
    addToObject(obj2, 'age', createNumber(30)!);
    addToObject(obj2, 'name', createString('John')!);
    
    expect(compare(obj1, obj2, true)).toBe(true);
  });

  it('should compare objects correctly (case insensitive)', () => {
    const obj1 = createObject()!;
    addToObject(obj1, 'Name', createString('John')!);
    
    const obj2 = createObject()!;
    addToObject(obj2, 'name', createString('John')!);
    
    expect(compare(obj1, obj2, false)).toBe(true);
    expect(compare(obj1, obj2, true)).toBe(false);
  });

  it('should return false for objects with different keys', () => {
    const obj1 = createObject()!;
    addToObject(obj1, 'name', createString('John')!);
    
    const obj2 = createObject()!;
    addToObject(obj2, 'age', createNumber(30)!);
    
    expect(compare(obj1, obj2)).toBe(false);
  });

  it('should return false for objects with different values', () => {
    const obj1 = createObject()!;
    addToObject(obj1, 'name', createString('John')!);
    
    const obj2 = createObject()!;
    addToObject(obj2, 'name', createString('Jane')!);
    
    expect(compare(obj1, obj2)).toBe(false);
  });

  it('should compare nested structures correctly', () => {
    const obj1 = createObject()!;
    const nested1 = createObject()!;
    addToObject(nested1, 'city', createString('NYC')!);
    addToObject(obj1, 'address', nested1);
    
    const obj2 = createObject()!;
    const nested2 = createObject()!;
    addToObject(nested2, 'city', createString('NYC')!);
    addToObject(obj2, 'address', nested2);
    
    expect(compare(obj1, obj2)).toBe(true);
  });
});

describe('Utilities - sortObject', () => {
  it('should sort object properties alphabetically (case sensitive)', () => {
    const obj = createObject()!;
    addToObject(obj, 'zebra', createNumber(1)!);
    addToObject(obj, 'apple', createNumber(2)!);
    addToObject(obj, 'banana', createNumber(3)!);
    
    sortObject(obj, true);
    
    expect(obj.child?.string).toBe('apple');
    expect(obj.child?.next?.string).toBe('banana');
    expect(obj.child?.next?.next?.string).toBe('zebra');
  });

  it('should sort object properties alphabetically (case insensitive)', () => {
    const obj = createObject()!;
    addToObject(obj, 'Zebra', createNumber(1)!);
    addToObject(obj, 'apple', createNumber(2)!);
    addToObject(obj, 'Banana', createNumber(3)!);
    
    sortObject(obj, false);
    
    const keys: string[] = [];
    let child = obj.child;
    while (child) {
      if (child.string) keys.push(child.string);
      child = child.next;
    }
    
    expect(keys).toEqual(['apple', 'Banana', 'Zebra']);
  });

  it('should handle empty objects', () => {
    const obj = createObject()!;
    sortObject(obj);
    expect(obj.child).toBeNull();
  });

  it('should handle single property objects', () => {
    const obj = createObject()!;
    addToObject(obj, 'only', createNumber(1)!);
    
    sortObject(obj);
    
    expect(obj.child?.string).toBe('only');
    expect(obj.child?.next).toBeNull();
  });

  it('should handle null input', () => {
    expect(() => sortObject(null)).not.toThrow();
  });

  it('should not sort non-object nodes', () => {
    const arr = createArray()!;
    sortObject(arr);
    // Should not throw or modify
    expect(arr.child).toBeNull();
  });

  it('should maintain property values after sorting', () => {
    const obj = createObject()!;
    addToObject(obj, 'c', createNumber(3)!);
    addToObject(obj, 'a', createNumber(1)!);
    addToObject(obj, 'b', createNumber(2)!);
    
    sortObject(obj);
    
    expect(obj.child?.string).toBe('a');
    expect(obj.child?.valueNumber).toBe(1);
    expect(obj.child?.next?.string).toBe('b');
    expect(obj.child?.next?.valueNumber).toBe(2);
    expect(obj.child?.next?.next?.string).toBe('c');
    expect(obj.child?.next?.next?.valueNumber).toBe(3);
  });
});

describe('Utilities - minify', () => {
  it('should remove whitespace from JSON', () => {
    const json = '{\n  "name": "John",\n  "age": 30\n}';
    const result = minify(json);
    expect(result).toBe('{"name":"John","age":30}');
  });

  it('should preserve whitespace inside strings', () => {
    const json = '{"message": "Hello World"}';
    const result = minify(json);
    expect(result).toBe('{"message":"Hello World"}');
  });

  it('should handle escaped quotes in strings', () => {
    const json = '{"quote": "He said \\"Hello\\""}';
    const result = minify(json);
    expect(result).toBe('{"quote":"He said \\"Hello\\""}');
  });

  it('should remove tabs and newlines', () => {
    const json = '[\n\t1,\n\t2,\n\t3\n]';
    const result = minify(json);
    expect(result).toBe('[1,2,3]');
  });

  it('should handle empty strings', () => {
    const json = '{"empty": ""}';
    const result = minify(json);
    expect(result).toBe('{"empty":""}');
  });

  it('should handle arrays', () => {
    const json = '[ 1 , 2 , 3 ]';
    const result = minify(json);
    expect(result).toBe('[1,2,3]');
  });

  it('should handle nested structures', () => {
    const json = '{\n  "user": {\n    "name": "John"\n  }\n}';
    const result = minify(json);
    expect(result).toBe('{"user":{"name":"John"}}');
  });

  it('should handle single-line comments', () => {
    const json = '{\n  // This is a comment\n  "name": "John"\n}';
    const result = minify(json);
    expect(result).toBe('{"name":"John"}');
  });

  it('should handle multi-line comments', () => {
    const json = '{\n  /* This is a\n     multi-line comment */\n  "name": "John"\n}';
    const result = minify(json);
    expect(result).toBe('{"name":"John"}');
  });

  it('should return empty string for empty input', () => {
    expect(minify('')).toBe('');
  });

  it('should handle strings with escape sequences', () => {
    const json = '{"text": "Line 1\\nLine 2\\tTabbed"}';
    const result = minify(json);
    expect(result).toBe('{"text":"Line 1\\nLine 2\\tTabbed"}');
  });
});

describe('Utilities - findPointerFromObjectTo', () => {
  it('should return empty string for root object', () => {
    const obj = createObject()!;
    const result = findPointerFromObjectTo(obj, obj);
    expect(result).toBe('');
  });

  it('should find pointer to direct child in object', () => {
    const obj = createObject()!;
    const child = createString('value')!;
    addToObject(obj, 'key', child);
    
    const result = findPointerFromObjectTo(obj, child);
    expect(result).toBe('/key');
  });

  it('should find pointer to array element', () => {
    const arr = createArray()!;
    const elem1 = createNumber(1)!;
    const elem2 = createNumber(2)!;
    const elem3 = createNumber(3)!;
    
    arr.child = elem1;
    elem1.next = elem2;
    elem2.prev = elem1;
    elem2.next = elem3;
    elem3.prev = elem2;
    
    const result = findPointerFromObjectTo(arr, elem2);
    expect(result).toBe('/1');
  });

  it('should find pointer to nested object property', () => {
    const root = createObject()!;
    const nested = createObject()!;
    const value = createString('deep')!;
    
    addToObject(nested, 'inner', value);
    addToObject(root, 'outer', nested);
    
    const result = findPointerFromObjectTo(root, value);
    expect(result).toBe('/outer/inner');
  });

  it('should escape special characters in keys', () => {
    const obj = createObject()!;
    const child = createString('value')!;
    addToObject(obj, 'key/with~slash', child);
    
    const result = findPointerFromObjectTo(obj, child);
    expect(result).toBe('/key~1with~0slash');
  });

  it('should return null if target not found', () => {
    const obj1 = createObject()!;
    const obj2 = createObject()!;
    
    const result = findPointerFromObjectTo(obj1, obj2);
    expect(result).toBeNull();
  });

  it('should return null for null inputs', () => {
    const obj = createObject()!;
    expect(findPointerFromObjectTo(null, obj)).toBeNull();
    expect(findPointerFromObjectTo(obj, null)).toBeNull();
    expect(findPointerFromObjectTo(null, null)).toBeNull();
  });

  it('should handle complex nested structures', () => {
    const root = createObject()!;
    const arr = createArray()!;
    const obj = createObject()!;
    const target = createNumber(42)!;
    
    addToObject(obj, 'value', target);
    arr.child = obj;
    addToObject(root, 'items', arr);
    
    const result = findPointerFromObjectTo(root, target);
    expect(result).toBe('/items/0/value');
  });

  it('should return null for leaf nodes without children', () => {
    const str = createString('leaf')!;
    const target = createNumber(42)!;
    
    const result = findPointerFromObjectTo(str, target);
    expect(result).toBeNull();
  });
});
