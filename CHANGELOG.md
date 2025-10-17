# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-10-15

### Added

#### Core Features
- **JSON Parser**: Full RFC 8259 compliant JSON parser with error reporting
  - Support for all JSON types (null, boolean, number, string, array, object)
  - UTF-8 encoding support with BOM handling
  - Unicode escape sequence handling (\uXXXX)
  - Configurable depth limits to prevent stack overflow
  - Detailed error messages with position and context

- **JSON Printer**: Flexible JSON serialization
  - Formatted (pretty-printed) and unformatted output modes
  - Proper escape sequence handling
  - Number precision preservation
  - Circular reference detection

- **Data Manipulation API**
  - Array operations: add, insert, replace, delete, detach items
  - Object operations: add, replace, delete, detach properties
  - Case-sensitive and case-insensitive key lookup
  - Deep and shallow copy support
  - Memory-safe node deletion with recursive cleanup

#### Advanced Features
- **JSON Pointer (RFC 6901)**: Navigate JSON documents using pointer syntax
  - Path-based value access
  - Escape sequence support (~0 for ~, ~1 for /)
  - Array index and object key navigation

- **JSON Patch (RFC 6902)**: Apply and generate JSON patches
  - All operations: add, remove, replace, move, copy, test
  - Patch generation from document differences
  - Atomic operation support

- **JSON Merge Patch (RFC 7386)**: Simple document merging
  - Recursive object merging
  - Null value deletion semantics
  - Patch generation

#### Utility Functions
- Deep equality comparison with case-sensitivity options
- Object property sorting by key name
- JSON minification
- JSON Pointer path finding
- Type guard functions for type-safe access

#### TypeScript Support
- Full type definitions with strict mode
- Type guard functions for runtime type checking
- Generic helper functions with type inference
- Comprehensive JSDoc documentation
- Declaration maps for better IDE support

#### Build & Distribution
- ES Module (ESM) output for modern bundlers
- CommonJS (CJS) output for Node.js
- UMD bundles for browser usage (minified and unminified)
- Source maps for all builds
- Type declaration files (.d.ts)

#### Testing & Quality
- 427 unit and integration tests
- 89.54% code coverage
- Performance benchmarks
- Browser and Node.js compatibility tests
- RFC compliance validation

### Technical Details
- **Target**: ES2020
- **Minimum Node.js**: 14.0.0
- **TypeScript**: 5.3+
- **Zero runtime dependencies**
- **Tree-shakeable**: Only import what you need

### Documentation
- Comprehensive API documentation
- Usage examples for all major features
- Migration guide from native JSON API
- Performance optimization tips
- Browser and Node.js usage examples
