import { cJSON } from '../core/cJSON';
import { ArrayOperations } from '../core/array';
import { ObjectOperations } from '../core/object';

/**
 * JSON Pointer (RFC 6901) implementation
 * Provides methods to access JSON nodes using pointer syntax
 */
export class JSONPointer {
  /**
   * Get a node from a JSON document using a JSON Pointer
   * @param root - The root node of the JSON document
   * @param pointer - The JSON Pointer string (e.g., "/foo/bar/0")
   * @param caseSensitive - Whether to perform case-sensitive object key lookup (default: true)
   * @returns The node at the specified pointer, or null if not found
   */
  static get(root: cJSON | null, pointer: string, caseSensitive: boolean = true): cJSON | null {
    if (root === null || pointer === null) {
      return null;
    }

    // Empty string returns the root node (RFC 6901)
    if (pointer === '') {
      return root;
    }

    // Pointer must start with '/'
    if (!pointer.startsWith('/')) {
      return null;
    }

    // Parse the pointer into tokens
    const tokens = this.parsePointer(pointer);
    
    // Navigate through the tokens
    let current: cJSON | null = root;
    for (const token of tokens) {
      current = this.navigateToToken(current, token, caseSensitive);
      if (current === null) {
        return null;
      }
    }

    return current;
  }

  /**
   * Parse a JSON Pointer into an array of tokens
   * @param pointer - The JSON Pointer string
   * @returns Array of unescaped tokens
   */
  private static parsePointer(pointer: string): string[] {
    // Remove leading '/' and split by '/'
    const parts = pointer.substring(1).split('/');
    
    // Unescape each token
    return parts.map(part => this.unescapeToken(part));
  }

  /**
   * Unescape a JSON Pointer token
   * Handles ~0 (represents ~) and ~1 (represents /)
   * @param token - The escaped token
   * @returns The unescaped token
   */
  private static unescapeToken(token: string): string {
    // RFC 6901: ~1 must be replaced before ~0
    // First replace ~1 with /
    let result = token.replace(/~1/g, '/');
    // Then replace ~0 with ~
    result = result.replace(/~0/g, '~');
    return result;
  }

  /**
   * Navigate to a child node using a single token
   * @param current - The current node
   * @param token - The token to navigate with
   * @param caseSensitive - Whether to perform case-sensitive object key lookup
   * @returns The child node, or null if not found
   */
  private static navigateToToken(current: cJSON | null, token: string, caseSensitive: boolean): cJSON | null {
    if (current === null) {
      return null;
    }

    // Handle array access
    if (current.isArray()) {
      // Try to parse token as array index
      const index = this.parseArrayIndex(token);
      if (index === -1) {
        return null;
      }
      return ArrayOperations.getItem(current, index);
    }

    // Handle object access
    if (current.isObject()) {
      return ObjectOperations.getItem(current, token, caseSensitive);
    }

    // Not an array or object, cannot navigate further
    return null;
  }

  /**
   * Parse a token as an array index
   * @param token - The token to parse
   * @returns The array index, or -1 if invalid
   */
  private static parseArrayIndex(token: string): number {
    // RFC 6901: array index must be either "0" or not start with "0"
    if (token === '0') {
      return 0;
    }

    // Check if token starts with '0' (invalid for non-zero numbers)
    if (token.startsWith('0')) {
      return -1;
    }

    // Try to parse as integer
    const index = parseInt(token, 10);
    
    // Check if parsing was successful and the result is non-negative
    if (isNaN(index) || index < 0 || !Number.isInteger(index)) {
      return -1;
    }

    // Verify that the parsed number matches the original string
    // This prevents cases like "123abc" being parsed as 123
    if (index.toString() !== token) {
      return -1;
    }

    return index;
  }
}
