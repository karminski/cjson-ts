import { describe, it, expect } from 'vitest';
import {
  parse,
  print,
  format,
  create,
  toNative,
  VERSION,
  LIBRARY_NAME,
  METADATA,
  NESTING_LIMIT,
  CIRCULAR_LIMIT,
  DEFAULT_PARSE_OPTIONS,
  DEFAULT_PRINT_OPTIONS,
  cJSON,
  Parser,
  Printer,
  createObject,
  createArray,
  createString,
  createNumber,
  createBool,
  createNull,
  addStringToObject,
  addNumberToObject
} from '../src/index';

describe('Main Entry Point', () => {
  describe('Version and Metadata', () => {
    it('should export VERSION', () => {
      expect(VERSION).toBe('1.0.0');
    });

    it('should export LIBRARY_NAME', () => {
      expect(LIBRARY_NAME).toBe('cjson-ts');
    });

    it('should export METADATA', () => {
      expect(METADATA).toHaveProperty('name', 'cjson-ts');
      expect(METADATA).toHaveProperty('version', '1.0.0');
      expect(METADATA).toHaveProperty('description');
      expect(METADATA).toHaveProperty('license', 'MIT');
    });

    it('should export constants', () => {
      expect(NESTING_LIMIT).toBe(1000);
      expect(CIRCULAR_LIMIT).toBe(1000);
    });

    it('should export default options', () => {
      expect(DEFAULT_PARSE_OPTIONS).toHaveProperty('requireNullTerminated', false);
      expect(DEFAULT_PARSE_OPTIONS).toHaveProperty('maxDepth', 1000);
      expect(DEFAULT_PRINT_OPTIONS).toHaveProperty('format', false);
      expect(DEFAULT_PRINT_OPTIONS).toHaveProperty('prebuffer', 0);
    });
  });

  describe('Convenience API - parse', () => {
    it('should parse simple JSON', () => {
      const result = parse('{"name": "John", "age": 30}');
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
    });

    it('should return error for invalid JSON', () => {
      const result = parse('{invalid}');
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
    });

    it('should parse with options', () => {
      const result = parse('[1, 2, 3]', { maxDepth: 10 });
      expect(result.value).not.toBeNull();
    });
  });

  describe('Convenience API - print', () => {
    it('should print cJSON to string', () => {
      const obj = createObject();
      addStringToObject(obj, 'name', 'John');
      addNumberToObject(obj, 'age', 30);
      
      const json = print(obj);
      expect(json).toContain('name');
      expect(json).toContain('John');
      expect(json).toContain('age');
      expect(json).toContain('30');
    });

    it('should print with formatting', () => {
      const obj = createObject();
      addStringToObject(obj, 'name', 'John');
      
      const json = print(obj, { format: true });
      expect(json).toContain('\n');
    });
  });

  describe('Convenience API - format', () => {
    it('should format JSON string', () => {
      const input = '{"name":"John","age":30}';
      const output = format(input);
      expect(output).not.toBeNull();
      expect(output).toContain('name');
    });

    it('should format with pretty print', () => {
      const input = '{"name":"John"}';
      const output = format(input, { format: true });
      expect(output).not.toBeNull();
      expect(output).toContain('\n');
    });

    it('should return null for invalid JSON', () => {
      const output = format('{invalid}');
      expect(output).toBeNull();
    });
  });

  describe('Convenience API - create', () => {
    it('should create from null', () => {
      const node = create(null);
      expect(node).not.toBeNull();
      expect(node?.isNull()).toBe(true);
    });

    it('should create from boolean', () => {
      const nodeTrue = create(true);
      expect(nodeTrue?.isTrue()).toBe(true);
      
      const nodeFalse = create(false);
      expect(nodeFalse?.isFalse()).toBe(true);
    });

    it('should create from number', () => {
      const node = create(42);
      expect(node?.isNumber()).toBe(true);
      expect(node?.valueNumber).toBe(42);
    });

    it('should create from string', () => {
      const node = create('hello');
      expect(node?.isString()).toBe(true);
      expect(node?.valueString).toBe('hello');
    });

    it('should create from array', () => {
      const node = create([1, 2, 3]);
      expect(node?.isArray()).toBe(true);
      
      let count = 0;
      let child = node?.child;
      while (child) {
        count++;
        child = child.next;
        if (child === node?.child) break;
      }
      expect(count).toBe(3);
    });

    it('should create from object', () => {
      const node = create({ name: 'John', age: 30 });
      expect(node?.isObject()).toBe(true);
      
      let count = 0;
      let child = node?.child;
      while (child) {
        count++;
        child = child.next;
        if (child === node?.child) break;
      }
      expect(count).toBe(2);
    });

    it('should create nested structures', () => {
      const node = create({
        name: 'John',
        scores: [90, 85, 95],
        address: {
          city: 'New York',
          zip: '10001'
        }
      });
      
      expect(node?.isObject()).toBe(true);
    });
  });

  describe('Convenience API - toNative', () => {
    it('should convert null', () => {
      const node = createNull();
      expect(toNative(node)).toBeNull();
    });

    it('should convert boolean', () => {
      const nodeTrue = createBool(true);
      expect(toNative(nodeTrue)).toBe(true);
      
      const nodeFalse = createBool(false);
      expect(toNative(nodeFalse)).toBe(false);
    });

    it('should convert number', () => {
      const node = createNumber(42);
      expect(toNative(node!)).toBe(42);
    });

    it('should convert string', () => {
      const node = createString('hello');
      expect(toNative(node!)).toBe('hello');
    });

    it('should convert array', () => {
      const arr = createArray();
      const num1 = createNumber(1);
      const num2 = createNumber(2);
      const num3 = createNumber(3);
      
      arr.child = num1;
      num1!.prev = num1;
      num1!.next = num2;
      num2!.prev = num1;
      num2!.next = num3;
      num3!.prev = num2;
      arr.child.prev = num3;
      
      const result = toNative(arr);
      expect(result).toEqual([1, 2, 3]);
    });

    it('should convert object', () => {
      const obj = createObject();
      addStringToObject(obj, 'name', 'John');
      addNumberToObject(obj, 'age', 30);
      
      const result = toNative(obj);
      expect(result).toEqual({ name: 'John', age: 30 });
    });

    it('should round-trip through create and toNative', () => {
      const original = {
        name: 'John',
        age: 30,
        active: true,
        scores: [90, 85, 95],
        address: {
          city: 'New York',
          zip: '10001'
        }
      };
      
      const node = create(original);
      const result = toNative(node!);
      
      expect(result).toEqual(original);
    });
  });

  describe('Core Classes Export', () => {
    it('should export cJSON class', () => {
      expect(cJSON).toBeDefined();
      const node = new cJSON(1);
      expect(node).toBeInstanceOf(cJSON);
    });

    it('should export Parser class', () => {
      expect(Parser).toBeDefined();
      const result = Parser.parse('{}');
      expect(result).toHaveProperty('value');
    });

    it('should export Printer class', () => {
      expect(Printer).toBeDefined();
      const obj = createObject();
      const json = Printer.print(obj);
      expect(typeof json).toBe('string');
    });
  });

  describe('Integration', () => {
    it('should work end-to-end with parse and print', () => {
      const input = '{"name":"John","age":30,"active":true}';
      const result = parse(input);
      expect(result.value).not.toBeNull();
      
      const output = print(result.value!);
      expect(output).toContain('name');
      expect(output).toContain('John');
    });

    it('should work end-to-end with create and toNative', () => {
      const data = { name: 'John', age: 30 };
      const node = create(data);
      const result = toNative(node!);
      expect(result).toEqual(data);
    });

    it('should work with format convenience function', () => {
      const messy = '{"name"  :  "John"  ,  "age"  :  30}';
      const clean = format(messy);
      expect(clean).toBe('{"name":"John","age":30}');
    });
  });
});
