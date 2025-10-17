/**
 * cJSON TypeScript Library
 * A TypeScript port of the cJSON C library
 * 
 * This library provides a complete JSON parsing and manipulation toolkit with:
 * - Type-safe JSON parsing and printing
 * - JSON Pointer (RFC 6901) support
 * - JSON Patch (RFC 6902) support
 * - JSON Merge Patch (RFC 7386) support
 * - Comprehensive manipulation APIs
 */

// ============================================================================
// Core Types and Classes
// ============================================================================

export * from './core/types';
export * from './core/cJSON';

// ============================================================================
// Parser and Printer
// ============================================================================

export { Parser } from './core/parser';
export { Printer } from './core/printer';

// ============================================================================
// Array and Object Operations
// ============================================================================

export { ArrayOperations } from './core/array';
export { ObjectOperations } from './core/object';

// ============================================================================
// Memory Management
// ============================================================================

export { MemoryOperations } from './core/memory';

// ============================================================================
// Helper Functions
// ============================================================================

export * from './core/helpers';

// ============================================================================
// Utility Modules
// ============================================================================

export { JSONPointer } from './utils/pointer';
export { JSONPatch } from './utils/patch';
export { JSONMergePatch } from './utils/merge';
export * from './utils/utilities';
export * from './utils/guards';

// ============================================================================
// Convenience Top-Level API
// ============================================================================

import { cJSON } from './core/cJSON';
import { Parser } from './core/parser';
import { Printer } from './core/printer';
import { ParseOptions, PrintOptions, ParseResult } from './core/types';
import {
  createNull,
  createBool,
  createNumber,
  createString,
  createArray,
  createObject
} from './core/helpers';

/**
 * Parse a JSON string into a cJSON structure
 * @param input - The JSON string to parse
 * @param options - Optional parsing options
 * @returns ParseResult containing the parsed cJSON or error information
 * 
 * @example
 * ```typescript
 * const result = parse('{"name": "John", "age": 30}');
 * if (result.value) {
 *   console.log('Parsed successfully');
 * } else {
 *   console.error('Parse error:', result.error);
 * }
 * ```
 */
export function parse(input: string, options?: ParseOptions): ParseResult {
  return Parser.parse(input, options);
}

/**
 * Print a cJSON structure to a JSON string
 * @param item - The cJSON node to print
 * @param options - Optional printing options
 * @returns JSON string representation
 * 
 * @example
 * ```typescript
 * const obj = createObject();
 * addStringToObject(obj, 'name', 'John');
 * const json = print(obj, { format: true });
 * console.log(json); // Pretty-printed JSON
 * ```
 */
export function print(item: cJSON, options?: PrintOptions): string {
  return Printer.print(item, options);
}

/**
 * Parse and immediately print JSON (useful for formatting/minifying)
 * @param input - The JSON string to parse
 * @param options - Optional printing options
 * @returns Formatted JSON string, or null if parsing failed
 * 
 * @example
 * ```typescript
 * // Minify JSON
 * const minified = format('{"name": "John",  "age":  30}');
 * 
 * // Pretty-print JSON
 * const formatted = format('{"name":"John","age":30}', { format: true });
 * ```
 */
export function format(input: string, options?: PrintOptions): string | null {
  const result = parse(input);
  if (result.value) {
    return print(result.value, options);
  }
  return null;
}

/**
 * Create a cJSON structure from a native JavaScript value
 * Converts JavaScript objects, arrays, and primitives to cJSON nodes
 * @param value - The JavaScript value to convert
 * @returns A cJSON node representing the value, or null if conversion failed
 * 
 * @example
 * ```typescript
 * const obj = create({ name: 'John', age: 30, active: true });
 * const arr = create([1, 2, 3, 4, 5]);
 * const str = create('hello');
 * ```
 */
export function create(value: any): cJSON | null {
  if (value === null) {
    return createNull();
  }

  if (value === undefined) {
    return createNull();
  }

  if (typeof value === 'boolean') {
    return createBool(value);
  }

  if (typeof value === 'number') {
    return createNumber(value);
  }

  if (typeof value === 'string') {
    return createString(value);
  }

  if (Array.isArray(value)) {
    const array = createArray();
    for (const item of value) {
      const child = create(item);
      if (child === null) {
        return null;
      }
      // Add to array using linked list
      if (array.child === null) {
        array.child = child;
        child.prev = child;
      } else {
        const last = array.child.prev;
        if (last) {
          last.next = child;
          child.prev = last;
          array.child.prev = child;
        }
      }
    }
    return array;
  }

  if (typeof value === 'object') {
    const obj = createObject();
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        const child = create(value[key]);
        if (child === null) {
          return null;
        }
        child.string = key;
        // Add to object using linked list
        if (obj.child === null) {
          obj.child = child;
          child.prev = child;
        } else {
          const last = obj.child.prev;
          if (last) {
            last.next = child;
            child.prev = last;
            obj.child.prev = child;
          }
        }
      }
    }
    return obj;
  }

  return null;
}

/**
 * Convert a cJSON structure to a native JavaScript value
 * @param item - The cJSON node to convert
 * @returns A native JavaScript value
 * 
 * @example
 * ```typescript
 * const result = parse('{"name": "John", "age": 30}');
 * if (result.value) {
 *   const obj = toNative(result.value);
 *   console.log(obj.name); // "John"
 *   console.log(obj.age);  // 30
 * }
 * ```
 */
export function toNative(item: cJSON): any {
  if (item.isNull()) {
    return null;
  }

  if (item.isTrue()) {
    return true;
  }

  if (item.isFalse()) {
    return false;
  }

  if (item.isNumber()) {
    return item.valueNumber;
  }

  if (item.isString() || item.isRaw()) {
    return item.valueString;
  }

  if (item.isArray()) {
    const result: any[] = [];
    let child = item.child;
    while (child) {
      result.push(toNative(child));
      child = child.next;
      if (child === item.child) break; // Circular reference check
    }
    return result;
  }

  if (item.isObject()) {
    const result: any = {};
    let child = item.child;
    while (child) {
      const key = child.string || '';
      result[key] = toNative(child);
      child = child.next;
      if (child === item.child) break; // Circular reference check
    }
    return result;
  }

  return null;
}

// ============================================================================
// Version and Metadata
// ============================================================================

/**
 * Library version
 */
export const VERSION = '1.0.0';

/**
 * Library name
 */
export const LIBRARY_NAME = 'cjson-ts';

/**
 * Library metadata
 */
export const METADATA = {
  name: LIBRARY_NAME,
  version: VERSION,
  description: 'TypeScript port of cJSON - a lightweight JSON parser and printer',
  author: 'cJSON TypeScript Contributors',
  license: 'MIT',
  repository: 'https://github.com/DaveGamble/cJSON',
  homepage: 'https://github.com/DaveGamble/cJSON'
} as const;

// ============================================================================
// Constants and Configuration
// ============================================================================

// Re-export important constants from types
export { NESTING_LIMIT, CIRCULAR_LIMIT } from './core/types';

/**
 * Default parse options
 */
export const DEFAULT_PARSE_OPTIONS: ParseOptions = {
  requireNullTerminated: false,
  maxDepth: 1000
};

/**
 * Default print options
 */
export const DEFAULT_PRINT_OPTIONS: PrintOptions = {
  format: false,
  prebuffer: 0
};
