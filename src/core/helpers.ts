import { cJSON } from './cJSON';
import { cJSONType } from './types';
import { ObjectOperations } from './object';
import { MemoryOperations } from './memory';

/**
 * Helper functions for creating cJSON nodes
 * Provides convenient factory functions for creating JSON values
 */

/**
 * Create a null node
 * @returns A new cJSON node of type Null
 */
export function createNull(): cJSON {
  return new cJSON(cJSONType.Null);
}

/**
 * Create a true node
 * @returns A new cJSON node of type True
 */
export function createTrue(): cJSON {
  return new cJSON(cJSONType.True);
}

/**
 * Create a false node
 * @returns A new cJSON node of type False
 */
export function createFalse(): cJSON {
  return new cJSON(cJSONType.False);
}

/**
 * Create a boolean node
 * @param value - The boolean value
 * @returns A new cJSON node of type True or False
 */
export function createBool(value: boolean): cJSON {
  return value ? createTrue() : createFalse();
}

/**
 * Create a number node
 * @param value - The numeric value
 * @returns A new cJSON node of type Number, or null if value is invalid
 */
export function createNumber(value: number): cJSON | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  const item = new cJSON(cJSONType.Number);
  item.valueNumber = value;
  return item;
}

/**
 * Create a string node
 * @param value - The string value
 * @returns A new cJSON node of type String, or null if value is null
 */
export function createString(value: string | null): cJSON | null {
  if (value === null) {
    return null;
  }

  const item = new cJSON(cJSONType.String);
  item.valueString = value;
  return item;
}

/**
 * Create a raw JSON node
 * Raw nodes contain pre-formatted JSON strings that are inserted as-is
 * @param value - The raw JSON string
 * @returns A new cJSON node of type Raw, or null if value is null
 */
export function createRaw(value: string | null): cJSON | null {
  if (value === null) {
    return null;
  }

  const item = new cJSON(cJSONType.Raw);
  item.valueString = value;
  return item;
}

/**
 * Create an empty array node
 * @returns A new cJSON node of type Array
 */
export function createArray(): cJSON {
  return new cJSON(cJSONType.Array);
}

/**
 * Create an empty object node
 * @returns A new cJSON node of type Object
 */
export function createObject(): cJSON {
  return new cJSON(cJSONType.Object);
}


/**
 * Create a string reference node
 * Reference nodes don't own their string value, so they won't be freed when deleted
 * @param value - The string value to reference
 * @returns A new cJSON node of type String with isReference flag set, or null if value is null
 */
export function createStringReference(value: string | null): cJSON | null {
  if (value === null) {
    return null;
  }

  const item = new cJSON(cJSONType.String);
  item.valueString = value;
  item.isReference = true;
  return item;
}

/**
 * Create an array reference node
 * Reference nodes don't own their child nodes, so children won't be freed when deleted
 * @param child - The child node to reference
 * @returns A new cJSON node of type Array with isReference flag set
 */
export function createArrayReference(child: cJSON | null): cJSON {
  const item = new cJSON(cJSONType.Array);
  item.child = child;
  item.isReference = true;
  return item;
}

/**
 * Create an object reference node
 * Reference nodes don't own their child nodes, so children won't be freed when deleted
 * @param child - The child node to reference
 * @returns A new cJSON node of type Object with isReference flag set
 */
export function createObjectReference(child: cJSON | null): cJSON {
  const item = new cJSON(cJSONType.Object);
  item.child = child;
  item.isReference = true;
  return item;
}


/**
 * Create an array from a native number array (integers)
 * @param numbers - Array of numbers to convert
 * @returns A new cJSON array node containing the numbers, or null if input is null
 */
export function createIntArray(numbers: number[] | null): cJSON | null {
  return createNumberArray(numbers);
}

/**
 * Create an array from a native number array (floats)
 * @param numbers - Array of numbers to convert
 * @returns A new cJSON array node containing the numbers, or null if input is null
 */
export function createFloatArray(numbers: number[] | null): cJSON | null {
  return createNumberArray(numbers);
}

/**
 * Create an array from a native number array (doubles)
 * @param numbers - Array of numbers to convert
 * @returns A new cJSON array node containing the numbers, or null if input is null
 */
export function createDoubleArray(numbers: number[] | null): cJSON | null {
  return createNumberArray(numbers);
}

/**
 * Helper function to create an array from a native number array
 * @param numbers - Array of numbers to convert
 * @returns A new cJSON array node containing the numbers, or null if input is null
 */
