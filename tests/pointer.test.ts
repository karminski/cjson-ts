import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { cJSONType } from '../src/core/types';
import { JSONPointer } from '../src/utils/pointer';
import { Parser } from '../src/core/parser';

describe('JSONPointer', () => {
  describe('get - basic functionality', () => {
    it('should return null for null root', () => {
      expect(JSONPointer.get(null, '/foo')).toBeNull();
    });

    it('should return null for null pointer', () => {
      const root = new cJSON(cJSONType.Object);
      expect(JSONPointer.get(root, null as any)).toBeNull();
    });

    it('should return root for empty string pointer', () => {
      const root = new cJSON(cJSONType.Object);
      expect(JSONPointer.get(root, '')).toBe(root);
    });

    it('should return null for pointer not starting with /', () => {
      const root = new cJSON(cJSONType.Object);
      expect(JSONPointer.get(root, 'foo')).toBeNull();
    });
  });

  describe('get - object navigation', () => {
    it('should get property from simple object', () => {
      const parser = new Parser('{"foo": "bar"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo');
      expect(node).not.toBeNull();
      expect(node?.isString()).toBe(true);
      expect(node?.valueString).toBe('bar');
    });

    it('should get nested property from object', () => {
      const parser = new Parser('{"foo": {"bar": "baz"}}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo/bar');
      expect(node).not.toBeNull();
      expect(node?.isString()).toBe(true);
      expect(node?.valueString).toBe('baz');
    });

    it('should return null for non-existent property', () => {
      const parser = new Parser('{"foo": "bar"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/baz');
      expect(node).toBeNull();
    });

    it('should handle case-sensitive lookup by default', () => {
      const parser = new Parser('{"Foo": "bar"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo');
      expect(node).toBeNull();

      const nodeCorrect = JSONPointer.get(result.value, '/Foo');
      expect(nodeCorrect).not.toBeNull();
      expect(nodeCorrect?.valueString).toBe('bar');
    });

    it('should handle case-insensitive lookup when specified', () => {
      const parser = new Parser('{"Foo": "bar"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo', false);
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('bar');
    });
  });

  describe('get - array navigation', () => {
    it('should get element from array by index', () => {
      const parser = new Parser('["a", "b", "c"]');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/0');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('a');

      const node2 = JSONPointer.get(result.value, '/2');
      expect(node2).not.toBeNull();
      expect(node2?.valueString).toBe('c');
    });

    it('should return null for out-of-bounds array index', () => {
      const parser = new Parser('["a", "b", "c"]');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/5');
      expect(node).toBeNull();
    });

    it('should return null for negative array index', () => {
      const parser = new Parser('["a", "b", "c"]');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/-1');
      expect(node).toBeNull();
    });

    it('should reject array index with leading zero', () => {
      const parser = new Parser('["a", "b", "c"]');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/01');
      expect(node).toBeNull();
    });

    it('should accept zero as valid array index', () => {
      const parser = new Parser('["a", "b", "c"]');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/0');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('a');
    });

    it('should reject non-numeric array index', () => {
      const parser = new Parser('["a", "b", "c"]');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/abc');
      expect(node).toBeNull();
    });
  });

  describe('get - escape sequences', () => {
    it('should handle ~0 escape (tilde)', () => {
      const parser = new Parser('{"a~b": "value"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/a~0b');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('value');
    });

    it('should handle ~1 escape (slash)', () => {
      const parser = new Parser('{"a/b": "value"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/a~1b');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('value');
    });

    it('should handle both ~0 and ~1 escapes', () => {
      const parser = new Parser('{"a~/b": "value"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/a~0~1b');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('value');
    });

    it('should handle empty string key', () => {
      const parser = new Parser('{"": "value"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('value');
    });
  });

  describe('get - complex structures', () => {
    it('should navigate through mixed array and object', () => {
      const parser = new Parser('{"foo": ["bar", {"baz": "qux"}]}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo/1/baz');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('qux');
    });

    it('should handle deeply nested structures', () => {
      const parser = new Parser('{"a": {"b": {"c": {"d": "value"}}}}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/a/b/c/d');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('value');
    });

    it('should return null when trying to navigate through primitive', () => {
      const parser = new Parser('{"foo": "bar"}');
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo/baz');
      expect(node).toBeNull();
    });
  });

  describe('get - RFC 6901 examples', () => {
    // Test cases from RFC 6901
    const jsonDoc = `{
      "foo": ["bar", "baz"],
      "": 0,
      "a/b": 1,
      "c%d": 2,
      "e^f": 3,
      "g|h": 4,
      "i\\\\j": 5,
      "k\\"l": 6,
      " ": 7,
      "m~n": 8
    }`;

    it('should handle RFC 6901 example: whole document', () => {
      const parser = new Parser(jsonDoc);
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '');
      expect(node).toBe(result.value);
    });

    it('should handle RFC 6901 example: /foo', () => {
      const parser = new Parser(jsonDoc);
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo');
      expect(node).not.toBeNull();
      expect(node?.isArray()).toBe(true);
    });

    it('should handle RFC 6901 example: /foo/0', () => {
      const parser = new Parser(jsonDoc);
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/foo/0');
      expect(node).not.toBeNull();
      expect(node?.valueString).toBe('bar');
    });

    it('should handle RFC 6901 example: / (empty string key)', () => {
      const parser = new Parser(jsonDoc);
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/');
      expect(node).not.toBeNull();
      expect(node?.valueNumber).toBe(0);
    });

    it('should handle RFC 6901 example: /a~1b (slash in key)', () => {
      const parser = new Parser(jsonDoc);
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/a~1b');
      expect(node).not.toBeNull();
      expect(node?.valueNumber).toBe(1);
    });

    it('should handle RFC 6901 example: /m~0n (tilde in key)', () => {
      const parser = new Parser(jsonDoc);
      const result = parser.parse();
      expect(result.value).not.toBeNull();

      const node = JSONPointer.get(result.value, '/m~0n');
      expect(node).not.toBeNull();
      expect(node?.valueNumber).toBe(8);
    });
  });
});
