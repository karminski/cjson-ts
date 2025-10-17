import { describe, it, expect } from 'vitest';
import { JSONMergePatch } from '../src/utils/merge';
import { Parser } from '../src/core/parser';
import { Printer } from '../src/core/printer';
import { cJSON } from '../src/core/cJSON';
import { createNull, createObject } from '../src/core/helpers';

describe('JSONMergePatch', () => {
  describe('apply', () => {
    it('should replace target with non-object patch', () => {
      const target = Parser.parse('{"a": "b"}').value;
      const patch = Parser.parse('"new value"').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      expect(result!.isString()).toBe(true);
      expect(result!.valueString).toBe('new value');
    });

    it('should delete properties with null values', () => {
      const target = Parser.parse('{"a": "b", "c": "d"}').value;
      const patch = Parser.parse('{"a": null}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ c: 'd' });
    });

    it('should add new properties', () => {
      const target = Parser.parse('{"a": "b"}').value;
      const patch = Parser.parse('{"c": "d"}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'b', c: 'd' });
    });

    it('should replace non-object properties', () => {
      const target = Parser.parse('{"a": "b"}').value;
      const patch = Parser.parse('{"a": "c"}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'c' });
    });

    it('should recursively merge nested objects', () => {
      const target = Parser.parse('{"a": {"b": "c"}}').value;
      const patch = Parser.parse('{"a": {"b": "d", "e": "f"}}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: { b: 'd', e: 'f' } });
    });

    it('should replace arrays entirely (not merge)', () => {
      const target = Parser.parse('{"a": [1, 2, 3]}').value;
      const patch = Parser.parse('{"a": [4, 5]}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: [4, 5] });
    });

    it('should handle complex nested merge', () => {
      const target = Parser.parse('{"title": "Goodbye!", "author": {"givenName": "John", "familyName": "Doe"}, "tags": ["example", "sample"], "content": "This will be unchanged"}').value;
      const patch = Parser.parse('{"title": "Hello!", "phoneNumber": "+01-123-456-7890", "author": {"familyName": null}, "tags": ["example"]}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({
        title: 'Hello!',
        author: { givenName: 'John' },
        tags: ['example'],
        content: 'This will be unchanged',
        phoneNumber: '+01-123-456-7890'
      });
    });

    it('should handle null target', () => {
      const patch = Parser.parse('{"a": "b"}').value;
      
      const result = JSONMergePatch.apply(null, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'b' });
    });

    it('should handle null patch', () => {
      const target = Parser.parse('{"a": "b"}').value;
      
      const result = JSONMergePatch.apply(target, null);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'b' });
    });

    it('should replace non-object target with object patch', () => {
      const target = Parser.parse('"string"').value;
      const patch = Parser.parse('{"a": "b"}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      expect(result).not.toBeNull();
      const output = Printer.print(result!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'b' });
    });
  });

  describe('generate', () => {
    it('should generate patch for added properties', () => {
      const from = Parser.parse('{"a": "b"}').value;
      const to = Parser.parse('{"a": "b", "c": "d"}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ c: 'd' });
    });

    it('should generate patch for removed properties', () => {
      const from = Parser.parse('{"a": "b", "c": "d"}').value;
      const to = Parser.parse('{"a": "b"}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ c: null });
    });

    it('should generate patch for modified properties', () => {
      const from = Parser.parse('{"a": "b"}').value;
      const to = Parser.parse('{"a": "c"}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'c' });
    });

    it('should generate minimal patch for nested objects', () => {
      const from = Parser.parse('{"a": {"b": "c", "d": "e"}}').value;
      const to = Parser.parse('{"a": {"b": "f", "d": "e"}}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: { b: 'f' } });
    });

    it('should generate patch for array replacement', () => {
      const from = Parser.parse('{"a": [1, 2, 3]}').value;
      const to = Parser.parse('{"a": [4, 5]}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: [4, 5] });
    });

    it('should generate patch for type changes', () => {
      const from = Parser.parse('{"a": "string"}').value;
      const to = Parser.parse('{"a": 123}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 123 });
    });

    it('should return null for identical documents', () => {
      const from = Parser.parse('{"a": "b"}').value;
      const to = Parser.parse('{"a": "b"}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      
      // Should return an empty object (no changes)
      expect(patch).not.toBeNull();
      expect(patch!.isObject()).toBe(true);
      expect(patch!.child).toBeNull();
    });

    it('should handle null from', () => {
      const to = Parser.parse('{"a": "b"}').value;
      
      const patch = JSONMergePatch.generate(null, to);
      
      expect(patch).not.toBeNull();
      const output = Printer.print(patch!);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ a: 'b' });
    });

    it('should handle null to', () => {
      const from = Parser.parse('{"a": "b"}').value;
      
      const patch = JSONMergePatch.generate(from, null);
      
      expect(patch).not.toBeNull();
      expect(patch!.isNull()).toBe(true);
    });

    it('should handle both null', () => {
      const patch = JSONMergePatch.generate(null, null);
      
      expect(patch).toBeNull();
    });
  });

  describe('apply and generate roundtrip', () => {
    it('should produce target when applying generated patch', () => {
      const from = Parser.parse('{"a": "b", "c": {"d": "e", "f": "g"}}').value;
      const to = Parser.parse('{"a": "x", "c": {"d": "y"}, "h": "i"}').value;
      
      const patch = JSONMergePatch.generate(from, to);
      expect(patch).not.toBeNull();
      
      const fromCopy = Parser.parse('{"a": "b", "c": {"d": "e", "f": "g"}}').value;
      const result = JSONMergePatch.apply(fromCopy, patch);
      
      expect(result).not.toBeNull();
      const resultOutput = Printer.print(result!);
      const toOutput = Printer.print(to!);
      expect(JSON.parse(resultOutput)).toEqual(JSON.parse(toOutput));
    });
  });

  describe('RFC 7386 examples', () => {
    it('should handle example 1 from RFC 7386', () => {
      const target = Parser.parse('{"a":"b"}').value;
      const patch = Parser.parse('{"a":"c"}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: 'c' });
    });

    it('should handle example 2 from RFC 7386', () => {
      const target = Parser.parse('{"a":"b"}').value;
      const patch = Parser.parse('{"b":"c"}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: 'b', b: 'c' });
    });

    it('should handle example 3 from RFC 7386', () => {
      const target = Parser.parse('{"a":"b"}').value;
      const patch = Parser.parse('{"a":null}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({});
    });

    it('should handle example 4 from RFC 7386', () => {
      const target = Parser.parse('{"a":"b","b":"c"}').value;
      const patch = Parser.parse('{"a":null}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ b: 'c' });
    });

    it('should handle example 5 from RFC 7386', () => {
      const target = Parser.parse('{"a":["b"]}').value;
      const patch = Parser.parse('{"a":"c"}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: 'c' });
    });

    it('should handle example 6 from RFC 7386', () => {
      const target = Parser.parse('{"a":"c"}').value;
      const patch = Parser.parse('{"a":["b"]}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: ['b'] });
    });

    it('should handle example 7 from RFC 7386', () => {
      const target = Parser.parse('{"a":{"b":"c"}}').value;
      const patch = Parser.parse('{"a":{"b":"d","c":null}}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: { b: 'd' } });
    });

    it('should handle example 8 from RFC 7386', () => {
      const target = Parser.parse('{"a":[{"b":"c"}]}').value;
      const patch = Parser.parse('{"a":[1]}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: [1] });
    });

    it('should handle example 9 from RFC 7386', () => {
      const target = Parser.parse('["a","b"]').value;
      const patch = Parser.parse('["c","d"]').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual(['c', 'd']);
    });

    it('should handle example 10 from RFC 7386', () => {
      const target = Parser.parse('{"a":"b"}').value;
      const patch = Parser.parse('["c"]').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual(['c']);
    });

    it('should handle example 11 from RFC 7386', () => {
      const target = Parser.parse('{"a":"foo"}').value;
      const patch = Parser.parse('null').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toBeNull();
    });

    it('should handle example 12 from RFC 7386', () => {
      const target = Parser.parse('{"a":"foo"}').value;
      const patch = Parser.parse('"bar"').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toBe('bar');
    });

    it('should handle example 13 from RFC 7386', () => {
      const target = Parser.parse('{"e":null}').value;
      const patch = Parser.parse('{"a":1}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ e: null, a: 1 });
    });

    it('should handle example 14 from RFC 7386', () => {
      const target = Parser.parse('[1,2]').value;
      const patch = Parser.parse('{"a":"b","c":null}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: 'b' });
    });

    it('should handle example 15 from RFC 7386', () => {
      const target = Parser.parse('{}').value;
      const patch = Parser.parse('{"a":{"bb":{"ccc":null}}}').value;
      
      const result = JSONMergePatch.apply(target, patch);
      
      const output = Printer.print(result!);
      expect(JSON.parse(output)).toEqual({ a: { bb: {} } });
    });
  });
});
