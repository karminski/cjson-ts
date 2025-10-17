import { describe, it, expect } from 'vitest';
import { parse, print, create, toNative } from '../src/index';

describe('Performance Tests', () => {
  describe('Large JSON Document Parsing', () => {
    it('should parse a large array efficiently', () => {
      // Create an array with 10,000 elements
      const largeArray = Array.from({ length: 10000 }, (_, i) => i);
      const jsonStr = JSON.stringify(largeArray);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 1 second)
      expect(parseTime).toBeLessThan(1000);
      
      console.log(`Parsed 10,000 element array in ${parseTime.toFixed(2)}ms`);
    });

    it('should parse a large object efficiently', () => {
      // Create an object with 1,000 properties
      const largeObject: any = {};
      for (let i = 0; i < 1000; i++) {
        largeObject[`key${i}`] = `value${i}`;
      }
      const jsonStr = JSON.stringify(largeObject);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 500ms)
      expect(parseTime).toBeLessThan(500);
      
      console.log(`Parsed 1,000 property object in ${parseTime.toFixed(2)}ms`);
    });

    it('should parse complex nested structures efficiently', () => {
      // Create a realistic complex document
      const complexDoc = {
        users: Array.from({ length: 100 }, (_, i) => ({
          id: i,
          name: `User ${i}`,
          email: `user${i}@example.com`,
          profile: {
            age: 20 + (i % 50),
            city: `City ${i % 10}`,
            interests: [`hobby${i % 5}`, `hobby${(i + 1) % 5}`, `hobby${(i + 2) % 5}`],
          },
          posts: Array.from({ length: 10 }, (_, j) => ({
            id: j,
            title: `Post ${j}`,
            content: `Content for post ${j}`,
            tags: [`tag${j % 3}`, `tag${(j + 1) % 3}`],
          })),
        })),
        metadata: {
          version: '1.0',
          timestamp: Date.now(),
          stats: {
            totalUsers: 100,
            totalPosts: 1000,
          },
        },
      };
      
      const jsonStr = JSON.stringify(complexDoc);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 1 second)
      expect(parseTime).toBeLessThan(1000);
      
      console.log(`Parsed complex document (${jsonStr.length} bytes) in ${parseTime.toFixed(2)}ms`);
    });

    it('should handle large strings efficiently', () => {
      // Create a document with large string values
      const largeString = 'x'.repeat(100000);
      const doc = {
        data: largeString,
        metadata: { length: largeString.length },
      };
      const jsonStr = JSON.stringify(doc);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 500ms)
      expect(parseTime).toBeLessThan(500);
      
      console.log(`Parsed document with 100KB string in ${parseTime.toFixed(2)}ms`);
    });
  });

  describe('Deep Nesting Performance', () => {
    it('should handle deeply nested arrays', () => {
      // Create a deeply nested array (depth 100)
      let nested: any = [1, 2, 3];
      for (let i = 0; i < 97; i++) {
        nested = [nested];
      }
      const jsonStr = JSON.stringify(nested);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 100ms)
      expect(parseTime).toBeLessThan(100);
      
      console.log(`Parsed deeply nested array (depth 100) in ${parseTime.toFixed(2)}ms`);
    });

    it('should handle deeply nested objects', () => {
      // Create a deeply nested object (depth 100)
      let nested: any = { value: 42 };
      for (let i = 0; i < 99; i++) {
        nested = { child: nested };
      }
      const jsonStr = JSON.stringify(nested);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 100ms)
      expect(parseTime).toBeLessThan(100);
      
      console.log(`Parsed deeply nested object (depth 100) in ${parseTime.toFixed(2)}ms`);
    });

    it('should respect depth limits', () => {
      // Create a structure that exceeds default depth limit
      let nested: any = { value: 42 };
      for (let i = 0; i < 1500; i++) {
        nested = { child: nested };
      }
      const jsonStr = JSON.stringify(nested);
      
      const result = parse(jsonStr, { maxDepth: 1000 });
      
      // Should fail due to depth limit
      expect(result.value).toBeNull();
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('depth');
    });

    it('should handle wide structures efficiently', () => {
      // Create a wide structure (1000 siblings at same level)
      const wide = {
        items: Array.from({ length: 1000 }, (_, i) => ({
          id: i,
          value: `item${i}`,
        })),
      };
      const jsonStr = JSON.stringify(wide);
      
      const startTime = performance.now();
      const result = parse(jsonStr);
      const parseTime = performance.now() - startTime;
      
      expect(result.value).not.toBeNull();
      expect(result.error).toBeUndefined();
      
      // Should parse in reasonable time (< 500ms)
      expect(parseTime).toBeLessThan(500);
      
      console.log(`Parsed wide structure (1000 siblings) in ${parseTime.toFixed(2)}ms`);
    });
  });

  describe('Printing Performance', () => {
    it('should print large arrays efficiently', () => {
      const largeArray = Array.from({ length: 10000 }, (_, i) => i);
      const root = create(largeArray)!;
      
      const startTime = performance.now();
      const output = print(root);
      const printTime = performance.now() - startTime;
      
      expect(output).toBeDefined();
      expect(output.length).toBeGreaterThan(0);
      
      // Should print in reasonable time (< 500ms)
      expect(printTime).toBeLessThan(500);
      
      console.log(`Printed 10,000 element array in ${printTime.toFixed(2)}ms`);
    });

    it('should print large objects efficiently', () => {
      const largeObject: any = {};
      for (let i = 0; i < 1000; i++) {
        largeObject[`key${i}`] = `value${i}`;
      }
      const root = create(largeObject)!;
      
      const startTime = performance.now();
      const output = print(root);
      const printTime = performance.now() - startTime;
      
      expect(output).toBeDefined();
      expect(output.length).toBeGreaterThan(0);
      
      // Should print in reasonable time (< 500ms)
      expect(printTime).toBeLessThan(500);
      
      console.log(`Printed 1,000 property object in ${printTime.toFixed(2)}ms`);
    });

    it('should format large documents efficiently', () => {
      const doc = {
        users: Array.from({ length: 100 }, (_, i) => ({
          id: i,
          name: `User ${i}`,
          data: { value: i * 2 },
        })),
      };
      const root = create(doc)!;
      
      const startTime = performance.now();
      const output = print(root, { format: true });
      const printTime = performance.now() - startTime;
      
      expect(output).toBeDefined();
      expect(output).toContain('\n'); // Should have newlines
      
      // Should print in reasonable time (< 500ms)
      expect(printTime).toBeLessThan(500);
      
      console.log(`Formatted large document in ${printTime.toFixed(2)}ms`);
    });
  });

  describe('Round-Trip Performance', () => {
    it('should handle parse-print cycles efficiently', () => {
      const doc = {
        data: Array.from({ length: 1000 }, (_, i) => ({
          id: i,
          value: `item${i}`,
          nested: { a: i, b: i * 2 },
        })),
      };
      const jsonStr = JSON.stringify(doc);
      
      const startTime = performance.now();
      
      // Parse
      const parseResult = parse(jsonStr);
      expect(parseResult.value).not.toBeNull();
      
      // Print
      const output = print(parseResult.value!);
      
      // Parse again
      const parseResult2 = parse(output);
      expect(parseResult2.value).not.toBeNull();
      
      const totalTime = performance.now() - startTime;
      
      // Should complete round-trip in reasonable time (< 1 second)
      expect(totalTime).toBeLessThan(1000);
      
      console.log(`Completed parse-print-parse cycle in ${totalTime.toFixed(2)}ms`);
    });

    it('should handle native conversion efficiently', () => {
      const doc = {
        users: Array.from({ length: 500 }, (_, i) => ({
          id: i,
          name: `User ${i}`,
          active: i % 2 === 0,
        })),
      };
      
      const startTime = performance.now();
      
      // Create cJSON from native
      const root = create(doc)!;
      
      // Convert back to native
      const native = toNative(root);
      
      const totalTime = performance.now() - startTime;
      
      expect(native).toEqual(doc);
      
      // Should complete conversion in reasonable time (< 500ms)
      expect(totalTime).toBeLessThan(500);
      
      console.log(`Completed native->cJSON->native cycle in ${totalTime.toFixed(2)}ms`);
    });
  });

  describe('Memory Usage Patterns', () => {
    it('should handle multiple parse operations without memory issues', () => {
      const doc = { data: Array.from({ length: 100 }, (_, i) => i) };
      const jsonStr = JSON.stringify(doc);
      
      // Parse the same document 100 times
      const startTime = performance.now();
      
      for (let i = 0; i < 100; i++) {
        const result = parse(jsonStr);
        expect(result.value).not.toBeNull();
        // Let GC handle cleanup
      }
      
      const totalTime = performance.now() - startTime;
      
      // Should complete all parses in reasonable time (< 1 second)
      expect(totalTime).toBeLessThan(1000);
      
      console.log(`Completed 100 parse operations in ${totalTime.toFixed(2)}ms`);
    });

    it('should handle large document creation and disposal', () => {
      const startTime = performance.now();
      
      // Create and dispose 50 large documents
      for (let i = 0; i < 50; i++) {
        const doc = {
          id: i,
          data: Array.from({ length: 200 }, (_, j) => ({
            index: j,
            value: `item${j}`,
          })),
        };
        
        const root = create(doc);
        expect(root).not.toBeNull();
        
        // Convert to string (forces traversal)
        const output = print(root!);
        expect(output.length).toBeGreaterThan(0);
        
        // Let GC handle cleanup
      }
      
      const totalTime = performance.now() - startTime;
      
      // Should complete in reasonable time (< 2 seconds)
      expect(totalTime).toBeLessThan(2000);
      
      console.log(`Created and disposed 50 large documents in ${totalTime.toFixed(2)}ms`);
    });
  });

  describe('Comparison with Native JSON', () => {
    it('should have comparable parse performance to native JSON.parse', () => {
      const doc = {
        users: Array.from({ length: 1000 }, (_, i) => ({
          id: i,
          name: `User ${i}`,
          value: i * 2,
        })),
      };
      const jsonStr = JSON.stringify(doc);
      
      // Native JSON.parse
      const nativeStart = performance.now();
      const nativeResult = JSON.parse(jsonStr);
      const nativeTime = performance.now() - nativeStart;
      
      // Our parser
      const ourStart = performance.now();
      const ourResult = parse(jsonStr);
      const ourTime = performance.now() - ourStart;
      
      expect(nativeResult).toBeDefined();
      expect(ourResult.value).not.toBeNull();
      
      console.log(`Native JSON.parse: ${nativeTime.toFixed(2)}ms`);
      console.log(`Our parser: ${ourTime.toFixed(2)}ms`);
      console.log(`Ratio: ${(ourTime / nativeTime).toFixed(2)}x`);
      
      // Our parser should be within reasonable range (< 50x slower)
      // Note: Native is highly optimized C++ code, so some slowdown is expected
      expect(ourTime / nativeTime).toBeLessThan(50);
    });

    it('should have comparable print performance to native JSON.stringify', () => {
      const doc = {
        users: Array.from({ length: 1000 }, (_, i) => ({
          id: i,
          name: `User ${i}`,
          value: i * 2,
        })),
      };
      
      // Native JSON.stringify
      const nativeStart = performance.now();
      const nativeResult = JSON.stringify(doc);
      const nativeTime = performance.now() - nativeStart;
      
      // Our printer
      const root = create(doc)!;
      const ourStart = performance.now();
      const ourResult = print(root);
      const ourTime = performance.now() - ourStart;
      
      expect(nativeResult).toBeDefined();
      expect(ourResult).toBeDefined();
      
      console.log(`Native JSON.stringify: ${nativeTime.toFixed(2)}ms`);
      console.log(`Our printer: ${ourTime.toFixed(2)}ms`);
      console.log(`Ratio: ${(ourTime / nativeTime).toFixed(2)}x`);
      
      // Our printer should be within reasonable range (< 50x slower)
      expect(ourTime / nativeTime).toBeLessThan(50);
    });
  });
});
