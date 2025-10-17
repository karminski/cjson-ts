import { cJSON } from '../core/cJSON';
import { JSONPointer } from './pointer';
import { Parser } from '../core/parser';
import { MemoryOperations } from '../core/memory';
import { ArrayOperations } from '../core/array';
import { ObjectOperations } from '../core/object';

/**
 * JSON Patch operation types (RFC 6902)
 */
export type PatchOperationType = 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';

/**
 * JSON Patch operation interface
 */
export interface PatchOperation {
  /** The operation type */
  op: PatchOperationType;
  /** The target path for the operation */
  path: string;
  /** The value for add, replace, and test operations */
  value?: any;
  /** The source path for move and copy operations */
  from?: string;
}

/**
 * Error codes for patch operations
 */
export enum PatchErrorCode {
  Success = 0,
  InvalidOperation = 1,
  InvalidPath = 2,
  InvalidValue = 3,
  TestFailed = 4,
  InvalidFrom = 5,
  Unknown = 99
}

/**
 * JSON Patch (RFC 6902) implementation
 * Provides methods to apply and generate JSON Patch operations
 */
export class JSONPatch {
  /**
   * Apply a JSON Patch to a target document
   * @param target - The target cJSON document to patch
   * @param patches - Array of patch operations to apply
   * @param caseSensitive - Whether to perform case-sensitive object key lookup (default: true)
   * @returns PatchErrorCode indicating success or failure
   */
  static apply(target: cJSON | null, patches: PatchOperation[], caseSensitive: boolean = true): PatchErrorCode {
    if (target === null || patches === null) {
      return PatchErrorCode.InvalidOperation;
    }

    // Apply each patch operation in sequence
    for (const patch of patches) {
      const result = this.applyOperation(target, patch, caseSensitive);
      if (result !== PatchErrorCode.Success) {
        return result;
      }
    }

    return PatchErrorCode.Success;
  }

