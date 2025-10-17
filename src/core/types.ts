/**
 * cJSON Type Enumeration
 * Uses bit flags to represent different JSON types
 */
export enum cJSONType {
  Invalid = 0,
  False = 1 << 0,    // 1
  True = 1 << 1,     // 2
  Null = 1 << 2,     // 4
  Number = 1 << 3,   // 8
  String = 1 << 4,   // 16
  Array = 1 << 5,    // 32
  Object = 1 << 6,   // 64
  Raw = 1 << 7       // 128
}

/**
 * Options for parsing JSON strings
 */
export interface ParseOptions {
  /** Require the input string to be null-terminated */
  requireNullTerminated?: boolean;
  /** Maximum nesting depth to prevent stack overflow */
  maxDepth?: number;
}

/**
 * Options for printing JSON structures
 */
export interface PrintOptions {
  /** Enable formatted output with indentation and newlines */
  format?: boolean;
  /** Pre-allocate buffer size for performance */
  prebuffer?: number;
}

/**
 * Error information from parsing
 */
export interface ParseError {
  /** Error message describing what went wrong */
  message: string;
  /** Character position where the error occurred */
  position: number;
  /** Context around the error position */
  context: string;
}

/**
 * Result of parsing operation
 */
export interface ParseResult {
  /** Parsed cJSON node, or null if parsing failed */
  value: any | null;
  /** Error information if parsing failed */
  error?: ParseError;
}

/**
 * Constants for parsing and manipulation
 */
export const NESTING_LIMIT = 1000;
export const CIRCULAR_LIMIT = 1000;
