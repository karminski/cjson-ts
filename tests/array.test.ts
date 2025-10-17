import { describe, it, expect } from 'vitest';
import { cJSON } from '../src/core/cJSON';
import { cJSONType } from '../src/core/types';
import { ArrayOperations } from '../src/core/array';

describe('ArrayOperations', () => {
  describe('getSize', () => {
    it('should return 0 for null array', () => {
      expect(ArrayOperations.getSize(null)).toBe(0);
    });

    it('should return 0 for empty array', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.getSize(array)).toBe(0);
    });

    it('should return correct size for array with elements', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      const item2 = new cJSON(cJSONType.String);
      const item3 = new cJSON(cJSONType.True);

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);
      ArrayOperations.addItem(array, item3);

      expect(ArrayOperations.getSize(array)).toBe(3);
    });
  });

  describe('getItem', () => {
    it('should return null for null array', () => {
      expect(ArrayOperations.getItem(null, 0)).toBeNull();
    });

    it('should return null for negative index', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.getItem(array, -1)).toBeNull();
    });

    it('should return null for empty array', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.getItem(array, 0)).toBeNull();
    });

    it('should return correct item by index', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      item1.valueNumber = 1;
      const item2 = new cJSON(cJSONType.Number);
      item2.valueNumber = 2;
      const item3 = new cJSON(cJSONType.Number);
      item3.valueNumber = 3;

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);
      ArrayOperations.addItem(array, item3);

      expect(ArrayOperations.getItem(array, 0)).toBe(item1);
      expect(ArrayOperations.getItem(array, 1)).toBe(item2);
      expect(ArrayOperations.getItem(array, 2)).toBe(item3);
    });

    it('should return null for out of bounds index', () => {
      const array = new cJSON(cJSONType.Array);
      const item = new cJSON(cJSONType.Number);
      ArrayOperations.addItem(array, item);

      expect(ArrayOperations.getItem(array, 5)).toBeNull();
    });
  });

  describe('addItem', () => {
    it('should return false for null array', () => {
      const item = new cJSON(cJSONType.Number);
      expect(ArrayOperations.addItem(null, item)).toBe(false);
    });

    it('should return false for null item', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.addItem(array, null)).toBe(false);
    });

    it('should return false when array equals item', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.addItem(array, array)).toBe(false);
    });

    it('should add item to empty array', () => {
      const array = new cJSON(cJSONType.Array);
      const item = new cJSON(cJSONType.Number);
      item.valueNumber = 42;

      expect(ArrayOperations.addItem(array, item)).toBe(true);
      expect(array.child).toBe(item);
      expect(item.prev).toBe(item); // Points to itself as last
      expect(item.next).toBeNull();
    });

    it('should append items to array', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      item1.valueNumber = 1;
      const item2 = new cJSON(cJSONType.Number);
      item2.valueNumber = 2;
      const item3 = new cJSON(cJSONType.Number);
      item3.valueNumber = 3;

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);
      ArrayOperations.addItem(array, item3);

      expect(array.child).toBe(item1);
      expect(item1.next).toBe(item2);
      expect(item2.next).toBe(item3);
      expect(item3.next).toBeNull();
      expect(array.child?.prev).toBe(item3); // Last item
    });
  });

  describe('insertItem', () => {
    it('should return false for negative index', () => {
      const array = new cJSON(cJSONType.Array);
      const item = new cJSON(cJSONType.Number);
      expect(ArrayOperations.insertItem(array, -1, item)).toBe(false);
    });

    it('should return false for null item', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.insertItem(array, 0, null)).toBe(false);
    });

    it('should insert at beginning of array', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      item1.valueNumber = 1;
      const item2 = new cJSON(cJSONType.Number);
      item2.valueNumber = 2;

      ArrayOperations.addItem(array, item1);
      ArrayOperations.insertItem(array, 0, item2);

      expect(array.child).toBe(item2);
      expect(item2.next).toBe(item1);
      expect(item1.prev).toBe(item2);
    });

    it('should insert in middle of array', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      item1.valueNumber = 1;
      const item2 = new cJSON(cJSONType.Number);
      item2.valueNumber = 2;
      const item3 = new cJSON(cJSONType.Number);
      item3.valueNumber = 3;

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item3);
      ArrayOperations.insertItem(array, 1, item2);

      expect(ArrayOperations.getItem(array, 0)).toBe(item1);
      expect(ArrayOperations.getItem(array, 1)).toBe(item2);
      expect(ArrayOperations.getItem(array, 2)).toBe(item3);
    });

    it('should append when index is beyond array length', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      const item2 = new cJSON(cJSONType.Number);

      ArrayOperations.addItem(array, item1);
      ArrayOperations.insertItem(array, 10, item2);

      expect(ArrayOperations.getSize(array)).toBe(2);
      expect(ArrayOperations.getItem(array, 1)).toBe(item2);
    });
  });

  describe('replaceItem', () => {
    it('should return false for negative index', () => {
      const array = new cJSON(cJSONType.Array);
      const item = new cJSON(cJSONType.Number);
      expect(ArrayOperations.replaceItem(array, -1, item)).toBe(false);
    });

    it('should return false for null replacement', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.replaceItem(array, 0, null)).toBe(false);
    });

    it('should replace item at index', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      item1.valueNumber = 1;
      const item2 = new cJSON(cJSONType.Number);
      item2.valueNumber = 2;
      const replacement = new cJSON(cJSONType.String);
      replacement.valueString = 'replaced';

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);
      ArrayOperations.replaceItem(array, 0, replacement);

      expect(ArrayOperations.getItem(array, 0)).toBe(replacement);
      expect(ArrayOperations.getItem(array, 1)).toBe(item2);
      expect(ArrayOperations.getSize(array)).toBe(2);
    });
  });

  describe('detachItem', () => {
    it('should return null for negative index', () => {
      const array = new cJSON(cJSONType.Array);
      expect(ArrayOperations.detachItem(array, -1)).toBeNull();
    });

    it('should detach first item', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      const item2 = new cJSON(cJSONType.Number);

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);

      const detached = ArrayOperations.detachItem(array, 0);

      expect(detached).toBe(item1);
      expect(array.child).toBe(item2);
      expect(item1.next).toBeNull();
      expect(item1.prev).toBeNull();
    });

    it('should detach middle item', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      const item2 = new cJSON(cJSONType.Number);
      const item3 = new cJSON(cJSONType.Number);

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);
      ArrayOperations.addItem(array, item3);

      const detached = ArrayOperations.detachItem(array, 1);

      expect(detached).toBe(item2);
      expect(item1.next).toBe(item3);
      expect(item3.prev).toBe(item1);
      expect(item2.next).toBeNull();
      expect(item2.prev).toBeNull();
    });

    it('should detach last item', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      const item2 = new cJSON(cJSONType.Number);

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);

      const detached = ArrayOperations.detachItem(array, 1);

      expect(detached).toBe(item2);
      expect(item1.next).toBeNull();
      expect(array.child?.prev).toBe(item1);
    });
  });

  describe('deleteItem', () => {
    it('should delete item from array', () => {
      const array = new cJSON(cJSONType.Array);
      const item1 = new cJSON(cJSONType.Number);
      const item2 = new cJSON(cJSONType.Number);
      const item3 = new cJSON(cJSONType.Number);

      ArrayOperations.addItem(array, item1);
      ArrayOperations.addItem(array, item2);
      ArrayOperations.addItem(array, item3);

      ArrayOperations.deleteItem(array, 1);

      expect(ArrayOperations.getSize(array)).toBe(2);
      expect(ArrayOperations.getItem(array, 0)).toBe(item1);
      expect(ArrayOperations.getItem(array, 1)).toBe(item3);
    });

    it('should handle deleting from empty array', () => {
      const array = new cJSON(cJSONType.Array);
      expect(() => ArrayOperations.deleteItem(array, 0)).not.toThrow();
    });
  });
});
