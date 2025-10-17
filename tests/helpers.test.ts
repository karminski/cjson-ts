import { describe, it, expect } from 'vitest';
import {
  createNull,
  createTrue,
  createFalse,
  createBool,
  createNumber,
  createString,
  createRaw,
  createArray,
  createObject,
  createStringReference,
  createArrayReference,
  createObjectReference,
  createIntArray,
  createFloatArray,
  createDoubleArray,
  createStringArray,
  addNullToObject,
  addTrueToObject,
  addFalseToObject,
  addBoolToObject,
  addNumberToObject,
  addStringToObject,
  addRawToObject,
  addArrayToObject,
  addObjectToObject
} from '../src/core/helpers';
import { cJSONType } from '../src/core/types';

describe('Helper Functions - Basic Type Creation', () => {
  it('should create a null node', () => {
    const node = createNull();
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.Null);
    expect(node.isNull()).toBe(true);
  });

  it('should create a true node', () => {
    const node = createTrue();
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.True);
    expect(node.isTrue()).toBe(true);
    expect(node.valueBoolean).toBe(true);
  });

  it('should create a false node', () => {
    const node = createFalse();
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.False);
    expect(node.isFalse()).toBe(true);
    expect(node.valueBoolean).toBe(false);
  });

  it('should create a boolean node with true value', () => {
    const node = createBool(true);
    expect(node).not.toBeNull();
    expect(node.isTrue()).toBe(true);
    expect(node.valueBoolean).toBe(true);
  });

  it('should create a boolean node with false value', () => {
    const node = createBool(false);
    expect(node).not.toBeNull();
    expect(node.isFalse()).toBe(true);
    expect(node.valueBoolean).toBe(false);
  });

  it('should create a number node', () => {
    const node = createNumber(42);
    expect(node).not.toBeNull();
    expect(node!.type).toBe(cJSONType.Number);
    expect(node!.isNumber()).toBe(true);
    expect(node!.valueNumber).toBe(42);
  });

  it('should create a number node with decimal value', () => {
    const node = createNumber(3.14159);
    expect(node).not.toBeNull();
    expect(node!.valueNumber).toBe(3.14159);
  });

  it('should return null for invalid number (NaN)', () => {
    const node = createNumber(NaN);
    expect(node).toBeNull();
  });

  it('should return null for invalid number (Infinity)', () => {
    const node = createNumber(Infinity);
    expect(node).toBeNull();
  });

  it('should create a string node', () => {
    const node = createString('hello');
    expect(node).not.toBeNull();
    expect(node!.type).toBe(cJSONType.String);
    expect(node!.isString()).toBe(true);
    expect(node!.valueString).toBe('hello');
  });

  it('should return null for null string', () => {
    const node = createString(null);
    expect(node).toBeNull();
  });

  it('should create a raw JSON node', () => {
    const node = createRaw('{"key":"value"}');
    expect(node).not.toBeNull();
    expect(node!.type).toBe(cJSONType.Raw);
    expect(node!.isRaw()).toBe(true);
    expect(node!.valueString).toBe('{"key":"value"}');
  });

  it('should return null for null raw value', () => {
    const node = createRaw(null);
    expect(node).toBeNull();
  });

  it('should create an empty array node', () => {
    const node = createArray();
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.Array);
    expect(node.isArray()).toBe(true);
    expect(node.child).toBeNull();
  });

  it('should create an empty object node', () => {
    const node = createObject();
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.Object);
    expect(node.isObject()).toBe(true);
    expect(node.child).toBeNull();
  });
});

describe('Helper Functions - Reference Type Creation', () => {
  it('should create a string reference node', () => {
    const node = createStringReference('referenced');
    expect(node).not.toBeNull();
    expect(node!.type).toBe(cJSONType.String);
    expect(node!.valueString).toBe('referenced');
    expect(node!.isReference).toBe(true);
  });

  it('should return null for null string reference', () => {
    const node = createStringReference(null);
    expect(node).toBeNull();
  });

  it('should create an array reference node', () => {
    const child = createNumber(42);
    const node = createArrayReference(child);
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.Array);
    expect(node.child).toBe(child);
    expect(node.isReference).toBe(true);
  });

  it('should create an object reference node', () => {
    const child = createString('value');
    const node = createObjectReference(child);
    expect(node).not.toBeNull();
    expect(node.type).toBe(cJSONType.Object);
    expect(node.child).toBe(child);
    expect(node.isReference).toBe(true);
  });
});

