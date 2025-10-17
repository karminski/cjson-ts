import { cJSON } from './cJSON';

/**
 * Memory management operations for cJSON nodes
 * Handles node deletion, duplication, and lifecycle management
 */
export class MemoryOperations {
  /**
   * Recursively delete a cJSON node and all its children
   * Respects the isReference flag to avoid deleting referenced data
   * @param node - The node to delete
   */
  static delete(node: cJSON | null): void {
    if (node === null) {
      return;
    }

    let next: cJSON | null;
    let child = node.child;

    // Recursively delete all children if we own them
    if (!node.isReference) {
      while (child !== null) {
        next = child.next;
        this.delete(child);
        child = next;
      }
      // Clear child pointer and valueString since we own them
      node.child = null;
      node.valueString = null;
    } else {
      // If it's a reference, just clear the pointer without deleting children
      node.child = null;
      node.valueString = null;
    }

    if (!node.stringIsConst) {
      // Only clear if we own the string (key name)
      node.string = null;
    }

    // Clear all pointers
    node.next = null;
    node.prev = null;
    node.valueNumber = null;
    node.valueBoolean = null;
  }

  /**
   * Duplicate a cJSON node
   * @param item - The node to duplicate
   * @param recurse - If true, performs deep copy; if false, performs shallow copy
   * @returns A new cJSON node that is a copy of the original, or null if duplication fails
   */
  static duplicate(item: cJSON | null, recurse: boolean): cJSON | null {
    if (item === null) {
      return null;
    }

    // Create a new node with the same type
    const newItem = new cJSON(item.type);

    // Copy primitive values
    newItem.valueNumber = item.valueNumber;
    newItem.valueBoolean = item.valueBoolean;

    // Copy string value
    if (item.valueString !== null) {
      newItem.valueString = item.valueString;
    }

    // Copy key name (string)
    if (item.string !== null) {
      newItem.string = item.string;
    }

    // Copy flags
    newItem.isReference = item.isReference;
    newItem.stringIsConst = item.stringIsConst;

    // Handle children based on recurse flag
    if (!recurse) {
      // Shallow copy - just reference the same child
      newItem.child = item.child;
      newItem.isReference = true; // Mark as reference since we don't own the child
    } else {
      // Deep copy - recursively duplicate children
      if (item.child !== null && !item.isReference) {
        let child: cJSON | null = item.child;
        let prevNewChild: cJSON | null = null;

        while (child !== null) {
          const newChild = this.duplicate(child, true);
          
          if (newChild === null) {
            // Duplication failed, clean up and return null
            this.delete(newItem);
            return null;
          }

          if (prevNewChild !== null) {
            // Link to previous sibling
            prevNewChild.next = newChild;
            newChild.prev = prevNewChild;
          } else {
            // First child
            newItem.child = newChild;
            newChild.prev = newChild; // Mark as last initially
          }

          prevNewChild = newChild;
          child = child.next;
        }

        // Update the first child's prev to point to the last child
        if (newItem.child !== null && prevNewChild !== null) {
          newItem.child.prev = prevNewChild;
        }
      } else if (item.isReference) {
        // If the original is a reference, copy the reference
        newItem.child = item.child;
        newItem.isReference = true;
      }
    }

    return newItem;
  }

  /**
   * Detach a node from its parent
   * Updates the linked list pointers to remove the node from the tree
   * @param parent - The parent node
   * @param item - The item to detach
   * @returns The detached item, or null if failed
   */
  static detachFromParent(parent: cJSON | null, item: cJSON | null): cJSON | null {
    if (parent === null || item === null) {
      return null;
    }

    // Check if item is actually in the parent's child list
    if (item !== parent.child && item.prev === null) {
      // Item is not in the list (not first and has no prev)
      return null;
    }

    // Update the previous sibling's next pointer
    if (item !== parent.child) {
      // Not the first element
      if (item.prev !== null) {
        item.prev.next = item.next;
      }
    }

    // Update the next sibling's prev pointer
    if (item.next !== null) {
      // Not the last element
      item.next.prev = item.prev;
    }

    // Update parent's child pointer if this is the first element
    if (item === parent.child) {
      parent.child = item.next;
    } else if (item.next === null) {
      // This is the last element - update the parent's child.prev pointer
      if (parent.child !== null) {
        parent.child.prev = item.prev;
      }
    }

    // Clear the detached item's sibling pointers
    item.prev = null;
    item.next = null;

    return item;
  }
}