  /**
   * Apply a single patch operation
   * @param target - The target cJSON document
   * @param operation - The patch operation to apply
   * @param caseSensitive - Whether to perform case-sensitive object key lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyOperation(
    target: cJSON,
    operation: PatchOperation,
    caseSensitive: boolean
  ): PatchErrorCode {
    switch (operation.op) {
      case 'add':
        return this.applyAdd(target, operation.path, operation.value, caseSensitive);
      case 'remove':
        return this.applyRemove(target, operation.path, caseSensitive);
      case 'replace':
        return this.applyReplace(target, operation.path, operation.value, caseSensitive);
      case 'move':
        return this.applyMove(target, operation.from!, operation.path, caseSensitive);
      case 'copy':
        return this.applyCopy(target, operation.from!, operation.path, caseSensitive);
      case 'test':
        return this.applyTest(target, operation.path, operation.value, caseSensitive);
      default:
        return PatchErrorCode.InvalidOperation;
    }
  }

  /**
   * Apply an "add" operation
   * Adds a value at the specified path
   * @param target - The target document
   * @param path - The path where to add the value
   * @param value - The value to add
   * @param caseSensitive - Whether to perform case-sensitive lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyAdd(
    target: cJSON,
    path: string,
    value: any,
    caseSensitive: boolean
  ): PatchErrorCode {
    if (path === null || value === undefined) {
      return PatchErrorCode.InvalidValue;
    }

    // Parse the value into a cJSON node
    const valueNode = this.parseValue(value);
    if (valueNode === null) {
      return PatchErrorCode.InvalidValue;
    }

    // Handle root replacement (path is empty string)
    if (path === '') {
      // Cannot add to root - would need to replace the entire document
      MemoryOperations.delete(valueNode);
      return PatchErrorCode.InvalidPath;
    }

    // Split path into parent path and target key/index
    const lastSlash = path.lastIndexOf('/');
    const parentPath = lastSlash === 0 ? '' : path.substring(0, lastSlash);
    const targetKey = this.unescapeToken(path.substring(lastSlash + 1));

    // Get the parent node
    const parent = JSONPointer.get(target, parentPath, caseSensitive);
    if (parent === null) {
      MemoryOperations.delete(valueNode);
      return PatchErrorCode.InvalidPath;
    }

    // Handle array addition
    if (parent.isArray()) {
      // Special case: "-" means append to end
      if (targetKey === '-') {
        if (!ArrayOperations.addItem(parent, valueNode)) {
          MemoryOperations.delete(valueNode);
          return PatchErrorCode.InvalidOperation;
        }
        return PatchErrorCode.Success;
      }

      // Parse as array index
      const index = this.parseArrayIndex(targetKey);
      if (index === -1) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidPath;
      }

      // Insert at the specified index
      if (!ArrayOperations.insertItem(parent, index, valueNode)) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidOperation;
      }
      return PatchErrorCode.Success;
    }

    // Handle object addition
    if (parent.isObject()) {
      // Add or replace the property
      if (!ObjectOperations.addItem(parent, targetKey, valueNode)) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidOperation;
      }
      return PatchErrorCode.Success;
    }

    // Parent is neither array nor object
    MemoryOperations.delete(valueNode);
    return PatchErrorCode.InvalidPath;
  }

  /**
   * Apply a "remove" operation
   * Removes the value at the specified path
   * @param target - The target document
   * @param path - The path of the value to remove
   * @param caseSensitive - Whether to perform case-sensitive lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyRemove(
    target: cJSON,
    path: string,
    caseSensitive: boolean
  ): PatchErrorCode {
    if (path === null || path === '') {
      // Cannot remove root
      return PatchErrorCode.InvalidPath;
    }

    // Split path into parent path and target key/index
    const lastSlash = path.lastIndexOf('/');
    const parentPath = lastSlash === 0 ? '' : path.substring(0, lastSlash);
    const targetKey = this.unescapeToken(path.substring(lastSlash + 1));

    // Get the parent node
    const parent = JSONPointer.get(target, parentPath, caseSensitive);
    if (parent === null) {
      return PatchErrorCode.InvalidPath;
    }

    // Handle array removal
    if (parent.isArray()) {
      const index = this.parseArrayIndex(targetKey);
      if (index === -1) {
        return PatchErrorCode.InvalidPath;
      }

      // Check if index exists
      const item = ArrayOperations.getItem(parent, index);
      if (item === null) {
        return PatchErrorCode.InvalidPath;
      }

      ArrayOperations.deleteItem(parent, index);
      return PatchErrorCode.Success;
    }

    // Handle object removal
    if (parent.isObject()) {
      const item = ObjectOperations.getItem(parent, targetKey, caseSensitive);
      if (item === null) {
        return PatchErrorCode.InvalidPath;
      }

      ObjectOperations.deleteItem(parent, targetKey, caseSensitive);
      return PatchErrorCode.Success;
    }

    // Parent is neither array nor object
    return PatchErrorCode.InvalidPath;
  }

  /**
   * Apply a "replace" operation
   * Replaces the value at the specified path
   * @param target - The target document
   * @param path - The path of the value to replace
   * @param value - The new value
   * @param caseSensitive - Whether to perform case-sensitive lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyReplace(
    target: cJSON,
    path: string,
    value: any,
    caseSensitive: boolean
  ): PatchErrorCode {
    if (path === null || value === undefined) {
      return PatchErrorCode.InvalidValue;
    }

    // Parse the value into a cJSON node
    const valueNode = this.parseValue(value);
    if (valueNode === null) {
      return PatchErrorCode.InvalidValue;
    }

    // Handle root replacement (path is empty string)
    if (path === '') {
      // Cannot replace root in-place, would need to return new root
      MemoryOperations.delete(valueNode);
      return PatchErrorCode.InvalidPath;
    }

    // Split path into parent path and target key/index
    const lastSlash = path.lastIndexOf('/');
    const parentPath = lastSlash === 0 ? '' : path.substring(0, lastSlash);
    const targetKey = this.unescapeToken(path.substring(lastSlash + 1));

    // Get the parent node
    const parent = JSONPointer.get(target, parentPath, caseSensitive);
    if (parent === null) {
      MemoryOperations.delete(valueNode);
      return PatchErrorCode.InvalidPath;
    }

    // Handle array replacement
    if (parent.isArray()) {
      const index = this.parseArrayIndex(targetKey);
      if (index === -1) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidPath;
      }

      // Check if index exists
      const item = ArrayOperations.getItem(parent, index);
      if (item === null) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidPath;
      }

      // Replace the item
      if (!ArrayOperations.replaceItem(parent, index, valueNode)) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidOperation;
      }

      // Delete the old item
      MemoryOperations.delete(item);
      return PatchErrorCode.Success;
    }

    // Handle object replacement
    if (parent.isObject()) {
      const item = ObjectOperations.getItem(parent, targetKey, caseSensitive);
      if (item === null) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidPath;
      }

      // Replace the property
      if (!ObjectOperations.replaceItem(parent, targetKey, valueNode, caseSensitive)) {
        MemoryOperations.delete(valueNode);
        return PatchErrorCode.InvalidOperation;
      }

      // Delete the old item
      MemoryOperations.delete(item);
      return PatchErrorCode.Success;
    }

    // Parent is neither array nor object
    MemoryOperations.delete(valueNode);
    return PatchErrorCode.InvalidPath;
  }

  /**
   * Apply a "move" operation
   * Moves a value from one path to another
   * @param target - The target document
   * @param from - The source path
   * @param path - The destination path
   * @param caseSensitive - Whether to perform case-sensitive lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyMove(
    target: cJSON,
    from: string,
    path: string,
    caseSensitive: boolean
  ): PatchErrorCode {
    if (from === null || path === null) {
      return PatchErrorCode.InvalidFrom;
    }

    // Cannot move root
    if (from === '') {
      return PatchErrorCode.InvalidFrom;
    }

    // Check if "from" is a prefix of "path" (would create a cycle)
    if (path === from || path.startsWith(from + '/')) {
      return PatchErrorCode.InvalidPath;
    }

    // Get the node to move
    const nodeToMove = JSONPointer.get(target, from, caseSensitive);
    if (nodeToMove === null) {
      return PatchErrorCode.InvalidFrom;
    }

    // Split "from" path into parent path and key/index
    const lastSlashFrom = from.lastIndexOf('/');
    const parentPathFrom = lastSlashFrom === 0 ? '' : from.substring(0, lastSlashFrom);
    const targetKeyFrom = this.unescapeToken(from.substring(lastSlashFrom + 1));

    // Get the parent of the node to move
    const parentFrom = JSONPointer.get(target, parentPathFrom, caseSensitive);
    if (parentFrom === null) {
      return PatchErrorCode.InvalidFrom;
    }

    // Detach the node from its current location
    let detached: cJSON | null = null;
    if (parentFrom.isArray()) {
      const index = this.parseArrayIndex(targetKeyFrom);
      if (index === -1) {
        return PatchErrorCode.InvalidFrom;
      }
      detached = ArrayOperations.detachItem(parentFrom, index);
    } else if (parentFrom.isObject()) {
      detached = ObjectOperations.detachItem(parentFrom, targetKeyFrom, caseSensitive);
    } else {
      return PatchErrorCode.InvalidFrom;
    }

    if (detached === null) {
      return PatchErrorCode.InvalidFrom;
    }

    // Now add it to the new location
    // Handle root destination (path is empty string)
    if (path === '') {
      // Cannot move to root
      // Re-attach the node to its original location
      if (parentFrom.isArray()) {
        const index = this.parseArrayIndex(targetKeyFrom);
        ArrayOperations.insertItem(parentFrom, index, detached);
      } else if (parentFrom.isObject()) {
        ObjectOperations.addItem(parentFrom, targetKeyFrom, detached);
      }
      return PatchErrorCode.InvalidPath;
    }

    // Split destination path
    const lastSlashTo = path.lastIndexOf('/');
    const parentPathTo = lastSlashTo === 0 ? '' : path.substring(0, lastSlashTo);
    const targetKeyTo = this.unescapeToken(path.substring(lastSlashTo + 1));

    // Get the destination parent
    const parentTo = JSONPointer.get(target, parentPathTo, caseSensitive);
    if (parentTo === null) {
      // Re-attach the node to its original location
      if (parentFrom.isArray()) {
        const index = this.parseArrayIndex(targetKeyFrom);
        ArrayOperations.insertItem(parentFrom, index, detached);
      } else if (parentFrom.isObject()) {
        ObjectOperations.addItem(parentFrom, targetKeyFrom, detached);
      }
      return PatchErrorCode.InvalidPath;
    }

    // Add to destination
    let success = false;
    if (parentTo.isArray()) {
      if (targetKeyTo === '-') {
        success = ArrayOperations.addItem(parentTo, detached);
      } else {
        const index = this.parseArrayIndex(targetKeyTo);
        if (index !== -1) {
          success = ArrayOperations.insertItem(parentTo, index, detached);
        }
      }
    } else if (parentTo.isObject()) {
      // For objects, we need to set the key name
      detached.string = targetKeyTo;
      detached.stringIsConst = false;
      success = ObjectOperations.addItem(parentTo, targetKeyTo, detached);
    }

    if (!success) {
      // Re-attach the node to its original location
      if (parentFrom.isArray()) {
        const index = this.parseArrayIndex(targetKeyFrom);
        ArrayOperations.insertItem(parentFrom, index, detached);
      } else if (parentFrom.isObject()) {
        ObjectOperations.addItem(parentFrom, targetKeyFrom, detached);
      }
      return PatchErrorCode.InvalidOperation;
    }

    return PatchErrorCode.Success;
  }

  /**
   * Apply a "copy" operation
   * Copies a value from one path to another
   * @param target - The target document
   * @param from - The source path
   * @param path - The destination path
   * @param caseSensitive - Whether to perform case-sensitive lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyCopy(
    target: cJSON,
    from: string,
    path: string,
    caseSensitive: boolean
  ): PatchErrorCode {
    if (from === null || path === null) {
      return PatchErrorCode.InvalidFrom;
    }

    // Get the node to copy
    const nodeToCopy = JSONPointer.get(target, from, caseSensitive);
    if (nodeToCopy === null) {
      return PatchErrorCode.InvalidFrom;
    }

    // Duplicate the node (deep copy)
    const duplicated = MemoryOperations.duplicate(nodeToCopy, true);
    if (duplicated === null) {
      return PatchErrorCode.InvalidOperation;
    }

    // Handle root destination (path is empty string)
    if (path === '') {
      // Cannot copy to root
      MemoryOperations.delete(duplicated);
      return PatchErrorCode.InvalidPath;
    }

    // Split destination path
    const lastSlash = path.lastIndexOf('/');
    const parentPath = lastSlash === 0 ? '' : path.substring(0, lastSlash);
    const targetKey = this.unescapeToken(path.substring(lastSlash + 1));

    // Get the destination parent
    const parent = JSONPointer.get(target, parentPath, caseSensitive);
    if (parent === null) {
      MemoryOperations.delete(duplicated);
      return PatchErrorCode.InvalidPath;
    }

    // Add to destination
    if (parent.isArray()) {
      if (targetKey === '-') {
        if (!ArrayOperations.addItem(parent, duplicated)) {
          MemoryOperations.delete(duplicated);
          return PatchErrorCode.InvalidOperation;
        }
      } else {
        const index = this.parseArrayIndex(targetKey);
        if (index === -1) {
          MemoryOperations.delete(duplicated);
          return PatchErrorCode.InvalidPath;
        }
        if (!ArrayOperations.insertItem(parent, index, duplicated)) {
          MemoryOperations.delete(duplicated);
          return PatchErrorCode.InvalidOperation;
        }
      }
      return PatchErrorCode.Success;
    }

    if (parent.isObject()) {
      // Set the key name for the duplicated node
      duplicated.string = targetKey;
      duplicated.stringIsConst = false;
      if (!ObjectOperations.addItem(parent, targetKey, duplicated)) {
        MemoryOperations.delete(duplicated);
        return PatchErrorCode.InvalidOperation;
      }
      return PatchErrorCode.Success;
    }

    // Parent is neither array nor object
    MemoryOperations.delete(duplicated);
    return PatchErrorCode.InvalidPath;
  }

  /**
   * Apply a "test" operation
   * Tests that the value at the specified path equals the given value
   * @param target - The target document
   * @param path - The path of the value to test
   * @param value - The expected value
   * @param caseSensitive - Whether to perform case-sensitive lookup
   * @returns PatchErrorCode indicating success or failure
   */
  private static applyTest(
    target: cJSON,
    path: string,
    value: any,
    caseSensitive: boolean
  ): PatchErrorCode {
    if (path === null || value === undefined) {
      return PatchErrorCode.InvalidValue;
    }

    // Get the node at the path
    const node = JSONPointer.get(target, path, caseSensitive);
    if (node === null) {
      return PatchErrorCode.TestFailed;
    }

    // Parse the expected value
    const expectedNode = this.parseValue(value);
    if (expectedNode === null) {
      return PatchErrorCode.InvalidValue;
    }

    // Compare the nodes
    const isEqual = this.compareNodes(node, expectedNode, caseSensitive);
    
    // Clean up the expected node
    MemoryOperations.delete(expectedNode);

    return isEqual ? PatchErrorCode.Success : PatchErrorCode.TestFailed;
  }

