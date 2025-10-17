import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { cJSONType } from '../src/core/types';
import { MemoryOperations } from '../src/core/memory';

describe('MemoryOperations', () => {
  describe('delete', () => {
    it('should delete a simple node', () => {
      const node = new cJSON(cJSONType.String);
      node.valueString = 'test';
      
      MemoryOperations.delete(node);
      
      expect(node.valueString).toBeNull();
      expect(node.next).toBeNull();
      expect(node.prev).toBeNull();
    });

    it('should recursively delete children', () => {
      const parent = new cJSON(cJSONType.Array);
      const child1 = new cJSON(cJSONType.Number);
      const child2 = new cJSON(cJSONType.String);
      
      child1.valueNumber = 42;
      child2.valueString = 'test';
      
      parent.child = child1;
      child1.next = child2;
      child2.prev = child1;
      
      MemoryOperations.delete(parent);
      
      expect(parent.child).toBeNull();
      expect(child1.valueNumber).toBeNull();
      expect(child2.valueString).toBeNull();
    });

    it('should respect isReference flag', () => {
      const parent = new cJSON(cJSONType.Array);
      const child = new cJSON(cJSONType.String);
      child.valueString = 'referenced';
      
      parent.child = child;
      parent.isReference = true;
      
      MemoryOperations.delete(parent);
      
      // Parent should not delete child since it's a reference
      expect(parent.child).toBeNull();
      expect(child.valueString).toBe('referenced'); // Child should still have its value
    });

    it('should respect stringIsConst flag', () => {
      const node = new cJSON(cJSONType.String);
      node.string = 'constKey';
      node.stringIsConst = true;
      
      MemoryOperations.delete(node);
      
      // String should not be cleared since it's const
      expect(node.string).toBe('constKey');
    });

    it('should handle null node gracefully', () => {
      expect(() => MemoryOperations.delete(null)).not.toThrow();
    });

    it('should delete deeply nested structures', () => {
      const root = new cJSON(cJSONType.Object);
      const level1 = new cJSON(cJSONType.Array);
      const level2 = new cJSON(cJSONType.Object);
      const level3 = new cJSON(cJSONType.String);
      
      level3.valueString = 'deep';
      level2.child = level3;
      level1.child = level2;
      root.child = level1;
      
      MemoryOperations.delete(root);
      
      expect(root.child).toBeNull();
      expect(level1.child).toBeNull();
      expect(level2.child).toBeNull();
      expect(level3.valueString).toBeNull();
    });
  });

  describe('duplicate', () => {
    it('should duplicate a simple string node', () => {
      const original = new cJSON(cJSONType.String);
      original.valueString = 'test';
      
      const copy = MemoryOperations.duplicate(original, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.type).toBe(cJSONType.String);
      expect(copy!.valueString).toBe('test');
      expect(copy).not.toBe(original);
    });

    it('should duplicate a number node', () => {
      const original = new cJSON(cJSONType.Number);
      original.valueNumber = 42.5;
      
      const copy = MemoryOperations.duplicate(original, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.type).toBe(cJSONType.Number);
      expect(copy!.valueNumber).toBe(42.5);
    });

    it('should duplicate a boolean node', () => {
      const original = new cJSON(cJSONType.True);
      original.valueBoolean = true;
      
      const copy = MemoryOperations.duplicate(original, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.type).toBe(cJSONType.True);
      expect(copy!.valueBoolean).toBe(true);
    });

    it('should duplicate key name (string property)', () => {
      const original = new cJSON(cJSONType.String);
      original.string = 'myKey';
      original.valueString = 'myValue';
      
      const copy = MemoryOperations.duplicate(original, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.string).toBe('myKey');
      expect(copy!.valueString).toBe('myValue');
    });

    it('should perform deep copy when recurse is true', () => {
      const parent = new cJSON(cJSONType.Array);
      const child1 = new cJSON(cJSONType.Number);
      const child2 = new cJSON(cJSONType.String);
      
      child1.valueNumber = 1;
      child2.valueString = 'two';
      
      parent.child = child1;
      child1.next = child2;
      child2.prev = child1;
      child1.prev = child2; // Mark child2 as last
      
      const copy = MemoryOperations.duplicate(parent, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.child).not.toBeNull();
      expect(copy!.child).not.toBe(child1); // Should be a different object
      expect(copy!.child!.valueNumber).toBe(1);
      expect(copy!.child!.next).not.toBeNull();
      expect(copy!.child!.next).not.toBe(child2); // Should be a different object
      expect(copy!.child!.next!.valueString).toBe('two');
    });

    it('should perform shallow copy when recurse is false', () => {
      const parent = new cJSON(cJSONType.Array);
      const child = new cJSON(cJSONType.Number);
      child.valueNumber = 42;
      
      parent.child = child;
      
      const copy = MemoryOperations.duplicate(parent, false);
      
      expect(copy).not.toBeNull();
      expect(copy!.child).toBe(child); // Should reference the same child
      expect(copy!.isReference).toBe(true); // Should be marked as reference
    });

    it('should copy flags correctly', () => {
      const original = new cJSON(cJSONType.String);
      original.isReference = true;
      original.stringIsConst = true;
      
      const copy = MemoryOperations.duplicate(original, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.isReference).toBe(true);
      expect(copy!.stringIsConst).toBe(true);
    });

    it('should handle null node', () => {
      const copy = MemoryOperations.duplicate(null, true);
      expect(copy).toBeNull();
    });

    it('should duplicate complex nested structures', () => {
      const root = new cJSON(cJSONType.Object);
      const prop1 = new cJSON(cJSONType.String);
      const prop2 = new cJSON(cJSONType.Array);
      const arrayItem = new cJSON(cJSONType.Number);
      
      prop1.string = 'name';
      prop1.valueString = 'John';
      prop2.string = 'scores';
      arrayItem.valueNumber = 95;
      prop2.child = arrayItem;
      
      root.child = prop1;
      prop1.next = prop2;
      prop2.prev = prop1;
      prop1.prev = prop2; // Mark prop2 as last
      
      const copy = MemoryOperations.duplicate(root, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.child).not.toBe(prop1);
      expect(copy!.child!.string).toBe('name');
      expect(copy!.child!.valueString).toBe('John');
      expect(copy!.child!.next).not.toBe(prop2);
      expect(copy!.child!.next!.string).toBe('scores');
      expect(copy!.child!.next!.child).not.toBe(arrayItem);
      expect(copy!.child!.next!.child!.valueNumber).toBe(95);
    });

    it('should handle reference nodes in deep copy', () => {
      const parent = new cJSON(cJSONType.Array);
      const child = new cJSON(cJSONType.String);
      child.valueString = 'referenced';
      
      parent.child = child;
      parent.isReference = true;
      
      const copy = MemoryOperations.duplicate(parent, true);
      
      expect(copy).not.toBeNull();
      expect(copy!.child).toBe(child); // Should reference the same child
      expect(copy!.isReference).toBe(true);
    });
  });

  describe('detachFromParent', () => {
    it('should detach first child from parent', () => {
      const parent = new cJSON(cJSONType.Array);
      const child1 = new cJSON(cJSONType.Number);
      const child2 = new cJSON(cJSONType.String);
      
      child1.valueNumber = 1;
      child2.valueString = 'two';
      
      parent.child = child1;
      child1.next = child2;
      child2.prev = child1;
      child1.prev = child2; // Mark child2 as last
      
      const detached = MemoryOperations.detachFromParent(parent, child1);
      
      expect(detached).toBe(child1);
      expect(parent.child).toBe(child2);
      expect(child1.next).toBeNull();
      expect(child1.prev).toBeNull();
      expect(child2.prev).toBe(child2); // Now child2 is both first and last
    });

    it('should detach middle child from parent', () => {
      const parent = new cJSON(cJSONType.Array);
      const child1 = new cJSON(cJSONType.Number);
      const child2 = new cJSON(cJSONType.String);
      const child3 = new cJSON(cJSONType.True);
      
      parent.child = child1;
      child1.next = child2;
      child2.prev = child1;
      child2.next = child3;
      child3.prev = child2;
      child1.prev = child3; // Mark child3 as last
      
      const detached = MemoryOperations.detachFromParent(parent, child2);
      
      expect(detached).toBe(child2);
      expect(child1.next).toBe(child3);
      expect(child3.prev).toBe(child1);
      expect(child2.next).toBeNull();
      expect(child2.prev).toBeNull();
    });

    it('should detach last child from parent', () => {
      const parent = new cJSON(cJSONType.Array);
      const child1 = new cJSON(cJSONType.Number);
      const child2 = new cJSON(cJSONType.String);
      
      parent.child = child1;
      child1.next = child2;
      child2.prev = child1;
      child1.prev = child2; // Mark child2 as last
      
      const detached = MemoryOperations.detachFromParent(parent, child2);
      
      expect(detached).toBe(child2);
      expect(child1.next).toBeNull();
      expect(parent.child!.prev).toBe(child1); // child1 is now last
      expect(child2.next).toBeNull();
      expect(child2.prev).toBeNull();
    });

    it('should detach only child from parent', () => {
      const parent = new cJSON(cJSONType.Array);
      const child = new cJSON(cJSONType.Number);
      
      parent.child = child;
      child.prev = child; // Mark as last
      
      const detached = MemoryOperations.detachFromParent(parent, child);
      
      expect(detached).toBe(child);
      expect(parent.child).toBeNull();
      expect(child.next).toBeNull();
      expect(child.prev).toBeNull();
    });

    it('should return null for null parent', () => {
      const child = new cJSON(cJSONType.Number);
      const detached = MemoryOperations.detachFromParent(null, child);
      expect(detached).toBeNull();
    });

    it('should return null for null item', () => {
      const parent = new cJSON(cJSONType.Array);
      const detached = MemoryOperations.detachFromParent(parent, null);
      expect(detached).toBeNull();
    });

    it('should return null if item is not in parent list', () => {
      const parent = new cJSON(cJSONType.Array);
      const child1 = new cJSON(cJSONType.Number);
      const orphan = new cJSON(cJSONType.String);
      
      parent.child = child1;
      
      const detached = MemoryOperations.detachFromParent(parent, orphan);
      expect(detached).toBeNull();
    });
  });
});
