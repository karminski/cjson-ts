import { describe, it, expect } from 'vitest';
import { Parser } from '../src/core/parser';
import { cJSONType } from '../src/core/types';

describe('Parser', () => {
  describe('Basic types', () => {
    it('should parse null', () => {
      const result = Parser.parse('null');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.Null);
      expect(result.error).toBeUndefined();
    });

    it('should parse true', () => {
      const result = Parser.parse('true');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.True);
      expect(result.value?.valueBoolean).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should parse false', () => {
      const result = Parser.parse('false');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.False);
      expect(result.value?.valueBoolean).toBe(false);
      expect(result.error).toBeUndefined();
    });

    it('should parse integer', () => {
      const result = Parser.parse('42');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.Number);
      expect(result.value?.valueNumber).toBe(42);
      expect(result.error).toBeUndefined();
    });

    it('should parse negative number', () => {
      const result = Parser.parse('-123');
      expect(result.value).not.toBeNull();
      expect(result.value?.valueNumber).toBe(-123);
    });

    it('should parse float', () => {
      const result = Parser.parse('3.14');
      expect(result.value).not.toBeNull();
      expect(result.value?.valueNumber).toBe(3.14);
    });

    it('should parse scientific notation', () => {
      const result = Parser.parse('1.5e10');
      expect(result.value).not.toBeNull();
      expect(result.value?.valueNumber).toBe(1.5e10);
    });

    it('should parse simple string', () => {
      const result = Parser.parse('"hello"');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.String);
      expect(result.value?.valueString).toBe('hello');
    });

    it('should parse empty string', () => {
      const result = Parser.parse('""');
      expect(result.value).not.toBeNull();
      expect(result.value?.valueString).toBe('');
    });
  });

  describe('String escapes', () => {
    it('should parse escaped quotes', () => {
      const result = Parser.parse('"He said \\"hello\\""');
      expect(result.value?.valueString).toBe('He said "hello"');
    });

    it('should parse escaped backslash', () => {
      const result = Parser.parse('"path\\\\to\\\\file"');
      expect(result.value?.valueString).toBe('path\\to\\file');
    });

    it('should parse newline escape', () => {
      const result = Parser.parse('"line1\\nline2"');
      expect(result.value?.valueString).toBe('line1\nline2');
    });

    it('should parse tab escape', () => {
      const result = Parser.parse('"col1\\tcol2"');
      expect(result.value?.valueString).toBe('col1\tcol2');
    });

    it('should parse Unicode escape', () => {
      const result = Parser.parse('"\\u0041\\u0042\\u0043"');
      expect(result.value?.valueString).toBe('ABC');
    });
  });

  describe('Arrays', () => {
    it('should parse empty array', () => {
      const result = Parser.parse('[]');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.Array);
      expect(result.value?.child).toBeNull();
    });

    it('should parse array with one element', () => {
      const result = Parser.parse('[42]');
      expect(result.value?.type).toBe(cJSONType.Array);
      expect(result.value?.child).not.toBeNull();
      expect(result.value?.child?.valueNumber).toBe(42);
    });

    it('should parse array with multiple elements', () => {
      const result = Parser.parse('[1, 2, 3]');
      expect(result.value?.type).toBe(cJSONType.Array);
      
      const first = result.value?.child;
      expect(first?.valueNumber).toBe(1);
      
      const second = first?.next;
      expect(second?.valueNumber).toBe(2);
      
      const third = second?.next;
      expect(third?.valueNumber).toBe(3);
      expect(third?.next).toBeNull();
    });

    it('should parse nested arrays', () => {
      const result = Parser.parse('[[1, 2], [3, 4]]');
      expect(result.value?.type).toBe(cJSONType.Array);
      
      const firstArray = result.value?.child;
      expect(firstArray?.type).toBe(cJSONType.Array);
      expect(firstArray?.child?.valueNumber).toBe(1);
    });
  });

  describe('Objects', () => {
    it('should parse empty object', () => {
      const result = Parser.parse('{}');
      expect(result.value).not.toBeNull();
      expect(result.value?.type).toBe(cJSONType.Object);
      expect(result.value?.child).toBeNull();
    });

    it('should parse object with one property', () => {
      const result = Parser.parse('{"name": "John"}');
      expect(result.value?.type).toBe(cJSONType.Object);
      expect(result.value?.child).not.toBeNull();
      expect(result.value?.child?.string).toBe('name');
      expect(result.value?.child?.valueString).toBe('John');
    });

    it('should parse object with multiple properties', () => {
      const result = Parser.parse('{"name": "John", "age": 30, "active": true}');
      expect(result.value?.type).toBe(cJSONType.Object);
      
      const first = result.value?.child;
      expect(first?.string).toBe('name');
      expect(first?.valueString).toBe('John');
      
      const second = first?.next;
      expect(second?.string).toBe('age');
      expect(second?.valueNumber).toBe(30);
      
      const third = second?.next;
      expect(third?.string).toBe('active');
      expect(third?.valueBoolean).toBe(true);
    });

    it('should parse nested objects', () => {
      const result = Parser.parse('{"person": {"name": "John", "age": 30}}');
      expect(result.value?.type).toBe(cJSONType.Object);
      
      const person = result.value?.child;
      expect(person?.string).toBe('person');
      expect(person?.type).toBe(cJSONType.Object);
      
      const name = person?.child;
      expect(name?.string).toBe('name');
      expect(name?.valueString).toBe('John');
    });
  });

  describe('Error handling', () => {
    it('should handle invalid JSON', () => {
      const result = Parser.parse('invalid');
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Unexpected character');
    });

    it('should handle unclosed string', () => {
      const result = Parser.parse('"unclosed');
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
    });

    it('should handle unclosed array', () => {
      const result = Parser.parse('[1, 2, 3');
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
    });

    it('should handle unclosed object', () => {
      const result = Parser.parse('{"key": "value"');
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
    });

    it('should handle invalid escape sequence', () => {
      const result = Parser.parse('"invalid\\x"');
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
    });
  });

  describe('Whitespace handling', () => {
    it('should skip leading whitespace', () => {
      const result = Parser.parse('   42');
      expect(result.value?.valueNumber).toBe(42);
    });

    it('should skip trailing whitespace', () => {
      const result = Parser.parse('42   ');
      expect(result.value?.valueNumber).toBe(42);
    });

    it('should handle whitespace in arrays', () => {
      const result = Parser.parse('[ 1 , 2 , 3 ]');
      expect(result.value?.child?.valueNumber).toBe(1);
    });

    it('should handle whitespace in objects', () => {
      const result = Parser.parse('{ "key" : "value" }');
      expect(result.value?.child?.valueString).toBe('value');
    });
  });

  describe('UTF-8 BOM', () => {
    it('should skip UTF-8 BOM', () => {
      const bom = '\uFEFF';
      const result = Parser.parse(bom + '42');
      expect(result.value?.valueNumber).toBe(42);
    });
  });

  describe('Depth limit', () => {
    it('should enforce depth limit', () => {
      const deeplyNested = '['.repeat(1001) + ']'.repeat(1001);
      const result = Parser.parse(deeplyNested);
      expect(result.value).toBeNull();
      expect(result.error?.message).toContain('depth');
    });

    it('should allow custom depth limit', () => {
      const nested = '[[[[]]]]';
      const result = Parser.parse(nested, { maxDepth: 3 });
      expect(result.value).toBeNull();
      expect(result.error?.message).toContain('depth');
    });
  });
});