  /**
   * Generate a JSON Patch representing the difference between two documents
   * @param from - The source document
   * @param to - The target document
   * @param caseSensitive - Whether to perform case-sensitive comparison
   * @returns Array of patch operations
   */
  static generate(from: cJSON, to: cJSON, caseSensitive: boolean = true): PatchOperation[] {
    const patches: PatchOperation[] = [];
    this.generateDiff(from, to, '', patches, caseSensitive);
    return patches;
  }

  /**
   * Recursively generate diff operations between two nodes
   * @param from - The source node
   * @param to - The target node
   * @param path - The current path
   * @param patches - Array to accumulate patch operations
   * @param caseSensitive - Whether to perform case-sensitive comparison
   */
  private static generateDiff(
    from: cJSON | null,
    to: cJSON | null,
    path: string,
    patches: PatchOperation[],
    caseSensitive: boolean
  ): void {
    // If both are null, no difference
    if (from === null && to === null) {
      return;
    }

    // If from is null but to exists, add the entire "to" node
    if (from === null && to !== null) {
      patches.push({
        op: 'add',
        path: path,
        value: this.nodeToValue(to)
      });
      return;
    }

    // If to is null but from exists, remove the "from" node
    if (from !== null && to === null) {
      patches.push({
        op: 'remove',
        path: path
      });
      return;
    }

    // Both exist - check if they're different types
    if (from!.type !== to!.type) {
      patches.push({
        op: 'replace',
        path: path,
        value: this.nodeToValue(to!)
      });
      return;
    }

    // Same type - compare values
    if (from!.isNull()) {
      // Both are null, no difference
      return;
    }

    if (from!.isBool()) {
      if (from!.valueBoolean !== to!.valueBoolean) {
        patches.push({
          op: 'replace',
          path: path,
          value: to!.valueBoolean
        });
      }
      return;
    }

    if (from!.isNumber()) {
      if (from!.valueNumber !== to!.valueNumber) {
        patches.push({
          op: 'replace',
          path: path,
          value: to!.valueNumber
        });
      }
      return;
    }

    if (from!.isString() || from!.isRaw()) {
      if (from!.valueString !== to!.valueString) {
        patches.push({
          op: 'replace',
          path: path,
          value: to!.valueString
        });
      }
      return;
    }

    if (from!.isArray()) {
      this.generateArrayDiff(from!, to!, path, patches, caseSensitive);
      return;
    }

    if (from!.isObject()) {
      this.generateObjectDiff(from!, to!, path, patches, caseSensitive);
      return;
    }
  }