function createNumberArray(numbers: number[] | null): cJSON | null {
  if (numbers === null) {
    return null;
  }

  const array = createArray();
  let prev: cJSON | null = null;

  for (let i = 0; i < numbers.length; i++) {
    const num = numbers[i];
    if (num === undefined) {
      MemoryOperations.delete(array);
      return null;
    }
    const item = createNumber(num);
    if (item === null) {
      // If creation fails, we need to clean up and return null
      MemoryOperations.delete(array);
      return null;
    }

    if (array.child === null) {
      // First item
      array.child = item;
      item.prev = item; // Points to itself to mark as last
    } else if (prev !== null) {
      // Subsequent items
      prev.next = item;
      item.prev = prev;
      // Update the array's child.prev to point to the new last item
      if (array.child) {
        array.child.prev = item;
      }
    }

    prev = item;
  }

  return array;
}

/**
 * Create an array from a native string array
 * @param strings - Array of strings to convert
 * @returns A new cJSON array node containing the strings, or null if input is null
 */
export function createStringArray(strings: string[] | null): cJSON | null {
  if (strings === null) {
    return null;
  }

  const array = createArray();
  let prev: cJSON | null = null;

  for (let i = 0; i < strings.length; i++) {
    const str = strings[i];
    if (str === undefined) {
      MemoryOperations.delete(array);
      return null;
    }
    const item = createString(str);
    if (item === null) {
      // If creation fails, we need to clean up and return null
      MemoryOperations.delete(array);
      return null;
    }

    if (array.child === null) {
      // First item
      array.child = item;
      item.prev = item; // Points to itself to mark as last
    } else if (prev !== null) {
      // Subsequent items
      prev.next = item;
      item.prev = prev;
      // Update the array's child.prev to point to the new last item
      if (array.child) {
        array.child.prev = item;
      }
    }

    prev = item;
  }

  return array;
}

/**
 * Add a null value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @returns true if successful, false otherwise
 */
export function addNullToObject(object: cJSON | null, name: string): boolean {
  const item = createNull();
  return addItemToObject(object, name, item);
}

/**
 * Add a true value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @returns true if successful, false otherwise
 */
export function addTrueToObject(object: cJSON | null, name: string): boolean {
  const item = createTrue();
  return addItemToObject(object, name, item);
}

/**
 * Add a false value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @returns true if successful, false otherwise
 */
export function addFalseToObject(object: cJSON | null, name: string): boolean {
  const item = createFalse();
  return addItemToObject(object, name, item);
}

/**
 * Add a boolean value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @param value - The boolean value
 * @returns true if successful, false otherwise
 */
export function addBoolToObject(object: cJSON | null, name: string, value: boolean): boolean {
  const item = createBool(value);
  return addItemToObject(object, name, item);
}

/**
 * Add a number value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @param value - The numeric value
 * @returns true if successful, false otherwise
 */
export function addNumberToObject(object: cJSON | null, name: string, value: number): boolean {
  const item = createNumber(value);
  if (item === null) {
    return false;
  }
  return addItemToObject(object, name, item);
}

/**
 * Add a string value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @param value - The string value
 * @returns true if successful, false otherwise
 */
export function addStringToObject(object: cJSON | null, name: string, value: string): boolean {
  const item = createString(value);
  if (item === null) {
    return false;
  }
  return addItemToObject(object, name, item);
}

/**
 * Add a raw JSON value to an object
 * @param object - The object to add to
 * @param name - The property name
 * @param value - The raw JSON string
 * @returns true if successful, false otherwise
 */
export function addRawToObject(object: cJSON | null, name: string, value: string): boolean {
  const item = createRaw(value);
  if (item === null) {
    return false;
  }
  return addItemToObject(object, name, item);
}

/**
 * Add an array to an object
 * @param object - The object to add to
 * @param name - The property name
 * @returns The created array node, or null if failed
 */
export function addArrayToObject(object: cJSON | null, name: string): cJSON | null {
  const item = createArray();
  if (addItemToObject(object, name, item)) {
    return item;
  }
  return null;
}

/**
 * Add an object to an object
 * @param object - The object to add to
 * @param name - The property name
 * @returns The created object node, or null if failed
 */
export function addObjectToObject(object: cJSON | null, name: string): cJSON | null {
  const item = createObject();
  if (addItemToObject(object, name, item)) {
    return item;
  }
  return null;
}

/**
 * Helper function to add an item to an object
 * @param object - The object to add to
 * @param name - The property name
 * @param item - The item to add
 * @returns true if successful, false otherwise
 */
function addItemToObject(object: cJSON | null, name: string, item: cJSON | null): boolean {
  if (object === null || name === null || item === null) {
    return false;
  }

  return ObjectOperations.addItem(object, name, item);
}
