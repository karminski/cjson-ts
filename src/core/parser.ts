import { cJSON } from './cJSON';
import { cJSONType, ParseOptions, ParseResult, ParseError, NESTING_LIMIT } from './types';

/**
 * Parser class for converting JSON strings to cJSON structures
 * Implements recursive descent parsing with error handling
 */
export class Parser {
  /**
   * Static helper method to parse JSON string
   * @param input - The JSON string to parse
   * @param options - Parsing options
   * @returns ParseResult containing the parsed cJSON or error
   */
  static parse(input: string, options?: ParseOptions): ParseResult {
    const parser = new Parser(input, options);
    return parser.parse();
  }
  /** Input buffer containing the JSON string */
  private buffer: string;
  
  /** Current position in the buffer */
  private offset: number;
  
  /** Total length of the buffer */
  private length: number;
  
  /** Current nesting depth (for arrays/objects) */
  private depth: number;
  
  /** Maximum allowed nesting depth */
  private maxDepth: number;
  
  /** Whether to require null termination */
  private requireNullTerminated: boolean;
  
  /** Error information if parsing fails */
  private error: ParseError | null = null;

  /**
   * Create a new Parser instance
   * @param input - The JSON string to parse
   * @param options - Parsing options
   */
  constructor(input: string, options?: ParseOptions) {
    this.buffer = input;
    this.offset = 0;
    this.length = input.length;
    this.depth = 0;
    this.maxDepth = options?.maxDepth ?? NESTING_LIMIT;
    this.requireNullTerminated = options?.requireNullTerminated ?? false;
  }