  /**
   * Generate diff operations for arrays
   * @param from - The source array
   * @param to - The target array
   * @param path - The current path
   * @param patches - Array to accumulate patch operations
   * @param caseSensitive - Whether to perform case-sensitive comparison
   */
  private static generateArrayDiff(
    from: cJSON,
    to: cJSON,
    path: string,
    patches: PatchOperation[],
    caseSensitive: boolean
  ): void {
    const fromChildren: cJSON[] = [];
    const toChildren: cJSON[] = [];

    // Collect children
    let child = from.child;
    while (child !== null) {
      fromChildren.push(child);
      child = child.next;
    }

    child = to.child;
    while (child !== null) {
      toChildren.push(child);
      child = child.next;
    }

    // Simple approach: compare element by element
    const maxLen = Math.max(fromChildren.length, toChildren.length);

    for (let i = 0; i < maxLen; i++) {
      const childPath = path + '/' + i;
      const fromChild = i < fromChildren.length ? fromChildren[i]! : null;
      const toChild = i < toChildren.length ? toChildren[i]! : null;

      if (fromChild !== null && toChild !== null) {
        // Both exist - check if different
        if (!this.compareNodes(fromChild, toChild, caseSensitive)) {
          this.generateDiff(fromChild, toChild, childPath, patches, caseSensitive);
        }
      } else if (fromChild === null && toChild !== null) {
        // New element added
        patches.push({
          op: 'add',
          path: childPath,
          value: this.nodeToValue(toChild)
        });
      } else if (fromChild !== null && toChild === null) {
        // Element removed - remove from the end backwards
        // We'll handle this after the loop
      }
    }

    // Remove extra elements from the end
    if (fromChildren.length > toChildren.length) {
      for (let i = fromChildren.length - 1; i >= toChildren.length; i--) {
        patches.push({
          op: 'remove',
          path: path + '/' + i
        });
      }
    }
  }

