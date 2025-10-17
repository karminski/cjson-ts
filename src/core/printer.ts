import { cJSON } from './cJSON';
import { PrintOptions, CIRCULAR_LIMIT } from './types';

/**
 * Printer class for converting cJSON structures to JSON strings
 * Supports formatted and unformatted output with circular reference detection
 */
export class Printer {
  /**
   * Static helper method to print cJSON to string
   * @param item - The cJSON node to print
   * @param options - Printing options
   * @returns JSON string representation
   */
  static print(item: cJSON, options?: PrintOptions): string {
    const printer = new Printer(options);
    return printer.print(item);
  }

  /** Buffer array for building the output string */
  private buffer: string[];

  /** Current indentation depth */
  private depth: number;

  /** Whether to format output with indentation and newlines */
  private format: boolean;

  /** Set to track visited nodes for circular reference detection */
  private visited: Set<cJSON>;

  /**
   * Create a new Printer instance
   * @param options - Printing options
   */
  constructor(options?: PrintOptions) {
    this.buffer = [];
    this.depth = 0;
    this.format = options?.format ?? false;
    this.visited = new Set<cJSON>();

    // Pre-allocate buffer if specified
    if (options?.prebuffer && options.prebuffer > 0) {
      this.buffer = new Array(options.prebuffer);
      this.buffer.length = 0;
    }
  }

  /**
   * Append a string to the buffer
   * @param str - String to append
   */
  private append(str: string): void {
    this.buffer.push(str);
  }

  /**
   * Add indentation based on current depth (only if formatting is enabled)
   */
  private indent(): void {
    if (this.format) {
      for (let i = 0; i < this.depth; i++) {
        this.append('  ');
      }
    }
  }

  /**
   * Add a newline (only if formatting is enabled)
   */
  private newline(): void {
    if (this.format) {
      this.append('\n');
    }
  }

  /**
   * Check for circular references
   * @param node - Node to check
   * @returns true if circular reference detected
   */
  private hasCircularReference(node: cJSON): boolean {
    if (this.visited.has(node)) {
      return true;
    }

    if (this.visited.size >= CIRCULAR_LIMIT) {
      throw new Error('Circular reference limit exceeded');
    }

    return false;
  }

  /**
   * Mark a node as visited
   * @param node - Node to mark
   */
  private markVisited(node: cJSON): void {
    this.visited.add(node);
  }

  /**
   * Unmark a node as visited (for backtracking)
   * @param node - Node to unmark
   */
  private unmarkVisited(node: cJSON): void {
    this.visited.delete(node);
  }

  /**
   * Main print method - entry point for printing
   * @param item - The cJSON node to print
   * @returns JSON string representation
   */
  print(item: cJSON): string {
    this.buffer = [];
    this.depth = 0;
    this.visited.clear();

    this.printValue(item);

    return this.buffer.join('');
  }

  /**
   * Print a JSON value (dispatcher method)
   * @param item - The cJSON node to print
   */
  private printValue(item: cJSON): void {
    // Handle null input
    if (!item) {
      this.append('null');
      return;
    }

    // Check for circular references
    if (item.isArray() || item.isObject()) {
      if (this.hasCircularReference(item)) {
        throw new Error('Circular reference detected');
      }
      this.markVisited(item);
    }

    try {
      if (item.isNull()) {
        this.printNull();
      } else if (item.isFalse()) {
        this.printBoolean(false);
      } else if (item.isTrue()) {
        this.printBoolean(true);
      } else if (item.isNumber()) {
        this.printNumber(item.valueNumber!);
      } else if (item.isString()) {
        this.printString(item.valueString!);
      } else if (item.isRaw()) {
        // Raw JSON is printed as-is
        this.append(item.valueString || '');
      } else if (item.isArray()) {
        this.printArray(item);
      } else if (item.isObject()) {
        this.printObject(item);
      } else {
        // Invalid type
        this.append('null');
      }
    } finally {
      // Unmark after processing (for backtracking in recursion)
      if (item.isArray() || item.isObject()) {
        this.unmarkVisited(item);
      }
    }
  }

  /**
   * Print null value
   */
  private printNull(): void {
    this.append('null');
  }

  /**
   * Print boolean value
   * @param value - Boolean value to print
   */
  private printBoolean(value: boolean): void {
    this.append(value ? 'true' : 'false');
  }

  /**
   * Print number value
   * Handles special values (NaN, Infinity) and maintains precision
   * @param value - Number value to print
   */
  private printNumber(value: number): void {
    // Handle special values
    if (isNaN(value)) {
      this.append('null'); // JSON doesn't support NaN
      return;
    }

    if (!isFinite(value)) {
      this.append('null'); // JSON doesn't support Infinity
      return;
    }

    // Format the number
    const formatted = this.formatNumber(value);
    this.append(formatted);
  }

  /**
   * Format a number for JSON output
   * @param num - Number to format
   * @returns Formatted number string
   */
  private formatNumber(num: number): string {
    // Use JavaScript's default number formatting
    // This maintains precision and uses scientific notation when appropriate
    return num.toString();
  }

  /**
   * Print string value with proper escaping
   * @param value - String value to print
   */
  private printString(value: string): void {
    this.append('"');
    this.append(this.escapeString(value));
    this.append('"');
  }

  /**
   * Escape special characters in a string for JSON output
   * @param str - String to escape
   * @returns Escaped string
   */
  private escapeString(str: string): string {
    let result = '';

    for (let i = 0; i < str.length; i++) {
      const char = str.charAt(i);
      const code = str.charCodeAt(i);

      switch (char) {
        case '"':
          result += '\\"';
          break;
        case '\\':
          result += '\\\\';
          break;
        case '\b':
          result += '\\b';
          break;
        case '\f':
          result += '\\f';
          break;
        case '\n':
          result += '\\n';
          break;
        case '\r':
          result += '\\r';
          break;
        case '\t':
          result += '\\t';
          break;
        default:
          // Control characters (0x00-0x1F) need to be escaped as \uXXXX
          if (code < 0x20) {
            result += '\\u' + code.toString(16).padStart(4, '0');
          } else {
            result += char;
          }
          break;
      }
    }

    return result;
  }

  /**
   * Print array with recursive element printing
   * @param item - Array node to print
   */
  private printArray(item: cJSON): void {
    this.append('[');

    let child = item.child;

    if (child) {
      this.depth++;
      this.newline();

      let isFirst = true;

      while (child) {
        if (!isFirst) {
          this.append(',');
          this.newline();
        }

        this.indent();
        this.printValue(child);

        isFirst = false;
        child = child.next;

        // Prevent infinite loops in case of malformed linked list
        if (child === item.child) {
          break;
        }
      }

      this.depth--;
      this.newline();
      this.indent();
    }

    this.append(']');
  }

  /**
   * Print object with recursive property printing
   * @param item - Object node to print
   */
  private printObject(item: cJSON): void {
    this.append('{');

    let child = item.child;

    if (child) {
      this.depth++;
      this.newline();

      let isFirst = true;

      while (child) {
        if (!isFirst) {
          this.append(',');
          this.newline();
        }

        this.indent();

        // Print the key
        const key = child.string || '';
        this.printString(key);
        this.append(':');

        if (this.format) {
          this.append(' ');
        }

        // Print the value
        this.printValue(child);

        isFirst = false;
        child = child.next;

        // Prevent infinite loops in case of malformed linked list
        if (child === item.child) {
          break;
        }
      }

      this.depth--;
      this.newline();
      this.indent();
    }

    this.append('}');
  }
}
