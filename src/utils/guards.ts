import { cJSON } from '../core/cJSON';
import { cJSONType } from '../core/types';

/**
 * Type guard to check if a node is invalid
 * @param node - The cJSON node to check
 * @returns True if the node is invalid
 */
export function isInvalidNode(node: cJSON | null): node is cJSON & { type: cJSONType.Invalid } {
  return node !== null && node.isInvalid();
}

/**
 * Type guard to check if a node is a boolean (true or false)
 * @param node - The cJSON node to check
 * @returns True if the node is a boolean
 */
export function isBoolNode(node: cJSON | null): node is cJSON & { type: cJSONType.True | cJSONType.False; valueBoolean: boolean } {
  return node !== null && node.isBool();
}

/**
 * Type guard to check if a node is true
 * @param node - The cJSON node to check
 * @returns True if the node is true
 */
export function isTrueNode(node: cJSON | null): node is cJSON & { type: cJSONType.True; valueBoolean: true } {
  return node !== null && node.isTrue();
}

/**
 * Type guard to check if a node is false
 * @param node - The cJSON node to check
 * @returns True if the node is false
 */
export function isFalseNode(node: cJSON | null): node is cJSON & { type: cJSONType.False; valueBoolean: false } {
  return node !== null && node.isFalse();
}

/**
 * Type guard to check if a node is null
 * @param node - The cJSON node to check
 * @returns True if the node is null
 */
export function isNullNode(node: cJSON | null): node is cJSON & { type: cJSONType.Null } {
  return node !== null && node.isNull();
}

/**
 * Type guard to check if a node is a number
 * @param node - The cJSON node to check
 * @returns True if the node is a number
 */
export function isNumberNode(node: cJSON | null): node is cJSON & { type: cJSONType.Number; valueNumber: number } {
  return node !== null && node.isNumber();
}

/**
 * Type guard to check if a node is a string
 * @param node - The cJSON node to check
 * @returns True if the node is a string
 */
export function isStringNode(node: cJSON | null): node is cJSON & { type: cJSONType.String; valueString: string } {
  return node !== null && node.isString();
}

/**
 * Type guard to check if a node is an array
 * @param node - The cJSON node to check
 * @returns True if the node is an array
 */
export function isArrayNode(node: cJSON | null): node is cJSON & { type: cJSONType.Array; child: cJSON | null } {
  return node !== null && node.isArray();
}

/**
 * Type guard to check if a node is an object
 * @param node - The cJSON node to check
 * @returns True if the node is an object
 */
export function isObjectNode(node: cJSON | null): node is cJSON & { type: cJSONType.Object; child: cJSON | null } {
  return node !== null && node.isObject();
}

/**
 * Type guard to check if a node is raw JSON
 * @param node - The cJSON node to check
 * @returns True if the node is raw JSON
 */
export function isRawNode(node: cJSON | null): node is cJSON & { type: cJSONType.Raw; valueString: string } {
  return node !== null && node.isRaw();
}

/**
 * Type assertion function to assert a node is a boolean
 * @param node - The cJSON node to assert
 * @throws Error if the node is not a boolean
 * @returns The node as a boolean node
 */
export function assertBoolNode(node: cJSON | null): asserts node is cJSON & { type: cJSONType.True | cJSONType.False; valueBoolean: boolean } {
  if (!isBoolNode(node)) {
    throw new Error('Expected boolean node');
  }
}

/**
 * Type assertion function to assert a node is a number
 * @param node - The cJSON node to assert
 * @throws Error if the node is not a number
 * @returns The node as a number node
 */
export function assertNumberNode(node: cJSON | null): asserts node is cJSON & { type: cJSONType.Number; valueNumber: number } {
  if (!isNumberNode(node)) {
    throw new Error('Expected number node');
  }
}

/**
 * Type assertion function to assert a node is a string
 * @param node - The cJSON node to assert
 * @throws Error if the node is not a string
 * @returns The node as a string node
 */
export function assertStringNode(node: cJSON | null): asserts node is cJSON & { type: cJSONType.String; valueString: string } {
  if (!isStringNode(node)) {
    throw new Error('Expected string node');
  }
}

/**
 * Type assertion function to assert a node is an array
 * @param node - The cJSON node to assert
 * @throws Error if the node is not an array
 * @returns The node as an array node
 */
