import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { cJSONType } from '../src/core/types';
import { ObjectOperations } from '../src/core/object';

describe('ObjectOperations', () => {
  describe('getSize', () => {
    it('should return 0 for null object', () => {
      expect(ObjectOperations.getSize(null)).toBe(0);
    });

    it('should return 0 for empty object', () => {
      const obj = new cJSON(cJSONType.Object);
      expect(ObjectOperations.getSize(obj)).toBe(0);
    });

    it('should return correct size for object with properties', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop1 = new cJSON(cJSONType.String);
      prop1.valueString = 'value1';
      const prop2 = new cJSON(cJSONType.Number);
      prop2.valueNumber = 42;
      
      ObjectOperations.addItem(obj, 'key1', prop1);
      ObjectOperations.addItem(obj, 'key2', prop2);
      
      expect(ObjectOperations.getSize(obj)).toBe(2);
    });
  });

  describe('getItem', () => {
    it('should return null for null object', () => {
      expect(ObjectOperations.getItem(null, 'key')).toBeNull();
    });

    it('should return null for non-existent key', () => {
      const obj = new cJSON(cJSONType.Object);
      expect(ObjectOperations.getItem(obj, 'nonexistent')).toBeNull();
    });

    it('should return item with matching key (case-sensitive)', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.valueString = 'test';
      
      ObjectOperations.addItem(obj, 'myKey', prop);
      
      const result = ObjectOperations.getItem(obj, 'myKey', true);
      expect(result).toBe(prop);
      expect(result?.valueString).toBe('test');
    });

    it('should not match different case when case-sensitive', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.valueString = 'test';
      
      ObjectOperations.addItem(obj, 'myKey', prop);
      
      expect(ObjectOperations.getItem(obj, 'MyKey', true)).toBeNull();
    });

    it('should match different case when case-insensitive', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.valueString = 'test';
      
      ObjectOperations.addItem(obj, 'myKey', prop);
      
      const result = ObjectOperations.getItem(obj, 'MyKey', false);
      expect(result).toBe(prop);
      expect(result?.valueString).toBe('test');
    });
  });

  describe('hasItem', () => {
    it('should return false for null object', () => {
      expect(ObjectOperations.hasItem(null, 'key')).toBe(false);
    });

    it('should return false for non-existent key', () => {
      const obj = new cJSON(cJSONType.Object);
      expect(ObjectOperations.hasItem(obj, 'nonexistent')).toBe(false);
    });

    it('should return true for existing key', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      
      ObjectOperations.addItem(obj, 'myKey', prop);
      
      expect(ObjectOperations.hasItem(obj, 'myKey')).toBe(true);
    });
  });

  describe('addItem', () => {
    it('should return false for null object', () => {
      const item = new cJSON(cJSONType.String);
      expect(ObjectOperations.addItem(null, 'key', item)).toBe(false);
    });

    it('should return false for null item', () => {
      const obj = new cJSON(cJSONType.Object);
      expect(ObjectOperations.addItem(obj, 'key', null)).toBe(false);
    });

    it('should add item to empty object', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.valueString = 'value';
      
      expect(ObjectOperations.addItem(obj, 'key', prop)).toBe(true);
      expect(obj.child).toBe(prop);
      expect(prop.string).toBe('key');
      expect(prop.next).toBeNull();
    });

    it('should add multiple items to object', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop1 = new cJSON(cJSONType.String);
      prop1.valueString = 'value1';
      const prop2 = new cJSON(cJSONType.Number);
      prop2.valueNumber = 42;
      
      ObjectOperations.addItem(obj, 'key1', prop1);
      ObjectOperations.addItem(obj, 'key2', prop2);
      
      expect(obj.child).toBe(prop1);
      expect(prop1.next).toBe(prop2);
      expect(prop2.prev).toBe(prop1);
      expect(prop2.next).toBeNull();
    });

    it('should set key name on item', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      
      ObjectOperations.addItem(obj, 'myKey', prop);
      
      expect(prop.string).toBe('myKey');
      expect(prop.stringIsConst).toBe(false);
    });
  });

  describe('replaceItem', () => {
    it('should return false for null object', () => {
      const newItem = new cJSON(cJSONType.String);
      expect(ObjectOperations.replaceItem(null, 'key', newItem)).toBe(false);
    });

    it('should return false for non-existent key', () => {
      const obj = new cJSON(cJSONType.Object);
      const newItem = new cJSON(cJSONType.String);
      expect(ObjectOperations.replaceItem(obj, 'nonexistent', newItem)).toBe(false);
    });

    it('should replace item in object', () => {
      const obj = new cJSON(cJSONType.Object);
      const oldProp = new cJSON(cJSONType.String);
      oldProp.valueString = 'old';
      const newProp = new cJSON(cJSONType.String);
      newProp.valueString = 'new';
      
      ObjectOperations.addItem(obj, 'key', oldProp);
      expect(ObjectOperations.replaceItem(obj, 'key', newProp)).toBe(true);
      
      const result = ObjectOperations.getItem(obj, 'key');
      expect(result).toBe(newProp);
      expect(result?.valueString).toBe('new');
    });

    it('should maintain linked list structure after replace', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop1 = new cJSON(cJSONType.String);
      const prop2 = new cJSON(cJSONType.String);
      const prop3 = new cJSON(cJSONType.String);
      const newProp = new cJSON(cJSONType.String);
      newProp.valueString = 'new';
      
      ObjectOperations.addItem(obj, 'key1', prop1);
      ObjectOperations.addItem(obj, 'key2', prop2);
      ObjectOperations.addItem(obj, 'key3', prop3);
      
      ObjectOperations.replaceItem(obj, 'key2', newProp);
      
      expect(obj.child).toBe(prop1);
      expect(prop1.next).toBe(newProp);
      expect(newProp.prev).toBe(prop1);
      expect(newProp.next).toBe(prop3);
      expect(prop3.prev).toBe(newProp);
    });
  });

  describe('detachItem', () => {
    it('should return null for null object', () => {
      expect(ObjectOperations.detachItem(null, 'key')).toBeNull();
    });

    it('should return null for non-existent key', () => {
      const obj = new cJSON(cJSONType.Object);
      expect(ObjectOperations.detachItem(obj, 'nonexistent')).toBeNull();
    });

    it('should detach item from object', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.valueString = 'value';
      
      ObjectOperations.addItem(obj, 'key', prop);
      const detached = ObjectOperations.detachItem(obj, 'key');
      
      expect(detached).toBe(prop);
      expect(obj.child).toBeNull();
      expect(prop.next).toBeNull();
      expect(prop.prev).toBeNull();
    });

    it('should maintain linked list after detaching middle item', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop1 = new cJSON(cJSONType.String);
      const prop2 = new cJSON(cJSONType.String);
      const prop3 = new cJSON(cJSONType.String);
      
      ObjectOperations.addItem(obj, 'key1', prop1);
      ObjectOperations.addItem(obj, 'key2', prop2);
      ObjectOperations.addItem(obj, 'key3', prop3);
      
      const detached = ObjectOperations.detachItem(obj, 'key2');
      
      expect(detached).toBe(prop2);
      expect(prop1.next).toBe(prop3);
      expect(prop3.prev).toBe(prop1);
      expect(prop2.next).toBeNull();
      expect(prop2.prev).toBeNull();
    });
  });

  describe('deleteItem', () => {
    it('should delete item from object', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      prop.valueString = 'value';
      
      ObjectOperations.addItem(obj, 'key', prop);
      ObjectOperations.deleteItem(obj, 'key');
      
      expect(obj.child).toBeNull();
      expect(ObjectOperations.hasItem(obj, 'key')).toBe(false);
    });

    it('should recursively delete nested objects', () => {
      const obj = new cJSON(cJSONType.Object);
      const nested = new cJSON(cJSONType.Object);
      const innerProp = new cJSON(cJSONType.String);
      innerProp.valueString = 'inner';
      
      ObjectOperations.addItem(nested, 'inner', innerProp);
      ObjectOperations.addItem(obj, 'nested', nested);
      
      ObjectOperations.deleteItem(obj, 'nested');
      
      expect(obj.child).toBeNull();
      expect(nested.child).toBeNull();
    });

    it('should support case-insensitive deletion', () => {
      const obj = new cJSON(cJSONType.Object);
      const prop = new cJSON(cJSONType.String);
      
      ObjectOperations.addItem(obj, 'myKey', prop);
      ObjectOperations.deleteItem(obj, 'MyKey', false);
      
      expect(obj.child).toBeNull();
    });
  });
});