  /**
   * Generate diff operations for objects
   * @param from - The source object
   * @param to - The target object
   * @param path - The current path
   * @param patches - Array to accumulate patch operations
   * @param caseSensitive - Whether to perform case-sensitive comparison
   */
  private static generateObjectDiff(
    from: cJSON,
    to: cJSON,
    path: string,
    patches: PatchOperation[],
    caseSensitive: boolean
  ): void {
    const fromKeys = new Set<string>();
    const toKeys = new Set<string>();

    // Collect keys from "from" object
    let child = from.child;
    while (child !== null) {
      if (child.string !== null) {
        fromKeys.add(child.string);
      }
      child = child.next;
    }

    // Collect keys from "to" object
    child = to.child;
    while (child !== null) {
      if (child.string !== null) {
        toKeys.add(child.string);
      }
      child = child.next;
    }

    // Check for removed keys
    for (const key of fromKeys) {
      if (!toKeys.has(key)) {
        patches.push({
          op: 'remove',
          path: path + '/' + this.escapeToken(key)
        });
      }
    }

    // Check for added or modified keys
    for (const key of toKeys) {
      const childPath = path + '/' + this.escapeToken(key);
      const fromChild = ObjectOperations.getItem(from, key, caseSensitive);
      const toChild = ObjectOperations.getItem(to, key, caseSensitive);

      if (fromChild === null && toChild !== null) {
        // Key added
        patches.push({
          op: 'add',
          path: childPath,
          value: this.nodeToValue(toChild)
        });
      } else if (fromChild !== null && toChild !== null) {
        // Key exists in both - check if different
        if (!this.compareNodes(fromChild, toChild, caseSensitive)) {
          this.generateDiff(fromChild, toChild, childPath, patches, caseSensitive);
        }
      }
    }
  }

