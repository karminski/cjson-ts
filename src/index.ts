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

// ============================================================================
// Convenience Wrapper Functions for Browser/UMD Usage
// ============================================================================

import { ArrayOperations } from './core/array';
import { ObjectOperations } from './core/object';
import { JSONPointer } from './utils/pointer';
import { JSONPatch, PatchErrorCode, PatchOperation } from './utils/patch';
import { JSONMergePatch } from './utils/merge';

// Array Operations
export function addItemToArray(array: cJSON, item: cJSON): boolean {
  return ArrayOperations.addItem(array, item);
}

export function getArraySize(array: cJSON): number {
  return ArrayOperations.getSize(array);
}

export function getArrayItem(array: cJSON, index: number): cJSON | null {
  return ArrayOperations.getItem(array, index);
}

export function detachItemFromArray(array: cJSON, index: number): cJSON | null {
  return ArrayOperations.detachItem(array, index);
}

export function deleteItemFromArray(array: cJSON, index: number): void {
  ArrayOperations.deleteItem(array, index);
}

export function insertItemInArray(array: cJSON, index: number, item: cJSON): boolean {
  return ArrayOperations.insertItem(array, index, item);
}

export function replaceItemInArray(array: cJSON, index: number, item: cJSON): boolean {
  return ArrayOperations.replaceItem(array, index, item);
}

// Object Operations
export function addItemToObject(object: cJSON, name: string, item: cJSON): boolean {
  return ObjectOperations.addItem(object, name, item);
}

export function getObjectItem(object: cJSON, name: string, caseSensitive: boolean = true): cJSON | null {
  return ObjectOperations.getItem(object, name, caseSensitive);
}

export function hasObjectItem(object: cJSON, name: string): boolean {
  return ObjectOperations.hasItem(object, name);
}

export function detachItemFromObject(object: cJSON, name: string, caseSensitive: boolean = true): cJSON | null {
  return ObjectOperations.detachItem(object, name, caseSensitive);
}

export function deleteItemFromObject(object: cJSON, name: string, caseSensitive: boolean = true): void {
  ObjectOperations.deleteItem(object, name, caseSensitive);
}

export function replaceItemInObject(object: cJSON, name: string, item: cJSON, caseSensitive: boolean = true): boolean {
  return ObjectOperations.replaceItem(object, name, item, caseSensitive);
}

// JSON Pointer Operations
export function getPointer(root: cJSON, pointer: string, caseSensitive: boolean = true): cJSON | null {
  return JSONPointer.get(root, pointer, caseSensitive);
}

// JSON Patch Operations
/**
 * Apply JSON Patch operations to a document
 * @param document - The document to patch
 * @param patches - cJSON array of patch operations
 * @returns Result object with success status, result document, and optional error message
 */
export function applyPatches(document: cJSON, patches: cJSON): { success: boolean; result: cJSON | null; error?: string } {
  // Convert cJSON patches to PatchOperation[]
  const operations: PatchOperation[] = [];
  
  if (!patches.isArray()) {
    return { success: false, result: null, error: 'Patches must be an array' };
  }
  
  let child = patches.child;
  while (child) {
    const op = toNative(child);
    operations.push(op as PatchOperation);
    child = child.next;
  }
  
  // Apply patches
  const result = JSONPatch.apply(document, operations);
  
  if (result === PatchErrorCode.Success) {
    return { success: true, result: document };
  } else {
    return { success: false, result: null, error: `Patch failed with error code: ${result}` };
  }
}

// JSON Merge Patch Operations
export function applyMergePatch(document: cJSON, patch: cJSON): cJSON | null {
  return JSONMergePatch.apply(document, patch);
}

/**
 * Generate a JSON Patch representing the difference between two documents
 * @param from - The source document
 * @param to - The target document
 * @param caseSensitive - Whether to perform case-sensitive comparison (default: true)
 * @returns cJSON array of patch operations
 * 
 * @example
 * ```typescript
 * const before = parse('{"name": "John", "age": 30}');
 * const after = parse('{"name": "John", "age": 31, "city": "NYC"}');
 * if (before.value && after.value) {
 *   const patch = createPatch(before.value, after.value);
 *   console.log(print(patch, { format: true }));
 * }
 * ```
 */
export function createPatch(from: cJSON, to: cJSON, caseSensitive: boolean = true): cJSON | null {
  const operations = JSONPatch.generate(from, to, caseSensitive);
  
  // Convert operations array to cJSON
  const patchArray = createArray();
  
  for (const op of operations) {
    const opObj = createObject();
    
    // Add 'op' field
    const opField = createString(op.op);
    if (opField) {
      opField.string = 'op';
      ObjectOperations.addItem(opObj, 'op', opField);
    }
    
    // Add 'path' field
    const pathField = createString(op.path);
    if (pathField) {
      pathField.string = 'path';
      ObjectOperations.addItem(opObj, 'path', pathField);
    }
    
    // Add 'value' field if present
    if (op.value !== undefined) {
      const valueNode = create(op.value);
      if (valueNode) {
        valueNode.string = 'value';
        ObjectOperations.addItem(opObj, 'value', valueNode);
      }
    }
    
    // Add 'from' field if present
    if (op.from !== undefined) {
      const fromField = createString(op.from);
      if (fromField) {
        fromField.string = 'from';
        ObjectOperations.addItem(opObj, 'from', fromField);
      }
    }
    
    ArrayOperations.addItem(patchArray, opObj);
  }
  
  return patchArray;
}

/**
 * Generate a JSON Merge Patch representing the difference between two documents
 * @param from - The source document
 * @param to - The target document
 * @param caseSensitive - Whether to perform case-sensitive comparison (default: true)
 * @returns cJSON object representing the merge patch
 * 
 * @example
 * ```typescript
 * const before = parse('{"name": "John", "age": 30, "city": "NYC"}');
 * const after = parse('{"name": "John", "age": 31}');
 * if (before.value && after.value) {
 *   const patch = createMergePatch(before.value, after.value);
 *   console.log(print(patch, { format: true }));
 *   // Output: {"age": 31, "city": null}
 * }
 * ```
 */
export function createMergePatch(from: cJSON, to: cJSON, caseSensitive: boolean = true): cJSON | null {
  return JSONMergePatch.generate(from, to, caseSensitive);
}

// Type Guard Aliases (shorter names for convenience)
export { isObjectNode as isObject } from './utils/guards';
export { isArrayNode as isArray } from './utils/guards';
export { isStringNode as isString } from './utils/guards';
export { isNumberNode as isNumber } from './utils/guards';
export { isBoolNode as isBool } from './utils/guards';
export { isTrueNode as isTrue } from './utils/guards';
export { isFalseNode as isFalse } from './utils/guards';
export { isNullNode as isNull } from './utils/guards';
