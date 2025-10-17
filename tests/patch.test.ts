import { describe, it, expect } from 'vitest';
import { JSONPatch, PatchErrorCode, PatchOperation } from '../src/utils/patch';
import { Parser } from '../src/core/parser';
import { Printer } from '../src/core/printer';
import { createObject, createArray, createString, createNumber, createNull, createBool } from '../src/core/helpers';
import { ObjectOperations } from '../src/core/object';
import { ArrayOperations } from '../src/core/array';

describe('JSONPatch', () => {
  describe('add operation', () => {
    it('should add a property to an object', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/baz', value: 'qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'bar', baz: 'qux' });
    });

    it('should add an element to an array', () => {
      const doc = Parser.parse('{"foo":[1,2,3]}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/foo/1', value: 4 }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: [1, 4, 2, 3] });
    });

    it('should append to an array using "-"', () => {
      const doc = Parser.parse('{"foo":[1,2]}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/foo/-', value: 3 }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: [1, 2, 3] });
    });

    it('should fail when adding to non-existent parent', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/baz/qux', value: 'test' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidPath);
    });
  });

  describe('remove operation', () => {
    it('should remove a property from an object', () => {
      const doc = Parser.parse('{"foo":"bar","baz":"qux"}').value!;
      const patches: PatchOperation[] = [
        { op: 'remove', path: '/baz' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'bar' });
    });

    it('should remove an element from an array', () => {
      const doc = Parser.parse('{"foo":[1,2,3]}').value!;
      const patches: PatchOperation[] = [
        { op: 'remove', path: '/foo/1' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: [1, 3] });
    });

    it('should fail when removing non-existent path', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'remove', path: '/baz' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidPath);
    });

    it('should fail when removing root', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'remove', path: '' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidPath);
    });
  });

  describe('replace operation', () => {
    it('should replace a property value', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'replace', path: '/foo', value: 'baz' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'baz' });
    });

    it('should replace an array element', () => {
      const doc = Parser.parse('{"foo":[1,2,3]}').value!;
      const patches: PatchOperation[] = [
        { op: 'replace', path: '/foo/1', value: 99 }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: [1, 99, 3] });
    });

    it('should fail when replacing non-existent path', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'replace', path: '/baz', value: 'qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidPath);
    });
  });

  describe('test operation', () => {
    it('should succeed when value matches', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'test', path: '/foo', value: 'bar' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);
    });

    it('should fail when value does not match', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'test', path: '/foo', value: 'baz' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.TestFailed);
    });

    it('should test complex values', () => {
      const doc = Parser.parse('{"foo":{"bar":[1,2,3]}}').value!;
      const patches: PatchOperation[] = [
        { op: 'test', path: '/foo/bar', value: [1, 2, 3] }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);
    });

    it('should fail when path does not exist', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'test', path: '/baz', value: 'qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.TestFailed);
    });
  });

  describe('move operation', () => {
    it('should move a property within an object', () => {
      const doc = Parser.parse('{"foo":"bar","baz":"qux"}').value!;
      const patches: PatchOperation[] = [
        { op: 'move', from: '/foo', path: '/bar' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ baz: 'qux', bar: 'bar' });
    });

    it('should move an array element', () => {
      const doc = Parser.parse('{"foo":[1,2,3]}').value!;
      const patches: PatchOperation[] = [
        { op: 'move', from: '/foo/0', path: '/foo/2' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      // After removing index 0 (value 1), array becomes [2,3]
      // Then inserting at index 2 appends to end: [2,3,1]
      expect(parsed).toEqual({ foo: [2, 3, 1] });
    });

    it('should fail when moving to a child of itself', () => {
      const doc = Parser.parse('{"foo":{"bar":"baz"}}').value!;
      const patches: PatchOperation[] = [
        { op: 'move', from: '/foo', path: '/foo/bar' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidPath);
    });

    it('should fail when source does not exist', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'move', from: '/baz', path: '/qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidFrom);
    });
  });

  describe('copy operation', () => {
    it('should copy a property within an object', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'copy', from: '/foo', path: '/baz' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'bar', baz: 'bar' });
    });

    it('should copy an array element', () => {
      const doc = Parser.parse('{"foo":[1,2,3]}').value!;
      const patches: PatchOperation[] = [
        { op: 'copy', from: '/foo/0', path: '/foo/-' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: [1, 2, 3, 1] });
    });

    it('should deep copy complex structures', () => {
      const doc = Parser.parse('{"foo":{"bar":"baz"}}').value!;
      const patches: PatchOperation[] = [
        { op: 'copy', from: '/foo', path: '/qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: { bar: 'baz' }, qux: { bar: 'baz' } });
    });

    it('should fail when source does not exist', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'copy', from: '/baz', path: '/qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidFrom);
    });
  });

  describe('generate', () => {
    it('should generate patches for added properties', () => {
      const from = Parser.parse('{"foo":"bar"}').value!;
      const to = Parser.parse('{"foo":"bar","baz":"qux"}').value!;

      const patches = JSONPatch.generate(from, to);

      expect(patches).toHaveLength(1);
      expect(patches[0]).toEqual({ op: 'add', path: '/baz', value: 'qux' });
    });

    it('should generate patches for removed properties', () => {
      const from = Parser.parse('{"foo":"bar","baz":"qux"}').value!;
      const to = Parser.parse('{"foo":"bar"}').value!;

      const patches = JSONPatch.generate(from, to);

      expect(patches).toHaveLength(1);
      expect(patches[0]).toEqual({ op: 'remove', path: '/baz' });
    });

    it('should generate patches for replaced values', () => {
      const from = Parser.parse('{"foo":"bar"}').value!;
      const to = Parser.parse('{"foo":"baz"}').value!;

      const patches = JSONPatch.generate(from, to);

      expect(patches).toHaveLength(1);
      expect(patches[0]).toEqual({ op: 'replace', path: '/foo', value: 'baz' });
    });

    it('should generate patches for array changes', () => {
      const from = Parser.parse('{"foo":[1,2,3]}').value!;
      const to = Parser.parse('{"foo":[1,2,3,4]}').value!;

      const patches = JSONPatch.generate(from, to);

      expect(patches).toHaveLength(1);
      expect(patches[0]).toEqual({ op: 'add', path: '/foo/3', value: 4 });
    });

    it('should generate patches for array element removal', () => {
      const from = Parser.parse('{"foo":[1,2,3]}').value!;
      const to = Parser.parse('{"foo":[1,2]}').value!;

      const patches = JSONPatch.generate(from, to);

      expect(patches).toHaveLength(1);
      expect(patches[0]).toEqual({ op: 'remove', path: '/foo/2' });
    });

    it('should generate patches for nested changes', () => {
      const from = Parser.parse('{"foo":{"bar":"baz"}}').value!;
      const to = Parser.parse('{"foo":{"bar":"qux"}}').value!;

      const patches = JSONPatch.generate(from, to);

      expect(patches).toHaveLength(1);
      expect(patches[0]).toEqual({ op: 'replace', path: '/foo/bar', value: 'qux' });
    });

    it('should handle complex diffs', () => {
      const from = Parser.parse('{"a":1,"b":2,"c":3}').value!;
      const to = Parser.parse('{"a":1,"b":99,"d":4}').value!;

      const patches = JSONPatch.generate(from, to);

      // Should have: remove /c, replace /b, add /d
      expect(patches.length).toBeGreaterThanOrEqual(2);
      
      const ops = patches.map(p => p.op);
      expect(ops).toContain('remove');
      expect(ops).toContain('replace');
      expect(ops).toContain('add');
    });
  });

  describe('RFC 6902 examples', () => {
    it('should handle example from RFC 6902 section 4.1', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/baz', value: 'qux' }
      ];

      JSONPatch.apply(doc, patches);
      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'bar', baz: 'qux' });
    });

    it('should handle example from RFC 6902 section 4.2', () => {
      const doc = Parser.parse('{"baz":"qux","foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'remove', path: '/baz' }
      ];

      JSONPatch.apply(doc, patches);
      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'bar' });
    });

    it('should handle example from RFC 6902 section 4.3', () => {
      const doc = Parser.parse('{"foo":"bar","baz":"qux"}').value!;
      const patches: PatchOperation[] = [
        { op: 'replace', path: '/baz', value: 'boo' }
      ];

      JSONPatch.apply(doc, patches);
      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'bar', baz: 'boo' });
    });
  });

  describe('edge cases', () => {
    it('should handle escaped characters in paths', () => {
      const doc = Parser.parse('{"foo/bar":"baz"}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/foo~1bar~0test', value: 'qux' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed['foo/bar~test']).toBe('qux');
    });

    it('should handle multiple operations in sequence', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/baz', value: 'qux' },
        { op: 'replace', path: '/foo', value: 'test' },
        { op: 'remove', path: '/baz' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.Success);

      const output = Printer.print(doc);
      const parsed = JSON.parse(output);
      expect(parsed).toEqual({ foo: 'test' });
    });

    it('should stop on first error', () => {
      const doc = Parser.parse('{"foo":"bar"}').value!;
      const patches: PatchOperation[] = [
        { op: 'add', path: '/baz', value: 'qux' },
        { op: 'remove', path: '/nonexistent' },
        { op: 'add', path: '/test', value: 'value' }
      ];

      const result = JSONPatch.apply(doc, patches);
      expect(result).toBe(PatchErrorCode.InvalidPath);

      // First patch should have been applied
      const bazItem = ObjectOperations.getItem(doc, 'baz');
      expect(bazItem).not.toBeNull();

      // Third patch should not have been applied
      const testItem = ObjectOperations.getItem(doc, 'test');
      expect(testItem).toBeNull();
    });
  });
});
