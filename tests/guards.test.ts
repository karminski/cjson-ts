import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { cJSONType } from '../src/core/types';
import {
  isInvalidNode,
  isBoolNode,
  isTrueNode,
  isFalseNode,
  isNullNode,
  isNumberNode,
  isStringNode,
  isArrayNode,
  isObjectNode,
  isRawNode,
  assertBoolNode,
  assertNumberNode,
  assertStringNode,
  assertArrayNode,
  assertObjectNode,
  assertNotNull,
  getNodeType,
  getValue,
  getBoolValue,
  getNumberValue,
  getStringValue,
  getArrayChildren,
  getObjectChildren,
  iterateArray,
  iterateObject,
  toNativeArray,
  toNativeObject,
  toNativeValue,
} from '../src/utils/guards';
import { createNull, createTrue, createFalse, createNumber, createString, createArray, createObject } from '../src/core/helpers';
import { ArrayOperations } from '../src/core/array';
import { ObjectOperations } from '../src/core/object';

describe('Type Guards', () => {
  describe('Basic type guards', () => {
    it('should identify invalid nodes', () => {
      const node = new cJSON(cJSONType.Invalid);
      expect(isInvalidNode(node)).toBe(true);
      expect(isInvalidNode(null)).toBe(false);
    });

    it('should identify boolean nodes', () => {
      const trueNode = createTrue();
      const falseNode = createFalse();
      expect(isBoolNode(trueNode)).toBe(true);
      expect(isBoolNode(falseNode)).toBe(true);
      expect(isBoolNode(null)).toBe(false);
    });

    it('should identify true nodes', () => {
      const trueNode = createTrue();
      const falseNode = createFalse();
      expect(isTrueNode(trueNode)).toBe(true);
      expect(isTrueNode(falseNode)).toBe(false);
    });

    it('should identify false nodes', () => {
      const trueNode = createTrue();
      const falseNode = createFalse();
      expect(isFalseNode(falseNode)).toBe(true);
      expect(isFalseNode(trueNode)).toBe(false);
    });

    it('should identify null nodes', () => {
      const node = createNull();
      expect(isNullNode(node)).toBe(true);
      expect(isNullNode(null)).toBe(false);
    });

    it('should identify number nodes', () => {
      const node = createNumber(42);
      expect(isNumberNode(node)).toBe(true);
      expect(isNumberNode(null)).toBe(false);
    });

    it('should identify string nodes', () => {
      const node = createString('hello');
      expect(isStringNode(node)).toBe(true);
      expect(isStringNode(null)).toBe(false);
    });

    it('should identify array nodes', () => {
      const node = createArray();
      expect(isArrayNode(node)).toBe(true);
      expect(isArrayNode(null)).toBe(false);
    });

    it('should identify object nodes', () => {
      const node = createObject();
      expect(isObjectNode(node)).toBe(true);
      expect(isObjectNode(null)).toBe(false);
    });
  });

  describe('Type assertions', () => {
    it('should assert boolean nodes', () => {
      const node = createTrue();
      expect(() => assertBoolNode(node)).not.toThrow();
      expect(() => assertBoolNode(createNumber(42))).toThrow('Expected boolean node');
    });

    it('should assert number nodes', () => {
      const node = createNumber(42);
      expect(() => assertNumberNode(node)).not.toThrow();
      expect(() => assertNumberNode(createString('test'))).toThrow('Expected number node');
    });

    it('should assert string nodes', () => {
      const node = createString('test');
      expect(() => assertStringNode(node)).not.toThrow();
      expect(() => assertStringNode(createNumber(42))).toThrow('Expected string node');
    });

    it('should assert array nodes', () => {
      const node = createArray();
      expect(() => assertArrayNode(node)).not.toThrow();
      expect(() => assertArrayNode(createObject())).toThrow('Expected array node');
    });

    it('should assert object nodes', () => {
      const node = createObject();
      expect(() => assertObjectNode(node)).not.toThrow();
      expect(() => assertObjectNode(createArray())).toThrow('Expected object node');
    });

    it('should assert not null', () => {
      const node = createNull();
      expect(() => assertNotNull(node)).not.toThrow();
      expect(() => assertNotNull(null)).toThrow('Expected non-null node');
    });
  });

  describe('getNodeType', () => {
    it('should return type information for a node', () => {
      const node = createNumber(42);
      const typeInfo = getNodeType(node);
      expect(typeInfo.isNumber).toBe(true);
      expect(typeInfo.isString).toBe(false);
      expect(typeInfo.isArray).toBe(false);
    });

    it('should return all false for null', () => {
      const typeInfo = getNodeType(null);
      expect(typeInfo.isNumber).toBe(false);
      expect(typeInfo.isString).toBe(false);
      expect(typeInfo.isNull).toBe(false);
    });
  });

  describe('Type-safe value getters', () => {
    it('should get boolean values', () => {
      const trueNode = createTrue();
      const falseNode = createFalse();
      expect(getBoolValue(trueNode)).toBe(true);
      expect(getBoolValue(falseNode)).toBe(false);
      expect(getBoolValue(createNumber(42))).toBeUndefined();
    });

    it('should get number values', () => {
      const node = createNumber(42);
      expect(getNumberValue(node)).toBe(42);
      expect(getNumberValue(createString('test'))).toBeUndefined();
    });

    it('should get string values', () => {
      const node = createString('hello');
      expect(getStringValue(node)).toBe('hello');
      expect(getStringValue(createNumber(42))).toBeUndefined();
    });

    it('should get generic values', () => {
      expect(getValue(createTrue())).toBe(true);
      expect(getValue(createNumber(42))).toBe(42);
      expect(getValue(createString('test'))).toBe('test');
      expect(getValue(createNull())).toBe(null);
      expect(getValue(null)).toBeUndefined();
    });

    it('should get array children', () => {
      const array = createArray();
      const item = createNumber(1);
      ArrayOperations.addItem(array, item!);
      expect(getArrayChildren(array)).toBe(item);
      expect(getArrayChildren(createObject())).toBeUndefined();
    });

    it('should get object children', () => {
      const obj = createObject();
      const item = createNumber(1);
      ObjectOperations.addItem(obj, 'key', item!);
      expect(getObjectChildren(obj)).toBe(item);
      expect(getObjectChildren(createArray())).toBeUndefined();
    });
  });

  describe('Iterators', () => {
    it('should iterate array nodes', () => {
      const array = createArray();
      ArrayOperations.addItem(array, createNumber(1)!);
      ArrayOperations.addItem(array, createNumber(2)!);
      ArrayOperations.addItem(array, createNumber(3)!);

      const values: number[] = [];
      for (const item of iterateArray(array)) {
        if (isNumberNode(item)) {
          values.push(item.valueNumber);
        }
      }
      expect(values).toEqual([1, 2, 3]);
    });

    it('should iterate object nodes', () => {
      const obj = createObject();
      ObjectOperations.addItem(obj, 'a', createNumber(1)!);
      ObjectOperations.addItem(obj, 'b', createNumber(2)!);
      ObjectOperations.addItem(obj, 'c', createNumber(3)!);

      const entries: Array<{ key: string; value: number }> = [];
      for (const { key, value } of iterateObject(obj)) {
        if (isNumberNode(value)) {
          entries.push({ key, value: value.valueNumber });
        }
      }
      expect(entries).toEqual([
        { key: 'a', value: 1 },
        { key: 'b', value: 2 },
        { key: 'c', value: 3 },
      ]);
    });

    it('should not iterate non-array nodes', () => {
      const items = Array.from(iterateArray(createObject()));
      expect(items).toEqual([]);
    });

    it('should not iterate non-object nodes', () => {
      const items = Array.from(iterateObject(createArray()));
      expect(items).toEqual([]);
    });
  });

  describe('Native converters', () => {
    it('should convert array to native array', () => {
      const array = createArray();
      ArrayOperations.addItem(array, createNumber(1)!);
      ArrayOperations.addItem(array, createNumber(2)!);
      ArrayOperations.addItem(array, createNumber(3)!);

      const native = toNativeArray(array);
      expect(native).toEqual([1, 2, 3]);
    });

    it('should convert array with mapper', () => {
      const array = createArray();
      ArrayOperations.addItem(array, createNumber(1)!);
      ArrayOperations.addItem(array, createNumber(2)!);

      const native = toNativeArray(array, (item) => {
        if (isNumberNode(item)) {
          return item.valueNumber * 2;
        }
        return 0;
      });
      expect(native).toEqual([2, 4]);
    });

    it('should convert object to native object', () => {
      const obj = createObject();
      ObjectOperations.addItem(obj, 'a', createNumber(1)!);
      ObjectOperations.addItem(obj, 'b', createString('test')!);

      const native = toNativeObject(obj);
      expect(native).toEqual({ a: 1, b: 'test' });
    });

    it('should convert object with mapper', () => {
      const obj = createObject();
      ObjectOperations.addItem(obj, 'a', createNumber(1)!);
      ObjectOperations.addItem(obj, 'b', createNumber(2)!);

      const native = toNativeObject(obj, (item) => {
        if (isNumberNode(item)) {
          return item.valueNumber * 10;
        }
        return 0;
      });
      expect(native).toEqual({ a: 10, b: 20 });
    });

    it('should return undefined for non-array/object nodes', () => {
      expect(toNativeArray(createNumber(42))).toBeUndefined();
      expect(toNativeObject(createString('test'))).toBeUndefined();
    });
  });

  describe('Deep native value conversion', () => {
    it('should convert simple values', () => {
      expect(toNativeValue(createNull())).toBe(null);
      expect(toNativeValue(createTrue())).toBe(true);
      expect(toNativeValue(createFalse())).toBe(false);
      expect(toNativeValue(createNumber(42))).toBe(42);
      expect(toNativeValue(createString('test'))).toBe('test');
    });

    it('should convert nested structures', () => {
      const obj = createObject();
      ObjectOperations.addItem(obj, 'name', createString('John')!);
      ObjectOperations.addItem(obj, 'age', createNumber(30)!);
      
      const array = createArray();
      ArrayOperations.addItem(array, createNumber(1)!);
      ArrayOperations.addItem(array, createNumber(2)!);
      ObjectOperations.addItem(obj, 'scores', array);

      const native = toNativeValue(obj);
      expect(native).toEqual({
        name: 'John',
        age: 30,
        scores: [1, 2],
      });
    });

    it('should handle null input', () => {
      expect(toNativeValue(null)).toBe(null);
    });
  });
});