export function assertArrayNode(node: cJSON | null): asserts node is cJSON & { type: cJSONType.Array; child: cJSON | null } {
  if (!isArrayNode(node)) {
    throw new Error('Expected array node');
  }
}

/**
 * Type assertion function to assert a node is an object
 * @param node - The cJSON node to assert
 * @throws Error if the node is not an object
 * @returns The node as an object node
 */
export function assertObjectNode(node: cJSON | null): asserts node is cJSON & { type: cJSONType.Object; child: cJSON | null } {
  if (!isObjectNode(node)) {
    throw new Error('Expected object node');
  }
}

/**
 * Type assertion function to assert a node is not null
 * @param node - The cJSON node to assert
 * @throws Error if the node is null
 * @returns The node as a non-null cJSON node
 */
export function assertNotNull(node: cJSON | null): asserts node is cJSON {
  if (node === null) {
    throw new Error('Expected non-null node');
  }
}

/**
 * Type inference helper to narrow node type based on runtime check
 * @param node - The cJSON node to check
 * @returns An object with type predicates for each JSON type
 */
export function getNodeType(node: cJSON | null): {
  isInvalid: boolean;
  isBool: boolean;
  isTrue: boolean;
  isFalse: boolean;
  isNull: boolean;
  isNumber: boolean;
  isString: boolean;
  isArray: boolean;
  isObject: boolean;
  isRaw: boolean;
} {
  if (node === null) {
    return {
      isInvalid: false,
      isBool: false,
      isTrue: false,
      isFalse: false,
      isNull: false,
      isNumber: false,
      isString: false,
      isArray: false,
      isObject: false,
      isRaw: false,
    };
  }

  return {
    isInvalid: node.isInvalid(),
    isBool: node.isBool(),
    isTrue: node.isTrue(),
    isFalse: node.isFalse(),
    isNull: node.isNull(),
    isNumber: node.isNumber(),
    isString: node.isString(),
    isArray: node.isArray(),
    isObject: node.isObject(),
    isRaw: node.isRaw(),
  };
}

/**
 * Generic type-safe value extractor
 * Extracts the value from a cJSON node with proper type inference
 */
export type ExtractValue<T extends cJSON> = 
  T extends cJSON & { type: cJSONType.True | cJSONType.False; valueBoolean: boolean } ? boolean :
  T extends cJSON & { type: cJSONType.Number; valueNumber: number } ? number :
  T extends cJSON & { type: cJSONType.String; valueString: string } ? string :
  T extends cJSON & { type: cJSONType.Null } ? null :
  T extends cJSON & { type: cJSONType.Array; child: cJSON | null } ? cJSON | null :
  T extends cJSON & { type: cJSONType.Object; child: cJSON | null } ? cJSON | null :
  T extends cJSON & { type: cJSONType.Raw; valueString: string } ? string :
  unknown;

/**
 * Type-safe value getter with automatic type narrowing
 * @param node - The cJSON node to get value from
 * @returns The value with proper type, or undefined if node is null or type doesn't match
 */
export function getValue(node: cJSON | null): boolean | number | string | null | undefined {
  if (node === null) {
    return undefined;
  }

  if (isBoolNode(node)) {
    return node.valueBoolean;
  }
  
  if (isNumberNode(node)) {
    return node.valueNumber;
  }
  
  if (isStringNode(node)) {
    return node.valueString;
  }
  
  if (isRawNode(node)) {
    return node.valueString;
  }
  
  if (isNullNode(node)) {
    return null;
  }

  return undefined;
}

/**
 * Type-safe boolean value getter
 * @param node - The cJSON node to get value from
 * @returns The boolean value, or undefined if node is not a boolean
 */
export function getBoolValue(node: cJSON | null): boolean | undefined {
  if (isBoolNode(node)) {
    return node.valueBoolean;
  }
  return undefined;
}

/**
 * Type-safe number value getter
 * @param node - The cJSON node to get value from
 * @returns The number value, or undefined if node is not a number
 */
export function getNumberValue(node: cJSON | null): number | undefined {
  if (isNumberNode(node)) {
    return node.valueNumber;
  }
  return undefined;
}

/**
 * Type-safe string value getter
 * @param node - The cJSON node to get value from
 * @returns The string value, or undefined if node is not a string
 */
export function getStringValue(node: cJSON | null): string | undefined {
  if (isStringNode(node)) {
    return node.valueString;
  }
  return undefined;
}

