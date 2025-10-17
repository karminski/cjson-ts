import { cJSON } from '../core/cJSON';
import { MemoryOperations } from '../core/memory';
import { ObjectOperations } from '../core/object';

/**
 * JSON Merge Patch (RFC 7386) implementation
 * Provides methods to apply and generate JSON Merge Patch operations
 * 
 * RFC 7386 defines a simpler patch format than JSON Patch (RFC 6902):
 * - Patches are JSON documents themselves
 * - null values indicate deletion
 * - Objects are recursively merged
 * - Arrays are replaced entirely (not merged)
 */
export class JSONMergePatch {
  /**
   * Apply a JSON Merge Patch to a target document
   * 
   * According to RFC 7386:
   * - If the patch is not an object, replace the target with the patch
   * - If the patch is an object:
   *   - For each key in the patch:
   *     - If the value is null, remove the key from the target
   *     - Otherwise, recursively merge the value
   * 
   * @param target - The target cJSON document to patch
   * @param patch - The merge patch to apply
   * @param caseSensitive - Whether to perform case-sensitive object key lookup (default: true)
   * @returns The patched document (may be a new root if target was replaced)
   */
  static apply(target: cJSON | null, patch: cJSON | null, caseSensitive: boolean = true): cJSON | null {
    if (patch === null) {
      return target;
    }

    // If patch is not an object, replace target entirely
    if (!patch.isObject()) {
      // Delete the old target if it exists
      if (target !== null) {
        MemoryOperations.delete(target);
      }
      // Return a deep copy of the patch
      return MemoryOperations.duplicate(patch, true);
    }

    // If target is null or not an object, replace it with an empty object
    if (target === null || !target.isObject()) {
      if (target !== null) {
        MemoryOperations.delete(target);
      }
      target = new cJSON(0x40); // Object type
    }

    // Recursively merge the patch into the target
    this.merge(target, patch, caseSensitive);

    return target;
  }

  /**
   * Recursively merge a patch object into a target object
   * 
   * @param target - The target object (must be an object)
   * @param patch - The patch object (must be an object)
   * @param caseSensitive - Whether to perform case-sensitive key lookup
   */
  private static merge(target: cJSON, patch: cJSON, caseSensitive: boolean): void {
    if (!target.isObject() || !patch.isObject()) {
      return;
    }

    // Iterate through all properties in the patch
    let patchChild = patch.child;
    while (patchChild !== null) {
      const key = patchChild.string;
      
      if (key === null) {
        patchChild = patchChild.next;
        continue;
      }

      // Check if the patch value is null (indicates deletion)
      if (patchChild.isNull()) {
        // Remove the property from the target if it exists
        ObjectOperations.deleteItem(target, key, caseSensitive);
      } else {
        // Get the existing value in the target
        const existingValue = ObjectOperations.getItem(target, key, caseSensitive);

        // If both patch value and existing value are objects, merge recursively
        if (existingValue !== null && existingValue.isObject() && patchChild.isObject()) {
          this.merge(existingValue, patchChild, caseSensitive);
        } else {
          // Otherwise, replace the value
          // If the patch value is an object, we need to process it to handle nested nulls
          if (patchChild.isObject()) {
            // Create an empty object and merge the patch into it
            const newValue = new cJSON(0x40); // Object type
            this.merge(newValue, patchChild, caseSensitive);
            
            if (existingValue !== null) {
              // Replace existing value
              ObjectOperations.replaceItem(target, key, newValue, caseSensitive);
              MemoryOperations.delete(existingValue);
            } else {
              // Add new value
              ObjectOperations.addItem(target, key, newValue);
            }
          } else {
            // For non-objects, just duplicate
            const newValue = MemoryOperations.duplicate(patchChild, true);
            
            if (newValue !== null) {
              if (existingValue !== null) {
                // Replace existing value
                ObjectOperations.replaceItem(target, key, newValue, caseSensitive);
                MemoryOperations.delete(existingValue);
              } else {
                // Add new value
                ObjectOperations.addItem(target, key, newValue);
              }
            }
          }
        }
      }

      patchChild = patchChild.next;
    }
  }

  /**
   * Generate a JSON Merge Patch representing the difference between two documents
   * 
   * The generated patch, when applied to the "from" document, will produce the "to" document.
   * 
   * @param from - The source document
   * @param to - The target document
   * @param caseSensitive - Whether to perform case-sensitive comparison (default: true)
   * @returns A cJSON node representing the merge patch, or null if generation fails
   */
  static generate(from: cJSON | null, to: cJSON | null, caseSensitive: boolean = true): cJSON | null {
    // If both are null, return null (no patch needed)
    if (from === null && to === null) {
      return null;
    }

    // If from is null, return a copy of to
    if (from === null && to !== null) {
      return MemoryOperations.duplicate(to, true);
    }

    // If to is null, we need to return null to replace from
    if (from !== null && to === null) {
      return new cJSON(0x04); // Null type
    }

    // If both are not objects, or different types, return a copy of to
    if (!from!.isObject() || !to!.isObject() || from!.type !== to!.type) {
      return MemoryOperations.duplicate(to!, true);
    }

    // Both are objects - generate a minimal merge patch
    const patch = new cJSON(0x40); // Object type

    // Collect all keys from both objects
    const fromKeys = new Set<string>();
    const toKeys = new Set<string>();

    let child = from!.child;
    while (child !== null) {
      if (child.string !== null) {
        fromKeys.add(child.string);
      }
      child = child.next;
    }

    child = to!.child;
    while (child !== null) {
      if (child.string !== null) {
        toKeys.add(child.string);
      }
      child = child.next;
    }

    // Check for removed keys (exist in from but not in to)
    for (const key of fromKeys) {
      if (!toKeys.has(key)) {
        // Add null to indicate deletion
        const nullNode = new cJSON(0x04); // Null type
        ObjectOperations.addItem(patch, key, nullNode);
      }
    }

    // Check for added or modified keys
    for (const key of toKeys) {
      const fromValue = ObjectOperations.getItem(from!, key, caseSensitive);
      const toValue = ObjectOperations.getItem(to!, key, caseSensitive);

      if (toValue === null) {
        continue;
      }

      if (fromValue === null) {
        // Key added - include the entire value
        const valueCopy = MemoryOperations.duplicate(toValue, true);
        if (valueCopy !== null) {
          ObjectOperations.addItem(patch, key, valueCopy);
        }
      } else {
        // Key exists in both - check if they're different
        if (!this.compareNodes(fromValue, toValue, caseSensitive)) {
          // If both are objects, recursively generate patch
          if (fromValue.isObject() && toValue.isObject()) {
            const subPatch = this.generate(fromValue, toValue, caseSensitive);
            if (subPatch !== null && !this.isEmptyObject(subPatch)) {
              ObjectOperations.addItem(patch, key, subPatch);
            }
          } else {
            // Different types or non-objects - include the new value
            const valueCopy = MemoryOperations.duplicate(toValue, true);
            if (valueCopy !== null) {
              ObjectOperations.addItem(patch, key, valueCopy);
            }
          }
        }
      }
    }

    return patch;
  }

  /**
   * Check if an object is empty (has no properties)
   * @param obj - The object to check
   * @returns true if the object has no properties, false otherwise
   */
  private static isEmptyObject(obj: cJSON): boolean {
    if (!obj.isObject()) {
      return false;
    }
    return obj.child === null;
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
}