  /**
   * Skip whitespace characters (space, tab, newline, carriage return)
   */
  private skipWhitespace(): void {
    while (this.offset < this.length) {
      const char = this.buffer[this.offset];
      if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
        this.offset++;
      } else {
        break;
      }
    }
  }

  /**
   * Check if we can access the buffer at the given number of characters ahead
   * @param count - Number of characters to check (default: 1)
   * @returns true if we can access that many characters
   */
  private canAccess(count: number = 1): boolean {
    return this.offset + count <= this.length;
  }

  /**
   * Peek at a character without consuming it
   * @param offset - Offset from current position (default: 0)
   * @returns The character at the position, or empty string if out of bounds
   */
  private peek(offset: number = 0): string {
    const pos = this.offset + offset;
    if (pos < this.length) {
      return this.buffer.charAt(pos);
    }
    return '';
  }

  /**
   * Advance the offset by the given number of characters
   * @param count - Number of characters to advance (default: 1)
   */
  private advance(count: number = 1): void {
    this.offset += count;
  }

  /**
   * Set an error with the current position and context
   * @param message - Error message
   */
  private setError(message: string): void {
    // Get context around the error position (up to 20 chars before and after)
    const contextStart = Math.max(0, this.offset - 20);
    const contextEnd = Math.min(this.length, this.offset + 20);
    const context = this.buffer.substring(contextStart, contextEnd);
    
    this.error = {
      message,
      position: this.offset,
      context
    };
  }

  /**
   * Skip UTF-8 BOM (Byte Order Mark) if present at the start
   * BOM is the Unicode character U+FEFF
   */
  private skipUtf8Bom(): void {
    if (this.offset === 0 && this.length >= 1) {
      const char0 = this.buffer.charCodeAt(0);
      
      // Check for BOM: U+FEFF
      if (char0 === 0xFEFF) {
        this.offset = 1;
      }
    }
  }

  /**
   * Main parse method - entry point for parsing
   * @returns ParseResult containing the parsed cJSON or error
   */
  parse(): ParseResult {
    // Skip UTF-8 BOM if present
    this.skipUtf8Bom();
    
    // Skip leading whitespace
    this.skipWhitespace();
    
    // Parse the value
    const value = this.parseValue();
    
    if (value === null && this.error) {
      return {
        value: null,
        error: this.error
      };
    }
    
    // If requireNullTerminated is set, verify we're at the end or only whitespace remains
    if (this.requireNullTerminated) {
      this.skipWhitespace();
      if (this.offset < this.length) {
        this.setError('Expected end of input after JSON value');
        if (this.error) {
          return {
            value: null,
            error: this.error
          };
        }
      }
    }
    
    return {
      value
    };
  }

  /**
   * Parse a JSON value (dispatcher method)
   * @returns Parsed cJSON node or null on error
   */
  private parseValue(): cJSON | null {
    if (!this.canAccess()) {
      this.setError('Unexpected end of input');
      return null;
    }

    const char = this.peek();

    // null
    if (char === 'n') {
      return this.parseNull();
    }

    // true
    if (char === 't') {
      return this.parseTrue();
    }

    // false
    if (char === 'f') {
      return this.parseFalse();
    }

    // string
    if (char === '"') {
      return this.parseString();
    }

    // number
    if (char === '-' || (char >= '0' && char <= '9')) {
      return this.parseNumber();
    }

    // array
    if (char === '[') {
      return this.parseArray();
    }

    // object
    if (char === '{') {
      return this.parseObject();
    }

    this.setError(`Unexpected character: '${char}'`);
    return null;
  }

  /**
   * Parse null literal
   */
  private parseNull(): cJSON | null {
    if (this.canAccess(4) &&
        this.buffer.substr(this.offset, 4) === 'null') {
      this.advance(4);
      return new cJSON(cJSONType.Null);
    }
    this.setError('Invalid null literal');
    return null;
  }

  /**
   * Parse true literal
   */
  private parseTrue(): cJSON | null {
    if (this.canAccess(4) &&
        this.buffer.substr(this.offset, 4) === 'true') {
      this.advance(4);
      return new cJSON(cJSONType.True);
    }
    this.setError('Invalid true literal');
    return null;
  }

  /**
   * Parse false literal
   */
  private parseFalse(): cJSON | null {
    if (this.canAccess(5) &&
        this.buffer.substr(this.offset, 5) === 'false') {
      this.advance(5);
      return new cJSON(cJSONType.False);
    }
    this.setError('Invalid false literal');
    return null;
  }

  /**
   * Parse a number (integer or floating point)
   * Supports integers, decimals, and scientific notation
   */
  private parseNumber(): cJSON | null {
    const startOffset = this.offset;
    let numberStr = '';

    // Collect all valid number characters
    while (this.canAccess()) {
      const char = this.peek();
      
      // Valid number characters: digits, minus, plus, decimal point, e/E
      if ((char >= '0' && char <= '9') ||
          char === '-' || char === '+' ||
          char === '.' ||
          char === 'e' || char === 'E') {
        numberStr += char;
        this.advance();
      } else {
        break;
      }
    }

    // Try to parse the number
    const number = parseFloat(numberStr);
    
    // Check if parsing was successful
    if (isNaN(number) || numberStr === '') {
      this.offset = startOffset;
      this.setError('Invalid number format');
      return null;
    }

    // Create the number node
    const node = new cJSON(cJSONType.Number);
    node.valueNumber = number;
    
    return node;
  }

  /**
   * Parse a string
   * Handles escape sequences including Unicode escapes
   */
  private parseString(): cJSON | null {
    // Must start with a quote
    if (this.peek() !== '"') {
      this.setError('String must start with double quote');
      return null;
    }

    this.advance(); // Skip opening quote

    const value = this.parseStringValue();
    if (value === null) {
      return null;
    }

    // Must end with a quote
    if (this.peek() !== '"') {
      this.setError('String must end with double quote');
      return null;
    }

    this.advance(); // Skip closing quote

    const node = new cJSON(cJSONType.String);
    node.valueString = value;
    return node;
  }

  /**
   * Parse the content of a string (between quotes)
   * Handles escape sequences
   */
  private parseStringValue(): string | null {
    let result = '';

    while (this.canAccess() && this.peek() !== '"') {
      const char = this.peek();

      // Handle escape sequences
      if (char === '\\') {
        this.advance();
        
        if (!this.canAccess()) {
          this.setError('Unexpected end of string after backslash');
          return null;
        }

        const escapeChar = this.peek();
        this.advance();

        switch (escapeChar) {
          case '"':
            result += '"';
            break;
          case '\\':
            result += '\\';
            break;
          case '/':
            result += '/';
            break;
          case 'b':
            result += '\b';
            break;
          case 'f':
            result += '\f';
            break;
          case 'n':
            result += '\n';
            break;
          case 'r':
            result += '\r';
            break;
          case 't':
            result += '\t';
            break;
          case 'u':
            // Unicode escape sequence
            const codePoint = this.parseHex4();
            if (codePoint === null) {
              return null;
            }
            result += String.fromCharCode(codePoint);
            break;
          default:
            this.setError(`Invalid escape sequence: \\${escapeChar}`);
            return null;
        }
      } else {
        // Regular character
        result += char;
        this.advance();
      }
    }

    return result;
  }

  /**
   * Parse a 4-digit hexadecimal Unicode escape sequence
   * Expects the offset to be right after \u
   */
  private parseHex4(): number | null {
    if (!this.canAccess(4)) {
      this.setError('Incomplete Unicode escape sequence');
      return null;
    }

    const hexStr = this.buffer.substr(this.offset, 4);
    let value = 0;

    for (let i = 0; i < 4; i++) {
      const char = hexStr.charAt(i);
      let digit: number;

      if (char >= '0' && char <= '9') {
        digit = char.charCodeAt(0) - '0'.charCodeAt(0);
      } else if (char >= 'A' && char <= 'F') {
        digit = 10 + char.charCodeAt(0) - 'A'.charCodeAt(0);
      } else if (char >= 'a' && char <= 'f') {
        digit = 10 + char.charCodeAt(0) - 'a'.charCodeAt(0);
      } else {
        this.setError(`Invalid hex digit in Unicode escape: ${char}`);
        return null;
      }

      value = (value << 4) | digit;
    }

    this.advance(4);
    return value;
  }

  /**
   * Parse an array
   * Recursively parses array elements and maintains linked list structure
   */
  private parseArray(): cJSON | null {
    // Check depth limit
    if (this.depth >= this.maxDepth) {
      this.setError('Maximum nesting depth exceeded');
      return null;
    }

    // Must start with [
    if (this.peek() !== '[') {
      this.setError('Array must start with [');
      return null;
    }

    this.advance(); // Skip [
    this.depth++;

    const arrayNode = new cJSON(cJSONType.Array);
    
    this.skipWhitespace();

    // Check for empty array
    if (this.peek() === ']') {
      this.advance();
      this.depth--;
      return arrayNode;
    }

    let head: cJSON | null = null;
    let current: cJSON | null = null;

    // Parse array elements
    do {
      this.skipWhitespace();

      // Parse the value
      const element = this.parseValue();
      if (element === null) {
        this.depth--;
        return null;
      }

      // Add to linked list
      if (head === null) {
        head = element;
        current = element;
      } else {
        if (current) {
          current.next = element;
          element.prev = current;
          current = element;
        }
      }

      this.skipWhitespace();

      // Check for comma (more elements) or end of array
      if (this.peek() === ',') {
        this.advance();
      } else {
        break;
      }
    } while (this.canAccess());

    // Must end with ]
    if (this.peek() !== ']') {
      this.setError('Array must end with ]');
      this.depth--;
      return null;
    }

    this.advance(); // Skip ]
    this.depth--;

    // Set up circular reference for the linked list
    if (head && current) {
      head.prev = current;
    }

    arrayNode.child = head;
    return arrayNode;
  }

  /**
   * Parse an object
   * Recursively parses object properties and maintains linked list structure
   */
  private parseObject(): cJSON | null {
    // Check depth limit
    if (this.depth >= this.maxDepth) {
      this.setError('Maximum nesting depth exceeded');
      return null;
    }

    // Must start with {
    if (this.peek() !== '{') {
      this.setError('Object must start with {');
      return null;
    }

    this.advance(); // Skip {
    this.depth++;

    const objectNode = new cJSON(cJSONType.Object);
    
    this.skipWhitespace();

    // Check for empty object
    if (this.peek() === '}') {
      this.advance();
      this.depth--;
      return objectNode;
    }

    let head: cJSON | null = null;
    let current: cJSON | null = null;

    // Parse object properties
    do {
      this.skipWhitespace();

      // Parse the key (must be a string)
      if (this.peek() !== '"') {
        this.setError('Object key must be a string');
        this.depth--;
        return null;
      }

      this.advance(); // Skip opening quote
      const key = this.parseStringValue();
      if (key === null) {
        this.depth--;
        return null;
      }

      if (this.peek() !== '"') {
        this.setError('Object key must end with quote');
        this.depth--;
        return null;
      }
      this.advance(); // Skip closing quote

      this.skipWhitespace();

      // Must have colon
      if (this.peek() !== ':') {
        this.setError('Expected : after object key');
        this.depth--;
        return null;
      }

      this.advance(); // Skip :
      this.skipWhitespace();

      // Parse the value
      const value = this.parseValue();
      if (value === null) {
        this.depth--;
        return null;
      }

      // Set the key name on the value node
      value.string = key;

      // Add to linked list
      if (head === null) {
        head = value;
        current = value;
      } else {
        if (current) {
          current.next = value;
          value.prev = current;
          current = value;
        }
      }

      this.skipWhitespace();

      // Check for comma (more properties) or end of object
      if (this.peek() === ',') {
        this.advance();
      } else {
        break;
      }
    } while (this.canAccess());

    // Must end with }
    if (this.peek() !== '}') {
      this.setError('Object must end with }');
      this.depth--;
      return null;
    }

    this.advance(); // Skip }
    this.depth--;

    // Set up circular reference for the linked list
    if (head && current) {
      head.prev = current;
    }

    objectNode.child = head;
    return objectNode;
  }
}
