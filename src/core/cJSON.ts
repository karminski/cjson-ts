import { cJSONType } from './types';

/**
 * Core cJSON class representing a JSON node
 * Maintains a tree structure using linked lists for siblings and children
 */
export class cJSON {
  /** Node type (bit flags) */
  type: cJSONType;

  /** String value (for String and Raw types) */
  valueString: string | null = null;

  /** Number value (for Number type) */
  valueNumber: number | null = null;

  /** Boolean value (for True/False types) */
  valueBoolean: boolean | null = null;

  /** Next sibling in linked list */
  next: cJSON | null = null;

  /** Previous sibling in linked list */
  prev: cJSON | null = null;

  /** First child node (for Array and Object types) */
  child: cJSON | null = null;

  /** Object key name (for object members) */
  string: string | null = null;

  /** Flag indicating this node doesn't own its child/valueString */
  isReference: boolean = false;

  /** Flag indicating the string (key name) is a constant */
  stringIsConst: boolean = false;

  /**
   * Create a new cJSON node
   * @param type - The type of the node
   */
  constructor(type: cJSONType) {
    this.type = type;
    
    // Initialize values based on type
    if (type === cJSONType.False) {
      this.valueBoolean = false;
    } else if (type === cJSONType.True) {
      this.valueBoolean = true;
    } else if (type === cJSONType.Null) {
      // Null has no value
    } else if (type === cJSONType.Number) {
      this.valueNumber = 0;
    } else if (type === cJSONType.String || type === cJSONType.Raw) {
      this.valueString = '';
    }
  }

  /**
   * Check if node is invalid
   */
  isInvalid(): boolean {
    return this.type === cJSONType.Invalid;
  }

  /**
   * Check if node is false
   */
  isFalse(): boolean {
    return (this.type & cJSONType.False) !== 0;
  }

  /**
   * Check if node is true
   */
  isTrue(): boolean {
    return (this.type & cJSONType.True) !== 0;
  }

  /**
   * Check if node is boolean (true or false)
   */
  isBool(): boolean {
    return (this.type & (cJSONType.True | cJSONType.False)) !== 0;
  }

  /**
   * Check if node is null
   */
  isNull(): boolean {
    return (this.type & cJSONType.Null) !== 0;
  }

  /**
   * Check if node is a number
   */
  isNumber(): boolean {
    return (this.type & cJSONType.Number) !== 0;
  }

  /**
   * Check if node is a string
   */
  isString(): boolean {
    return (this.type & cJSONType.String) !== 0;
  }

  /**
   * Check if node is an array
   */
  isArray(): boolean {
    return (this.type & cJSONType.Array) !== 0;
  }

  /**
   * Check if node is an object
   */
  isObject(): boolean {
    return (this.type & cJSONType.Object) !== 0;
  }

  /**
   * Check if node is raw JSON
   */
  isRaw(): boolean {
    return (this.type & cJSONType.Raw) !== 0;
  }
}