/**
 * Type-safe array children getter
 * @param node - The cJSON node to get children from
 * @returns The first child node, or undefined if node is not an array
 */
export function getArrayChildren(node: cJSON | null): cJSON | null | undefined {
  if (isArrayNode(node)) {
    return node.child;
  }
  return undefined;
}

/**
 * Type-safe object children getter
 * @param node - The cJSON node to get children from
 * @returns The first child node, or undefined if node is not an object
 */
export function getObjectChildren(node: cJSON | null): cJSON | null | undefined {
  if (isObjectNode(node)) {
    return node.child;
  }
  return undefined;
}

/**
 * Generic type-safe node creator with type inference
 * Creates a cJSON node with proper type based on the value type
 */
export type CreateNodeType<T> = 
  T extends boolean ? cJSON & { type: cJSONType.True | cJSONType.False; valueBoolean: boolean } :
  T extends number ? cJSON & { type: cJSONType.Number; valueNumber: number } :
  T extends string ? cJSON & { type: cJSONType.String; valueString: string } :
  T extends null ? cJSON & { type: cJSONType.Null } :
  cJSON;

/**
 * Type-safe iterator for array nodes
 * Iterates over all items in an array with proper type checking
 * @param node - The array node to iterate
 * @yields Each child node in the array
 */
export function* iterateArray(node: cJSON | null): Generator<cJSON, void, undefined> {
  if (!isArrayNode(node)) {
    return;
  }

  let current = node.child;
  while (current !== null) {
    yield current;
    current = current.next;
  }
}

/**
 * Type-safe iterator for object nodes
 * Iterates over all properties in an object with proper type checking
 * @param node - The object node to iterate
 * @yields Each child node in the object with its key
 */
export function* iterateObject(node: cJSON | null): Generator<{ key: string; value: cJSON }, void, undefined> {
  if (!isObjectNode(node)) {
    return;
  }

  let current = node.child;
  while (current !== null) {
    if (current.string !== null) {
      yield { key: current.string, value: current };
    }
    current = current.next;
  }
}

/**
 * Type-safe array to native array converter
 * Converts a cJSON array to a native JavaScript array with type inference
 * @param node - The array node to convert
 * @param mapper - Optional mapper function to transform each element
 * @returns Native array of values, or undefined if node is not an array
 */
export function toNativeArray<T = any>(
  node: cJSON | null,
  mapper?: (item: cJSON) => T
): T[] | undefined {
  if (!isArrayNode(node)) {
    return undefined;
  }

  const result: T[] = [];
  for (const item of iterateArray(node)) {
    if (mapper) {
      result.push(mapper(item));
    } else {
      const value = getValue(item);
      result.push(value as T);
    }
  }
  return result;
}

/**
 * Type-safe object to native object converter
 * Converts a cJSON object to a native JavaScript object with type inference
 * @param node - The object node to convert
 * @param mapper - Optional mapper function to transform each value
 * @returns Native object, or undefined if node is not an object
 */
export function toNativeObject<T = any>(
  node: cJSON | null,
  mapper?: (item: cJSON) => T
): Record<string, T> | undefined {
  if (!isObjectNode(node)) {
    return undefined;
  }

  const result: Record<string, T> = {};
  for (const { key, value } of iterateObject(node)) {
    if (mapper) {
      result[key] = mapper(value);
    } else {
      const val = getValue(value);
      result[key] = val as T;
    }
  }
  return result;
}

/**
 * Type-safe deep value extractor
 * Recursively converts a cJSON tree to native JavaScript values
 * @param node - The cJSON node to convert
 * @returns Native JavaScript value (object, array, string, number, boolean, or null)
 */
export function toNativeValue(node: cJSON | null): any {
  if (node === null) {
    return null;
  }

  if (isNullNode(node)) {
    return null;
  }

  if (isBoolNode(node)) {
    return node.valueBoolean;
  }

  if (isNumberNode(node)) {
    return node.valueNumber;
  }

  if (isStringNode(node)) {
    return node.valueString;
  }

  if (isRawNode(node)) {
    return node.valueString;
  }

  if (isArrayNode(node)) {
    return toNativeArray(node, toNativeValue);
  }

  if (isObjectNode(node)) {
    return toNativeObject(node, toNativeValue);
  }

  return undefined;
}