  /**
   * Convert a cJSON node to a JavaScript value
   * @param node - The node to convert
   * @returns The JavaScript value
   */
  private static nodeToValue(node: cJSON): any {
    if (node.isNull()) {
      return null;
    }

    if (node.isBool()) {
      return node.valueBoolean;
    }

    if (node.isNumber()) {
      return node.valueNumber;
    }

    if (node.isString() || node.isRaw()) {
      return node.valueString;
    }

    if (node.isArray()) {
      const arr: any[] = [];
      let child = node.child;
      while (child !== null) {
        arr.push(this.nodeToValue(child));
        child = child.next;
      }
      return arr;
    }

    if (node.isObject()) {
      const obj: any = {};
      let child = node.child;
      while (child !== null) {
        if (child.string !== null) {
          obj[child.string] = this.nodeToValue(child);
        }
        child = child.next;
      }
      return obj;
    }

    return null;
  }

  /**
   * Escape a JSON Pointer token
   * Handles ~ (becomes ~0) and / (becomes ~1)
   * @param token - The token to escape
   * @returns The escaped token
   */
  private static escapeToken(token: string): string {
    // RFC 6901: ~ must be replaced before /
    let result = token.replace(/~/g, '~0');
    result = result.replace(/\//g, '~1');
    return result;
  }

  /**
   * Parse a JavaScript value into a cJSON node
   * @param value - The value to parse
   * @returns A cJSON node, or null if parsing fails
   */
  private static parseValue(value: any): cJSON | null {
    if (value === null || value === undefined) {
      return null;
    }

    // If it's already a cJSON node, duplicate it
    if (value instanceof cJSON) {
      return MemoryOperations.duplicate(value, true);
    }

    // Convert to JSON string and parse
    try {
      const jsonString = JSON.stringify(value);
      const result = Parser.parse(jsonString);
      if (result.error || result.value === null) {
        return null;
      }
      return result.value;
    } catch (e) {
      return null;
    }
  }

  /**
   * Compare two cJSON nodes for equality
   * @param a - First node
   * @param b - Second node
   * @param caseSensitive - Whether to perform case-sensitive comparison
   * @returns true if nodes are equal, false otherwise
   */
  private static compareNodes(a: cJSON, b: cJSON, caseSensitive: boolean): boolean {
    // Check type equality
    if (a.type !== b.type) {
      return false;
    }

    // Compare based on type
    if (a.isNull()) {
      return true;
    }

    if (a.isBool()) {
      return a.valueBoolean === b.valueBoolean;
    }

    if (a.isNumber()) {
      return a.valueNumber === b.valueNumber;
    }

    if (a.isString() || a.isRaw()) {
      return a.valueString === b.valueString;
    }

    if (a.isArray()) {
      // Compare array elements
      let childA = a.child;
      let childB = b.child;

      while (childA !== null && childB !== null) {
        if (!this.compareNodes(childA, childB, caseSensitive)) {
          return false;
        }
        childA = childA.next;
        childB = childB.next;
      }

      // Both should be null (same length)
      return childA === null && childB === null;
    }

    if (a.isObject()) {
      // Compare object properties
      // First check if they have the same number of properties
      let countA = 0;
      let countB = 0;
      let child = a.child;
      while (child !== null) {
        countA++;
        child = child.next;
      }
      child = b.child;
      while (child !== null) {
        countB++;
        child = child.next;
      }

      if (countA !== countB) {
        return false;
      }

      // Check that all properties in A exist in B with same values
      let childA = a.child;
      while (childA !== null) {
        if (childA.string === null) {
          return false;
        }

        const childB = ObjectOperations.getItem(b, childA.string, caseSensitive);
        if (childB === null) {
          return false;
        }

        if (!this.compareNodes(childA, childB, caseSensitive)) {
          return false;
        }

        childA = childA.next;
      }

      return true;
    }

    return false;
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
    if (index.toString() !== token) {
      return -1;
    }

    return index;
  }

  /**
   * Unescape a JSON Pointer token
   * Handles ~0 (represents ~) and ~1 (represents /)
   * @param token - The escaped token
   * @returns The unescaped token
   */
  private static unescapeToken(token: string): string {
    // RFC 6901: ~1 must be replaced before ~0
    let result = token.replace(/~1/g, '/');
    result = result.replace(/~0/g, '~');
    return result;
  }
}
