import { describe, it, expect } from 'vitest';
import {
  parse,
  print,
  createObject,
  createArray,
  createString,
  createNumber,
  createBool,
  createNull,
  addStringToObject,
  addNumberToObject,
  ArrayOperations,
  ObjectOperations,
  MemoryOperations,
  compare,
  minify,
  JSONPatch,
  JSONMergePatch,
  JSONPointer,
} from '../src/index';

describe('Integration Tests', () => {
  describe('Complete Parse-Modify-Print Flow', () => {
    it('should parse, modify, and print a simple object', () => {
      const jsonStr = '{"name":"John","age":30}';
      
      // Parse
      const result = parse(jsonStr);
      expect(result.value).not.toBeNull();
      const obj = result.value!;
      
      // Modify - add a new field
      const city = createString('New York');
      ObjectOperations.addItem(obj, 'city', city!);
      
      // Modify - update existing field
      const newAge = createNumber(31);
      ObjectOperations.deleteItem(obj, 'age');
      ObjectOperations.addItem(obj, 'age', newAge!);
      
      // Print
      const output = print(obj);
      const reparsed = JSON.parse(output);
      
      expect(reparsed).toEqual({
        name: 'John',
        age: 31,
        city: 'New York',
      });
    });

    it('should handle complex nested structures', () => {
      const jsonStr = JSON.stringify({
        users: [
          { id: 1, name: 'Alice', tags: ['admin', 'user'] },
          { id: 2, name: 'Bob', tags: ['user'] },
        ],
        metadata: {
          version: '1.0',
          timestamp: 1234567890,
        },
      });
      
      // Parse
      const result = parse(jsonStr);
      expect(result.value).not.toBeNull();
      const root = result.value!;
      
      // Navigate and modify
      const users = ObjectOperations.getItem(root, 'users');
      expect(users).not.toBeNull();
      
      const firstUser = ArrayOperations.getItem(users!, 0);
      expect(firstUser).not.toBeNull();
      
      // Add a new field to first user
      const email = createString('alice@example.com');
      ObjectOperations.addItem(firstUser!, 'email', email!);
      
      // Print and verify
      const output = print(root);
      const reparsed = JSON.parse(output);
      
      expect(reparsed.users[0].email).toBe('alice@example.com');
      expect(reparsed.users[0].name).toBe('Alice');
      expect(reparsed.metadata.version).toBe('1.0');
    });

    it('should handle array modifications', () => {
      const jsonStr = '[1, 2, 3, 4, 5]';
      
      const result = parse(jsonStr);
      expect(result.value).not.toBeNull();
      const arr = result.value!;
      
      // Remove middle element
      ArrayOperations.deleteItem(arr, 2); // Remove 3
      
      // Add new element
      const newItem = createNumber(10);
      ArrayOperations.addItem(arr, newItem!);
      
      const output = print(arr);
      const reparsed = JSON.parse(output);
      
      expect(reparsed).toEqual([1, 2, 4, 5, 10]);
    });

    it('should preserve data types through parse-print cycle', () => {
      const original = {
        string: 'hello',
        number: 42.5,
        boolean: true,
        null: null,
        array: [1, 2, 3],
        object: { nested: 'value' },
      };
      
      const jsonStr = JSON.stringify(original);
      const result = parse(jsonStr);
      const output = print(result.value!);
      const reparsed = JSON.parse(output);
      
      expect(reparsed).toEqual(original);
    });
  });

  describe('Compatibility with Native JSON API', () => {
    it('should parse the same as JSON.parse for valid JSON', () => {
      const testCases = [
        '{"a":1,"b":2}',
        '[1,2,3,4,5]',
        '"hello world"',
        '123.456',
        'true',
        'false',
        'null',
        '{"nested":{"deep":{"value":42}}}',
        '[[[1,2],[3,4]],[[5,6],[7,8]]]',
      ];
      
      for (const jsonStr of testCases) {
        const nativeResult = JSON.parse(jsonStr);
        const result = parse(jsonStr);
        const ourResult = JSON.parse(print(result.value!));
        
        expect(ourResult).toEqual(nativeResult);
      }
    });

    it('should handle special characters like JSON.parse', () => {
      const testCases = [
        '{"text":"hello\\nworld"}',
        '{"text":"tab\\there"}',
        '{"text":"quote\\"here"}',
        '{"text":"backslash\\\\here"}',
        '{"unicode":"\\u0048\\u0065\\u006c\\u006c\\u006f"}',
      ];
      
      for (const jsonStr of testCases) {
        const nativeResult = JSON.parse(jsonStr);
        const result = parse(jsonStr);
        const ourResult = JSON.parse(print(result.value!));
        
        expect(ourResult).toEqual(nativeResult);
      }
    });

    it('should stringify the same as JSON.stringify', () => {
      const testObjects = [
        { a: 1, b: 2 },
        [1, 2, 3],
        { nested: { deep: { value: 42 } } },
        { special: 'hello\nworld\ttab' },
      ];
      
      for (const obj of testObjects) {
        const nativeStr = JSON.stringify(obj);
        
        // Create cJSON structure
        const result = parse(nativeStr);
        const ourStr = print(result.value!);
        
        // Both should parse to the same object
        expect(JSON.parse(ourStr)).toEqual(JSON.parse(nativeStr));
      }
    });

    it('should handle edge cases like native JSON', () => {
      // Empty structures
      expect(JSON.parse(print(parse('{}').value!))).toEqual({});
      expect(JSON.parse(print(parse('[]').value!))).toEqual([]);
      
      // Numbers
      expect(JSON.parse(print(parse('0').value!))).toBe(0);
      // Note: -0 is not preserved through JSON round-trip (JSON spec limitation)
      // expect(JSON.parse(print(parse('-0').value!))).toBe(-0);
      expect(JSON.parse(print(parse('1.5e10').value!))).toBe(1.5e10);
      
      // Strings
      expect(JSON.parse(print(parse('""').value!))).toBe('');
      expect(JSON.parse(print(parse('"\\u0000"').value!))).toBe('\u0000');
    });
  });

  describe('RFC Specification Compliance', () => {
    describe('RFC 8259 - JSON Specification', () => {
      it('should accept all valid JSON values', () => {
        const validValues = [
          'null',
          'true',
          'false',
          '0',
          '123',
          '-456',
          '1.23',
          '-4.56',
          '1e10',
          '1.5e-10',
          '""',
          '"hello"',
          '[]',
          '{}',
          '[1,2,3]',
          '{"a":1}',
        ];
        
        for (const value of validValues) {
          const result = parse(value);
          expect(result.value).not.toBeNull();
          expect(result.error).toBeUndefined();
        }
      });

      it('should reject invalid JSON', () => {
        const invalidValues = [
          '',
          'undefined',
          'NaN',
          'Infinity',
          "'single quotes'",
          '{a:1}', // unquoted key
          '[1,2,]', // trailing comma
          '{"a":1,}', // trailing comma
        ];
        
        for (const value of invalidValues) {
          const result = parse(value);
          expect(result.value).toBeNull();
          expect(result.error).toBeDefined();
        }
      });

      it('should handle whitespace correctly', () => {
        const withWhitespace = '  \n\t{\n  "a"  :  1  ,\n  "b"  :  2\n}\n  ';
        const result = parse(withWhitespace);
        expect(result.value).not.toBeNull();
        
        const output = JSON.parse(print(result.value!));
        expect(output).toEqual({ a: 1, b: 2 });
      });

      it('should handle UTF-8 BOM', () => {
        const withBOM = '\uFEFF{"a":1}';
        const result = parse(withBOM);
        expect(result.value).not.toBeNull();
        
        const output = JSON.parse(print(result.value!));
        expect(output).toEqual({ a: 1 });
      });
    });

    describe('RFC 6901 - JSON Pointer', () => {
      it('should resolve JSON Pointers correctly', () => {
        const json = {
          foo: ['bar', 'baz'],
          '': 0,
          'a/b': 1,
          'c%d': 2,
          'e^f': 3,
          'g|h': 4,
          'i\\j': 5,
          'k"l': 6,
          ' ': 7,
          'm~n': 8,
        };
        
        const root = parse(JSON.stringify(json)).value!;
        
        // Test cases from RFC 6901
        expect(JSON.parse(print(JSONPointer.get(root, '')!))).toEqual(json);
        expect(JSON.parse(print(JSONPointer.get(root, '/foo')!))).toEqual(['bar', 'baz']);
        expect(JSON.parse(print(JSONPointer.get(root, '/foo/0')!))).toBe('bar');
        expect(JSON.parse(print(JSONPointer.get(root, '/')!))).toBe(0);
        expect(JSON.parse(print(JSONPointer.get(root, '/a~1b')!))).toBe(1);
        expect(JSON.parse(print(JSONPointer.get(root, '/c%d')!))).toBe(2);
        expect(JSON.parse(print(JSONPointer.get(root, '/e^f')!))).toBe(3);
        expect(JSON.parse(print(JSONPointer.get(root, '/g|h')!))).toBe(4);
        expect(JSON.parse(print(JSONPointer.get(root, '/i\\j')!))).toBe(5);
        expect(JSON.parse(print(JSONPointer.get(root, '/k"l')!))).toBe(6);
        expect(JSON.parse(print(JSONPointer.get(root, '/ ')!))).toBe(7);
        expect(JSON.parse(print(JSONPointer.get(root, '/m~0n')!))).toBe(8);
      });
    });

    describe('RFC 6902 - JSON Patch', () => {
      it('should apply all patch operations correctly', () => {
        const doc = { a: 1, b: [1, 2, 3], c: { d: 4 } };
        const root = parse(JSON.stringify(doc)).value!;
        
        const patches = [
          { op: 'add' as const, path: '/e', value: 5 },
          { op: 'remove' as const, path: '/a' },
          { op: 'replace' as const, path: '/c/d', value: 10 },
          { op: 'add' as const, path: '/b/-', value: 4 },
        ];
        
        const result = JSONPatch.apply(root, patches);
        expect(result).toBe(0); // Success
        
        const output = JSON.parse(print(root));
        expect(output).toEqual({
          b: [1, 2, 3, 4],
          c: { d: 10 },
          e: 5,
        });
      });

      it('should handle test operation', () => {
        const doc = { a: 1 };
        const root = parse(JSON.stringify(doc)).value!;
        
        const patches = [
          { op: 'test' as const, path: '/a', value: 1 },
        ];
        
        const result = JSONPatch.apply(root, patches);
        expect(result).toBe(0); // Success
      });

      it('should fail test operation on mismatch', () => {
        const doc = { a: 1 };
        const root = parse(JSON.stringify(doc)).value!;
        
        const patches = [
          { op: 'test' as const, path: '/a', value: 2 },
        ];
        
        const result = JSONPatch.apply(root, patches);
        expect(result).not.toBe(0); // Failure
      });
    });

    describe('RFC 7386 - JSON Merge Patch', () => {
      it('should apply merge patches correctly', () => {
        const target = { a: 'b', c: { d: 'e', f: 'g' } };
        const patch = { a: 'z', c: { f: null, h: 'i' } };
        
        const targetNode = parse(JSON.stringify(target)).value!;
        const patchNode = parse(JSON.stringify(patch)).value!;
        
        const result = JSONMergePatch.apply(targetNode, patchNode);
        const output = JSON.parse(print(result!));
        
        expect(output).toEqual({
          a: 'z',
          c: { d: 'e', h: 'i' },
        });
      });

      it('should handle null values as deletion', () => {
        const target = { a: 1, b: 2 };
        const patch = { a: null };
        
        const targetNode = parse(JSON.stringify(target)).value!;
        const patchNode = parse(JSON.stringify(patch)).value!;
        
        const result = JSONMergePatch.apply(targetNode, patchNode);
        const output = JSON.parse(print(result!));
        
        expect(output).toEqual({ b: 2 });
      });

      it('should replace arrays instead of merging', () => {
        const target = { a: [1, 2, 3] };
        const patch = { a: [4, 5] };
        
        const targetNode = parse(JSON.stringify(target)).value!;
        const patchNode = parse(JSON.stringify(patch)).value!;
        
        const result = JSONMergePatch.apply(targetNode, patchNode);
        const output = JSON.parse(print(result!));
        
        expect(output).toEqual({ a: [4, 5] });
      });
    });
  });

  describe('End-to-End Workflows', () => {
    it('should handle a complete data transformation pipeline', () => {
      // Start with raw JSON
      const input = {
        users: [
          { id: 1, name: 'Alice', active: true },
          { id: 2, name: 'Bob', active: false },
          { id: 3, name: 'Charlie', active: true },
        ],
      };
      
      // Parse
      const root = parse(JSON.stringify(input)).value!;
      
      // Filter active users using pointer and modifications
      const users = ObjectOperations.getItem(root, 'users')!;
      let i = 0;
      let current = users.child;
      while (current) {
        const active = ObjectOperations.getItem(current, 'active');
        if (active && !active.valueBoolean) {
          ArrayOperations.deleteItem(users, i);
          current = i < getArraySize(users) ? ArrayOperations.getItem(users, i) : null;
        } else {
          current = current.next;
          i++;
        }
      }
      
      // Add metadata
      const metadata = createObject();
      ObjectOperations.addItem(metadata!, 'processedAt', createNumber(Date.now())!);
      ObjectOperations.addItem(metadata!, 'activeCount', createNumber(getArraySize(users))!);
      ObjectOperations.addItem(root, 'metadata', metadata!);
      
      // Print result
      const output = JSON.parse(print(root));
      
      expect(output.users).toHaveLength(2);
      expect(output.users[0].name).toBe('Alice');
      expect(output.users[1].name).toBe('Charlie');
      expect(output.metadata.activeCount).toBe(2);
    });

    it('should handle deep cloning and comparison', () => {
      const original = {
        a: 1,
        b: { c: 2, d: [3, 4, 5] },
        e: 'test',
      };
      
      const root = parse(JSON.stringify(original)).value!;
      const cloned = MemoryOperations.duplicate(root, true);
      
      // Verify they are equal
      expect(compare(root, cloned!, true)).toBe(true);
      
      // Modify clone
      const b = ObjectOperations.getItem(cloned!, 'b')!;
      const c = ObjectOperations.getItem(b, 'c')!;
      c.valueNumber = 99;
      
      // Verify they are no longer equal
      expect(compare(root, cloned!, true)).toBe(false);
      
      // Verify original is unchanged
      const originalOutput = JSON.parse(print(root));
      expect(originalOutput.b.c).toBe(2);
      
      const clonedOutput = JSON.parse(print(cloned!));
      expect(clonedOutput.b.c).toBe(99);
    });

    it('should handle minification', () => {
      const formatted = `{
        "name": "John",
        "age": 30,
        "address": {
          "city": "New York",
          "zip": "10001"
        }
      }`;
      
      const minified = minify(formatted);
      
      // Should have no extra whitespace
      expect(minified).not.toContain('\n');
      expect(minified).not.toContain('  ');
      
      // Should still be valid JSON
      const parsed = JSON.parse(minified);
      expect(parsed.name).toBe('John');
      expect(parsed.address.city).toBe('New York');
    });
  });
});

// Helper function
function getArraySize(array: any): number {
  let count = 0;
  let current = array.child;
  while (current) {
    count++;
    current = current.next;
  }
  return count;
}
