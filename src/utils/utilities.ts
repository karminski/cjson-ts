import { cJSON } from '../core/cJSON';
import { cJSONType } from '../core/types';

/**
 * Utility functions for cJSON operations
 * Includes comparison, sorting, minification, and pointer finding
 */

/**
 * Securely compare two floating-point numbers
 * Uses epsilon comparison to handle floating-point precision issues
 */
function compareDouble(a: number, b: number): boolean {
  const maxVal = Math.abs(a) > Math.abs(b) ? Math.abs(a) : Math.abs(b);
  return Math.abs(a - b) <= maxVal * Number.EPSILON;
}

/**
 * Compare two strings with optional case sensitivity
 * @param str1 - First string to compare
 * @param str2 - Second string to compare
 * @param caseSensitive - Whether comparison should be case sensitive
 * @returns 0 if equal, negative if str1 < str2, positive if str1 > str2
 */
function compareStrings(
  str1: string | null,
  str2: string | null,
  caseSensitive: boolean
): number {
  // NULL pointers are not considered equal
  if (str1 === null || str2 === null) {
    if (str1 === str2) return 0;
    return str1 === null ? -1 : 1;
  }

  // Same reference
  if (str1 === str2) {
    return 0;
  }

  if (caseSensitive) {
    return str1.localeCompare(str2);
  }

  // Case insensitive comparison
  const lower1 = str1.toLowerCase();
  const lower2 = str2.toLowerCase();
  return lower1.localeCompare(lower2);
}

/**
 * Recursively compare two cJSON items for equality
 * @param a - First cJSON node to compare
 * @param b - Second cJSON node to compare
 * @param caseSensitive - Whether object key comparison should be case sensitive (default: true)
 * @returns true if the nodes are equal, false otherwise
 */
export function compare(
  a: cJSON | null,
  b: cJSON | null,
  caseSensitive: boolean = true
): boolean {
  // NULL or invalid nodes
  if (a === null || b === null) {
    return a === b;
  }

  // Type mismatch (mask to get base type, ignoring flags)
  if ((a.type & 0xFF) !== (b.type & 0xFF)) {
    return false;
  }

  // Compare based on type
  switch (a.type & 0xFF) {
    case cJSONType.Number:
      // Compare both integer and double values
      if (a.valueNumber === null || b.valueNumber === null) {
        return a.valueNumber === b.valueNumber;
      }
      return compareDouble(a.valueNumber, b.valueNumber);

    case cJSONType.String:
    case cJSONType.Raw:
      // String comparison (always case sensitive for values)
      if (a.valueString === null || b.valueString === null) {
        return a.valueString === b.valueString;
      }
      return a.valueString === b.valueString;

    case cJSONType.Array: {
      // Compare array elements in order
      let childA = a.child;
      let childB = b.child;

      while (childA !== null && childB !== null) {
        if (!compare(childA, childB, caseSensitive)) {
          return false;
        }
        childA = childA.next;
        childB = childB.next;
      }

      // Array size mismatch (one has more elements)
      return childA === null && childB === null;
    }

    case cJSONType.Object: {
      // Sort objects before comparison to handle different key orders
      // We need to sort without modifying the original objects
      // Create temporary wrapper objects for sorting
      const wrapperA = new cJSON(cJSONType.Object);
      const wrapperB = new cJSON(cJSONType.Object);
      
      // Copy child references
      wrapperA.child = a.child;
      wrapperB.child = b.child;
      
      // Sort the children
      sortObject(wrapperA, caseSensitive);
      sortObject(wrapperB, caseSensitive);

      let childA = wrapperA.child;
      let childB = wrapperB.child;

      while (childA !== null && childB !== null) {
        // Compare object keys
        if (compareStrings(childA.string, childB.string, caseSensitive) !== 0) {
          // Key mismatch
          return false;
        }

        // Compare values
        if (!compare(childA, childB, caseSensitive)) {
          return false;
        }

        childA = childA.next;
        childB = childB.next;
      }

      // Object size mismatch (one has more properties)
      return childA === null && childB === null;
    }

    case cJSONType.True:
    case cJSONType.False:
    case cJSONType.Null:
      // These types are equal if their types match
      return true;

    default:
      return false;
  }
}

/**
 * Sort a linked list of cJSON nodes using merge sort
 * @param list - Head of the linked list to sort
 * @param caseSensitive - Whether string comparison should be case sensitive
 * @returns Sorted linked list head
 */
