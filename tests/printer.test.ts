import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { Printer } from '../src/core/printer';
import { Parser } from '../src/core/parser';
import { cJSONType } from '../src/core/types';

describe('Printer', () => {
  describe('Basic Types', () => {
    it('should print null', () => {
      const node = new cJSON(cJSONType.Null);
      const result = Printer.print(node);
      expect(result).toBe('null');
    });

    it('should print true', () => {
      const node = new cJSON(cJSONType.True);
      const result = Printer.print(node);
      expect(result).toBe('true');
    });

    it('should print false', () => {
      const node = new cJSON(cJSONType.False);
      const result = Printer.print(node);
      expect(result).toBe('false');
    });

    it('should print integer', () => {
      const node = new cJSON(cJSONType.Number);
      node.valueNumber = 42;
      const result = Printer.print(node);
      expect(result).toBe('42');
    });

    it('should print float', () => {
      const node = new cJSON(cJSONType.Number);
      node.valueNumber = 3.14159;
      const result = Printer.print(node);
      expect(result).toBe('3.14159');
    });

    it('should print negative number', () => {
      const node = new cJSON(cJSONType.Number);
      node.valueNumber = -123.456;
      const result = Printer.print(node);
      expect(result).toBe('-123.456');
    });

    it('should print NaN as null', () => {
      const node = new cJSON(cJSONType.Number);
      node.valueNumber = NaN;
      const result = Printer.print(node);
      expect(result).toBe('null');
    });

    it('should print Infinity as null', () => {
      const node = new cJSON(cJSONType.Number);
      node.valueNumber = Infinity;
      const result = Printer.print(node);
      expect(result).toBe('null');
    });

    it('should print simple string', () => {
      const node = new cJSON(cJSONType.String);
      node.valueString = 'hello';
      const result = Printer.print(node);
      expect(result).toBe('"hello"');
    });

    it('should escape special characters in strings', () => {
      const node = new cJSON(cJSONType.String);
      node.valueString = 'line1\nline2\ttab"quote\\backslash';
      const result = Printer.print(node);
      expect(result).toBe('"line1\\nline2\\ttab\\"quote\\\\backslash"');
    });

    it('should escape control characters', () => {
      const node = new cJSON(cJSONType.String);
      node.valueString = 'test\x00\x01\x1f';
      const result = Printer.print(node);
      expect(result).toContain('\\u0000');
      expect(result).toContain('\\u0001');
      expect(result).toContain('\\u001f');
    });
  });

  describe('Arrays', () => {
    it('should print empty array', () => {
      const node = new cJSON(cJSONType.Array);
      const result = Printer.print(node);
      expect(result).toBe('[]');
    });

    it('should print array with one element', () => {
      const array = new cJSON(cJSONType.Array);
      const element = new cJSON(cJSONType.Number);
      element.valueNumber = 42;
      array.child = element;
      
      const result = Printer.print(array);
      expect(result).toBe('[42]');
    });

    it('should print array with multiple elements (unformatted)', () => {
      const array = new cJSON(cJSONType.Array);
      
      const elem1 = new cJSON(cJSONType.Number);
      elem1.valueNumber = 1;
      
      const elem2 = new cJSON(cJSONType.Number);
      elem2.valueNumber = 2;
      
      const elem3 = new cJSON(cJSONType.Number);
      elem3.valueNumber = 3;
      
      elem1.next = elem2;
      elem2.prev = elem1;
      elem2.next = elem3;
      elem3.prev = elem2;
      
      array.child = elem1;
      
      const result = Printer.print(array);
      expect(result).toBe('[1,2,3]');
    });

    it('should print array with multiple elements (formatted)', () => {
      const array = new cJSON(cJSONType.Array);
      
      const elem1 = new cJSON(cJSONType.Number);
      elem1.valueNumber = 1;
      
      const elem2 = new cJSON(cJSONType.Number);
      elem2.valueNumber = 2;
      
      elem1.next = elem2;
      elem2.prev = elem1;
      
      array.child = elem1;
      
      const result = Printer.print(array, { format: true });
      expect(result).toContain('[\n');
      expect(result).toContain('  1');
      expect(result).toContain('  2');
      expect(result).toContain('\n]');
    });
  });

  describe('Objects', () => {
    it('should print empty object', () => {
      const node = new cJSON(cJSONType.Object);
      const result = Printer.print(node);
      expect(result).toBe('{}');
    });

    it('should print object with one property', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.string = 'name';
      prop.valueString = 'John';
      obj.child = prop;
      
      const result = Printer.print(obj);
      expect(result).toBe('{"name":"John"}');
    });

    it('should print object with multiple properties (unformatted)', () => {
      const obj = new cJSON(cJSONType.Object);
      
      const prop1 = new cJSON(cJSONType.String);
      prop1.string = 'name';
      prop1.valueString = 'John';
      
      const prop2 = new cJSON(cJSONType.Number);
      prop2.string = 'age';
      prop2.valueNumber = 30;
      
      prop1.next = prop2;
      prop2.prev = prop1;
      
      obj.child = prop1;
      
      const result = Printer.print(obj);
      expect(result).toBe('{"name":"John","age":30}');
    });

    it('should print object with multiple properties (formatted)', () => {
      const obj = new cJSON(cJSONType.Object);
      
      const prop1 = new cJSON(cJSONType.String);
      prop1.string = 'name';
      prop1.valueString = 'John';
      
      const prop2 = new cJSON(cJSONType.Number);
      prop2.string = 'age';
      prop2.valueNumber = 30;
      
      prop1.next = prop2;
      prop2.prev = prop1;
      
      obj.child = prop1;
      
      const result = Printer.print(obj, { format: true });
      expect(result).toContain('{\n');
      expect(result).toContain('  "name": "John"');
      expect(result).toContain('  "age": 30');
      expect(result).toContain('\n}');
    });
  });

  describe('Nested Structures', () => {
    it('should print nested arrays', () => {
      const outer = new cJSON(cJSONType.Array);
      const inner = new cJSON(cJSONType.Array);
      const elem = new cJSON(cJSONType.Number);
      elem.valueNumber = 42;
      
      inner.child = elem;
      outer.child = inner;
      
      const result = Printer.print(outer);
      expect(result).toBe('[[42]]');
    });

    it('should print nested objects', () => {
      const outer = new cJSON(cJSONType.Object);
      const inner = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      
      prop.string = 'value';
      prop.valueString = 'test';
      inner.child = prop;
      
      inner.string = 'nested';
      outer.child = inner;
      
      const result = Printer.print(outer);
      expect(result).toBe('{"nested":{"value":"test"}}');
    });
  });

  describe('Integration with Parser', () => {
    it('should round-trip simple JSON', () => {
      const input = '{"name":"John","age":30,"active":true}';
      const parseResult = Parser.parse(input);
      expect(parseResult.value).not.toBeNull();
      
      const output = Printer.print(parseResult.value!);
      expect(output).toBe(input);
    });

    it('should round-trip array JSON', () => {
      const input = '[1,2,3,4,5]';
      const parseResult = Parser.parse(input);
      expect(parseResult.value).not.toBeNull();
      
      const output = Printer.print(parseResult.value!);
      expect(output).toBe(input);
    });

    it('should round-trip nested JSON', () => {
      const input = '{"users":[{"name":"Alice","age":25},{"name":"Bob","age":30}]}';
      const parseResult = Parser.parse(input);
      expect(parseResult.value).not.toBeNull();
      
      const output = Printer.print(parseResult.value!);
      expect(output).toBe(input);
    });
  });

  describe('Error Handling', () => {
    it('should detect circular references in arrays', () => {
      const array = new cJSON(cJSONType.Array);
      array.child = array; // Circular reference
      
      expect(() => Printer.print(array)).toThrow('Circular reference detected');
    });

    it('should detect circular references in objects', () => {
      const obj = new cJSON(cJSONType.Object);
      obj.child = obj; // Circular reference
      
      expect(() => Printer.print(obj)).toThrow('Circular reference detected');
    });
  });
});
