import { cJSON } from './cJSON';
import { MemoryOperations } from './memory';

/**
 * Object operations for cJSON nodes
 * Provides methods to manipulate JSON objects
 */
export class ObjectOperations {
  /**
   * Get the size of an object (number of properties)
   * @param object - The object node
   * @returns The number of properties in the object, or 0 if object is null
   */
  static getSize(object: cJSON | null): number {
    if (object === null) {
      return 0;
    }

    let child = object.child;
    let size = 0;

    while (child !== null) {
      size++;
      child = child.next;
    }

    return size;
  }

  /**
   * Get an item from an object by key name
   * @param object - The object node
   * @param key - The key name to search for
   * @param caseSensitive - Whether to perform case-sensitive search (default: true)
   * @returns The item with the specified key, or null if not found
   */
  static getItem(object: cJSON | null, key: string, caseSensitive: boolean = true): cJSON | null {
    if (object === null || key === null) {
      return null;
    }

    let currentChild = object.child;

    if (caseSensitive) {
      while (currentChild !== null) {
        if (currentChild.string !== null && currentChild.string === key) {
          return currentChild;
        }
        currentChild = currentChild.next;
      }
    } else {
      const lowerKey = key.toLowerCase();
      while (currentChild !== null) {
        if (currentChild.string !== null && currentChild.string.toLowerCase() === lowerKey) {
          return currentChild;
        }
        currentChild = currentChild.next;
      }
    }

    return null;
  }

  /**
   * Check if an object has a property with the specified key
   * @param object - The object node
   * @param key - The key name to check
   * @returns true if the key exists, false otherwise
   */
  static hasItem(object: cJSON | null, key: string): boolean {
    return this.getItem(object, key, true) !== null;
  }

  /**
   * Add an item to an object with the specified key
   * @param object - The object node
   * @param key - The key name for the new property
   * @param item - The item to add
   * @returns true if successful, false otherwise
   */
  static addItem(object: cJSON | null, key: string, item: cJSON | null): boolean {
    if (item === null || object === null || key === null || object === item) {
      return false;
    }

    // Set the key name for the item
    if (item.string !== null && !item.stringIsConst) {
      // Clear existing string if not const
      item.string = null;
    }
    item.string = key;
    item.stringIsConst = false;

    // Add to the end of the object's child list
    let child = object.child;

    if (child === null) {
      // List is empty, start new one
      object.child = item;
      item.prev = item; // Points to itself to mark as last
      item.next = null;
    } else {
      // Append to the end
      if (child.prev && object.child) {
        // Link the current last item to the new item
        child.prev.next = item;
        item.prev = child.prev;
        item.next = null;
        // Update the object's child.prev to point to the new last item
        object.child.prev = item;
      }
    }

    return true;
  }

  /**
   * Replace an item in an object with the specified key
   * @param object - The object node
   * @param key - The key name of the property to replace
   * @param newItem - The new item
   * @param caseSensitive - Whether to perform case-sensitive search (default: true)
   * @returns true if successful, false otherwise
   */
  static replaceItem(
    object: cJSON | null,
    key: string,
    newItem: cJSON | null,
    caseSensitive: boolean = true
  ): boolean {
    if (object === null || key === null || newItem === null) {
      return false;
    }

    const item = this.getItem(object, key, caseSensitive);
    
    if (item === null) {
      return false;
    }

    // Set the key name for the new item
    if (newItem.string !== null && !newItem.stringIsConst) {
      newItem.string = null;
    }
    newItem.string = key;
    newItem.stringIsConst = false;

    return this.replaceItemViaPointer(object, item, newItem);
  }

  /**
   * Replace an item via direct pointer
   * @param parent - The parent object node
   * @param item - The item to replace
   * @param replacement - The replacement item
   * @returns true if successful, false otherwise
   */
  private static replaceItemViaPointer(
    parent: cJSON | null,
    item: cJSON | null,
    replacement: cJSON | null
  ): boolean {
    if (parent === null || parent.child === null || replacement === null || item === null) {
      return false;
    }

    if (replacement === item) {
      return true;
    }

    replacement.next = item.next;
    replacement.prev = item.prev;

    if (replacement.next !== null) {
      replacement.next.prev = replacement;
    }

    if (parent.child === item) {
      if (parent.child.prev === parent.child) {
        // Single item object
        replacement.prev = replacement;
      }
      parent.child = replacement;
    } else {
      // Update previous item's next pointer
      if (replacement.prev !== null) {
        replacement.prev.next = replacement;
      }
      // If this was the last item, update the object's child.prev
      if (replacement.next === null && parent.child) {
        parent.child.prev = replacement;
      }
    }

    // Clean up the old item
    item.next = null;
    item.prev = null;
    // Note: In TypeScript, we don't explicitly delete the item here
    // The caller is responsible for managing the old item's lifecycle

    return true;
  }

  /**
   * Detach an item from an object via pointer
   * The item is removed from the object but not deleted
   * @param parent - The parent object node
   * @param item - The item to detach
   * @returns The detached item, or null if failed
   */
  static detachItemViaPointer(parent: cJSON | null, item: cJSON | null): cJSON | null {
    return MemoryOperations.detachFromParent(parent, item);
  }

  /**
   * Detach an item from an object by key name
   * The item is removed from the object but not deleted
   * @param object - The object node
   * @param key - The key name of the property to detach
   * @param caseSensitive - Whether to perform case-sensitive search (default: true)
   * @returns The detached item, or null if not found
   */
  static detachItem(object: cJSON | null, key: string, caseSensitive: boolean = true): cJSON | null {
    if (object === null || key === null) {
      return null;
    }

    const item = this.getItem(object, key, caseSensitive);
    return this.detachItemViaPointer(object, item);
  }

  /**
   * Delete an item from an object by key name
   * The item is removed and deleted (memory freed)
   * @param object - The object node
   * @param key - The key name of the property to delete
   * @param caseSensitive - Whether to perform case-sensitive search (default: true)
   */
  static deleteItem(object: cJSON | null, key: string, caseSensitive: boolean = true): void {
    const detached = this.detachItem(object, key, caseSensitive);
    
    if (detached !== null) {
      // Delete the detached node and all its children
      MemoryOperations.delete(detached);
    }
  }
}