function sortList(list: cJSON | null, caseSensitive: boolean): cJSON | null {
  if (list === null || list.next === null) {
    // Empty or single element is already sorted
    return list;
  }

  // Check if already sorted
  let current: cJSON | null = list;
  let isSorted = true;
  while (current !== null && current.next !== null) {
    const currentStr = current.string ?? '';
    const nextStr = current.next.string ?? '';
    if (compareStrings(currentStr, nextStr, caseSensitive) > 0) {
      isSorted = false;
      break;
    }
    current = current.next;
  }

  if (isSorted) {
    // Leave sorted lists unmodified
    return list;
  }

  // Find the middle using slow/fast pointer technique
  let slow: cJSON | null = list;
  let fast: cJSON | null = list;
  current = list;

  while (current !== null) {
    fast = fast?.next ?? null;
    current = current.next;
    if (current !== null) {
      current = current.next;
    }
  }

  // Split the list into two halves
  let second: cJSON | null = slow?.next ?? null;
  if (slow !== null && slow.next !== null) {
    slow.next.prev = null;
    slow.next = null;
  }

  // Recursively sort both halves
  let first: cJSON | null = sortList(list, caseSensitive);
  second = sortList(second, caseSensitive);

  // Merge the sorted halves
  let result: cJSON | null = null;
  let resultTail: cJSON | null = null;

  while (first !== null && second !== null) {
    let smaller: cJSON;
    
    const firstStr = first.string ?? '';
    const secondStr = second.string ?? '';
    if (compareStrings(firstStr, secondStr, caseSensitive) < 0) {
      smaller = first;
      first = first.next;
    } else {
      smaller = second;
      second = second.next;
    }

    if (result === null) {
      // Start merged list
      result = smaller;
      resultTail = smaller;
    } else {
      // Add to merged list
      resultTail!.next = smaller;
      smaller.prev = resultTail;
      resultTail = smaller;
    }
  }

  // Append remaining elements
  if (first !== null) {
    if (result === null) {
      return first;
    }
    resultTail!.next = first;
    first.prev = resultTail;
  }

  if (second !== null) {
    if (result === null) {
      return second;
    }
    resultTail!.next = second;
    second.prev = resultTail;
  }

  return result;
}

/**
 * Sort the members of an object into alphabetical order by key name
 * Modifies the object in place
 * @param object - The cJSON object to sort
 * @param caseSensitive - Whether sorting should be case sensitive (default: true)
 */
export function sortObject(object: cJSON | null, caseSensitive: boolean = true): void {
  if (object === null || !object.isObject()) {
    return;
  }

  object.child = sortList(object.child, caseSensitive);
}

/**
 * Minify a JSON string by removing all whitespace characters
 * Preserves strings and their contents (including whitespace within strings)
 * @param json - The JSON string to minify
 * @returns Minified JSON string
 */
export function minify(json: string): string {
  if (!json) {
    return json;
  }

  const result: string[] = [];
  let i = 0;
  const len = json.length;

  while (i < len) {
    const char = json.charAt(i);

    switch (char) {
      case ' ':
      case '\t':
      case '\r':
      case '\n':
        // Skip whitespace
        i++;
        break;

      case '/':
        // Handle comments (though not standard JSON)
        if (i + 1 < len && json.charAt(i + 1) === '/') {
          // Skip single-line comment
          i += 2;
          while (i < len && json.charAt(i) !== '\n') {
            i++;
          }
        } else if (i + 1 < len && json.charAt(i + 1) === '*') {
          // Skip multi-line comment
          i += 2;
          while (i + 1 < len && !(json.charAt(i) === '*' && json.charAt(i + 1) === '/')) {
            i++;
          }
          i += 2; // Skip closing */
        } else {
          result.push(char);
          i++;
        }
        break;

      case '"': {
        // Copy string including quotes and handle escapes
        result.push(char);
        i++;

        while (i < len) {
          const strChar = json.charAt(i);
          result.push(strChar);

          if (strChar === '"') {
            // End of string
            i++;
            break;
          } else if (strChar === '\\' && i + 1 < len) {
            // Escape sequence - copy next character too
            i++;
            result.push(json.charAt(i));
            i++;
          } else {
            i++;
          }
        }
        break;
      }

      default:
        // Copy all other characters
        result.push(char);
        i++;
    }
  }

  return result.join('');
}

/**
 * Encode a string as a JSON Pointer token
 * Escapes '~' as '~0' and '/' as '~1'
 */
function encodePointerToken(token: string): string {
  return token.replace(/~/g, '~0').replace(/\//g, '~1');
}



/**
 * Find the JSON Pointer path from an object to a target node
 * @param object - The root object to search from
 * @param target - The target node to find
 * @returns JSON Pointer string, or null if target not found
 */
export function findPointerFromObjectTo(
  object: cJSON | null,
  target: cJSON | null
): string | null {
  if (object === null || target === null) {
    return null;
  }

  // Found the target
  if (object === target) {
    return '';
  }

  // Recursively search all children
  let childIndex = 0;
  let currentChild = object.child;

  while (currentChild !== null) {
    const targetPointer = findPointerFromObjectTo(currentChild, target);

    if (targetPointer !== null) {
      // Found in this child - build the path
      if (object.isArray()) {
        // Array: use numeric index
        return `/${childIndex}${targetPointer}`;
      } else if (object.isObject()) {
        // Object: use encoded key name
        if (currentChild.string === null) {
          return null;
        }
        const encodedKey = encodePointerToken(currentChild.string);
        return `/${encodedKey}${targetPointer}`;
      }

      // Not an array or object, can't have children
      return null;
    }

    currentChild = currentChild.next;
    childIndex++;
  }

  // Not found in any child
  return null;
}
