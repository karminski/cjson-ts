import { cJSON } from './cJSON';
import { MemoryOperations } from './memory';

/**
 * Array operations for cJSON nodes
 * Provides methods to manipulate JSON arrays
 */
export class ArrayOperations {
  /**
   * Get the size of an array
   * @param array - The array node
   * @returns The number of elements in the array, or 0 if array is null
   */
  static getSize(array: cJSON | null): number {
    if (array === null) {
      return 0;
    }

    let child = array.child;
    let size = 0;

    while (child !== null) {
      size++;
      child = child.next;
    }

    return size;
  }

  /**
   * Get an item from an array by index
   * @param array - The array node
   * @param index - The zero-based index of the item
   * @returns The item at the specified index, or null if not found or index is negative
   */
  static getItem(array: cJSON | null, index: number): cJSON | null {
    if (array === null || index < 0) {
      return null;
    }

    let currentChild = array.child;
    
    while (currentChild !== null && index > 0) {
      index--;
      currentChild = currentChild.next;
    }

    return currentChild;
  }

  /**
   * Add an item to the end of an array
   * @param array - The array node
   * @param item - The item to add
   * @returns true if successful, false otherwise
   */
  static addItem(array: cJSON | null, item: cJSON | null): boolean {
    if (item === null || array === null || array === item) {
      return false;
    }

    let child = array.child;

    // To find the last item in array quickly, we use prev in array
    if (child === null) {
      // List is empty, start new one
      array.child = item;
      item.prev = item; // Points to itself to mark as last
      item.next = null;
    } else {
      // Append to the end
      if (child.prev && array.child) {
        // Link the current last item to the new item
        child.prev.next = item;
        item.prev = child.prev;
        item.next = null;
        // Update the array's child.prev to point to the new last item
        array.child.prev = item;
      }
    }

    return true;
  }

  /**
   * Insert an item at a specific position in an array
   * @param array - The array node
   * @param index - The position to insert at (0-based)
   * @param newItem - The item to insert
   * @returns true if successful, false otherwise
   */
  static insertItem(array: cJSON | null, index: number, newItem: cJSON | null): boolean {
    if (index < 0 || newItem === null || array === null) {
      return false;
    }

    const afterInserted = this.getItem(array, index);
    
    if (afterInserted === null) {
      // Index is beyond array length, append to end
      return this.addItem(array, newItem);
    }

    // Check for corrupted array item
    if (afterInserted !== array.child && afterInserted.prev === null) {
      return false;
    }

    newItem.next = afterInserted;
    newItem.prev = afterInserted.prev;
    afterInserted.prev = newItem;

    if (afterInserted === array.child) {
      // Inserting at the beginning
      array.child = newItem;
    } else {
      // Inserting in the middle
      if (newItem.prev) {
        newItem.prev.next = newItem;
      }
    }

    return true;
  }

  /**
   * Replace an item in an array at a specific index
   * @param array - The array node
   * @param index - The index of the item to replace
   * @param newItem - The new item
   * @returns true if successful, false otherwise
   */
  static replaceItem(array: cJSON | null, index: number, newItem: cJSON | null): boolean {
    if (index < 0 || array === null || newItem === null) {
      return false;
    }

    const item = this.getItem(array, index);
    
    if (item === null) {
      return false;
    }

    return this.replaceItemViaPointer(array, item, newItem);
  }

  /**
   * Replace an item via direct pointer
   * @param parent - The parent array node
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
        // Single item array
        replacement.prev = replacement;
      }
      parent.child = replacement;
    } else {
      // Update previous item's next pointer
      if (replacement.prev !== null) {
        replacement.prev.next = replacement;
      }
      // If this was the last item, update the array's child.prev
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
   * Detach an item from an array via pointer
   * The item is removed from the array but not deleted
   * @param parent - The parent array node
   * @param item - The item to detach
   * @returns The detached item, or null if failed
   */
  static detachItemViaPointer(parent: cJSON | null, item: cJSON | null): cJSON | null {
    return MemoryOperations.detachFromParent(parent, item);
  }

  /**
   * Detach an item from an array by index
   * The item is removed from the array but not deleted
   * @param array - The array node
   * @param index - The index of the item to detach
   * @returns The detached item, or null if not found
   */
  static detachItem(array: cJSON | null, index: number): cJSON | null {
    if (index < 0) {
      return null;
    }

    const item = this.getItem(array, index);
    return this.detachItemViaPointer(array, item);
  }

  /**
   * Delete an item from an array by index
   * The item is removed and deleted (memory freed)
   * @param array - The array node
   * @param index - The index of the item to delete
   */
  static deleteItem(array: cJSON | null, index: number): void {
    const detached = this.detachItem(array, index);
    
    if (detached !== null) {
      // Delete the detached node and all its children
      MemoryOperations.delete(detached);
    }
  }
}