describe('Helper Functions - Batch Array Creation', () => {
  it('should create an integer array', () => {
    const node = createIntArray([1, 2, 3, 4, 5]);
    expect(node).not.toBeNull();
    expect(node!.isArray()).toBe(true);
    
    let child = node!.child;
    expect(child).not.toBeNull();
    expect(child!.valueNumber).toBe(1);
    
    child = child!.next;
    expect(child).not.toBeNull();
    expect(child!.valueNumber).toBe(2);
    
    child = child!.next;
    expect(child).not.toBeNull();
    expect(child!.valueNumber).toBe(3);
  });

  it('should create a float array', () => {
    const node = createFloatArray([1.1, 2.2, 3.3]);
    expect(node).not.toBeNull();
    expect(node!.isArray()).toBe(true);
    
    let child = node!.child;
    expect(child!.valueNumber).toBe(1.1);
  });

  it('should create a double array', () => {
    const node = createDoubleArray([1.111, 2.222]);
    expect(node).not.toBeNull();
    expect(node!.isArray()).toBe(true);
  });

  it('should return null for null number array', () => {
    const node = createIntArray(null);
    expect(node).toBeNull();
  });

  it('should create a string array', () => {
    const node = createStringArray(['hello', 'world', 'test']);
    expect(node).not.toBeNull();
    expect(node!.isArray()).toBe(true);
    
    let child = node!.child;
    expect(child).not.toBeNull();
    expect(child!.valueString).toBe('hello');
    
    child = child!.next;
    expect(child).not.toBeNull();
    expect(child!.valueString).toBe('world');
    
    child = child!.next;
    expect(child).not.toBeNull();
    expect(child!.valueString).toBe('test');
  });

  it('should return null for null string array', () => {
    const node = createStringArray(null);
    expect(node).toBeNull();
  });

  it('should create an empty array from empty input', () => {
    const node = createIntArray([]);
    expect(node).not.toBeNull();
    expect(node!.isArray()).toBe(true);
    expect(node!.child).toBeNull();
  });
});

describe('Helper Functions - Add to Object', () => {
  it('should add null to object', () => {
    const obj = createObject();
    const result = addNullToObject(obj, 'nullValue');
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('nullValue');
    expect(obj.child!.isNull()).toBe(true);
  });

  it('should add true to object', () => {
    const obj = createObject();
    const result = addTrueToObject(obj, 'trueValue');
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('trueValue');
    expect(obj.child!.isTrue()).toBe(true);
  });

  it('should add false to object', () => {
    const obj = createObject();
    const result = addFalseToObject(obj, 'falseValue');
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('falseValue');
    expect(obj.child!.isFalse()).toBe(true);
  });

  it('should add boolean to object', () => {
    const obj = createObject();
    const result = addBoolToObject(obj, 'boolValue', true);
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('boolValue');
    expect(obj.child!.isTrue()).toBe(true);
  });

  it('should add number to object', () => {
    const obj = createObject();
    const result = addNumberToObject(obj, 'numValue', 42);
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('numValue');
    expect(obj.child!.valueNumber).toBe(42);
  });

  it('should add string to object', () => {
    const obj = createObject();
    const result = addStringToObject(obj, 'strValue', 'hello');
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('strValue');
    expect(obj.child!.valueString).toBe('hello');
  });

  it('should add raw to object', () => {
    const obj = createObject();
    const result = addRawToObject(obj, 'rawValue', '{"nested":true}');
    expect(result).toBe(true);
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('rawValue');
    expect(obj.child!.valueString).toBe('{"nested":true}');
  });

  it('should add array to object', () => {
    const obj = createObject();
    const array = addArrayToObject(obj, 'arrayValue');
    expect(array).not.toBeNull();
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('arrayValue');
    expect(obj.child!.isArray()).toBe(true);
  });

  it('should add object to object', () => {
    const obj = createObject();
    const nested = addObjectToObject(obj, 'nestedObject');
    expect(nested).not.toBeNull();
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('nestedObject');
    expect(obj.child!.isObject()).toBe(true);
  });

  it('should add multiple properties to object', () => {
    const obj = createObject();
    addStringToObject(obj, 'name', 'John');
    addNumberToObject(obj, 'age', 30);
    addBoolToObject(obj, 'active', true);
    
    expect(obj.child).not.toBeNull();
    expect(obj.child!.string).toBe('name');
    expect(obj.child!.next).not.toBeNull();
    expect(obj.child!.next!.string).toBe('age');
    expect(obj.child!.next!.next).not.toBeNull();
    expect(obj.child!.next!.next!.string).toBe('active');
  });

  it('should return false when adding to null object', () => {
    const result = addStringToObject(null, 'key', 'value');
    expect(result).toBe(false);
  });

  it('should return false when adding invalid number', () => {
    const obj = createObject();
    const result = addNumberToObject(obj, 'invalid', NaN);
    expect(result).toBe(false);
  });
});
