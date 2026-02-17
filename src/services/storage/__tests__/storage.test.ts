import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LocalStorageAdapter } from '../LocalStorageAdapter';

describe('LocalStorageAdapter', () => {
  let adapter: LocalStorageAdapter;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    adapter = new LocalStorageAdapter();
  });

  describe('save and load', () => {
    it('should save and load data correctly', async () => {
      const testData = { name: 'Test', value: 42 };
      const key = 'test-key';

      await adapter.save(key, testData);
      const loaded = await adapter.load<typeof testData>(key);

      expect(loaded).toEqual(testData);
    });

    it('should save and load primitive values', async () => {
      await adapter.save('string', 'hello');
      await adapter.save('number', 123);
      await adapter.save('boolean', true);
      await adapter.save('null', null);

      expect(await adapter.load('string')).toBe('hello');
      expect(await adapter.load('number')).toBe(123);
      expect(await adapter.load('boolean')).toBe(true);
      expect(await adapter.load('null')).toBe(null);
    });

    it('should save and load complex nested objects', async () => {
      const complexData = {
        mystlings: [
          { id: '1', name: 'Dragon', health: 10 },
          { id: '2', name: 'Phoenix', health: 8 },
        ],
        resources: {
          silver: 100,
          essence: 50,
        },
      };

      await adapter.save('game-state', complexData);
      const loaded = await adapter.load<typeof complexData>('game-state');

      expect(loaded).toEqual(complexData);
    });

    it('should save and load arrays', async () => {
      const arrayData = [1, 2, 3, 4, 5];

      await adapter.save('array', arrayData);
      const loaded = await adapter.load<number[]>('array');

      expect(loaded).toEqual(arrayData);
    });

    it('should prefix keys correctly', async () => {
      await adapter.save('test', { value: 1 });

      // Check that the key is stored with prefix
      const rawValue = localStorage.getItem('dragon-eclipse:test');
      expect(rawValue).toBe('{"value":1}');
    });
  });

  describe('load with missing keys', () => {
    it('should return null for non-existent keys', async () => {
      const result = await adapter.load('non-existent-key');
      expect(result).toBeNull();
    });

    it('should return null after deleting a key', async () => {
      await adapter.save('temp', { data: 'test' });
      await adapter.delete('temp');

      const result = await adapter.load('temp');
      expect(result).toBeNull();
    });
  });

  describe('corrupted data handling', () => {
    it('should throw error for corrupted JSON data', async () => {
      // Manually insert invalid JSON
      localStorage.setItem('dragon-eclipse:corrupted', '{invalid json}');

      await expect(adapter.load('corrupted')).rejects.toThrow(
        'Failed to parse stored data for key: corrupted'
      );
    });

    it('should throw error for malformed JSON', async () => {
      localStorage.setItem('dragon-eclipse:malformed', '{"incomplete": ');

      await expect(adapter.load('malformed')).rejects.toThrow(
        'Failed to parse stored data for key: malformed'
      );
    });
  });

  describe('delete', () => {
    it('should delete a specific key', async () => {
      await adapter.save('key1', { value: 1 });
      await adapter.save('key2', { value: 2 });

      await adapter.delete('key1');

      expect(await adapter.load('key1')).toBeNull();
      expect(await adapter.load('key2')).toEqual({ value: 2 });
    });

    it('should not throw error when deleting non-existent key', async () => {
      await expect(adapter.delete('non-existent')).resolves.not.toThrow();
    });
  });

  describe('clear', () => {
    it('should clear all keys with prefix', async () => {
      await adapter.save('key1', { value: 1 });
      await adapter.save('key2', { value: 2 });
      await adapter.save('key3', { value: 3 });

      await adapter.clear();

      expect(await adapter.load('key1')).toBeNull();
      expect(await adapter.load('key2')).toBeNull();
      expect(await adapter.load('key3')).toBeNull();
    });

    it('should only clear keys with dragon-eclipse prefix', async () => {
      // Add a key without the prefix
      localStorage.setItem('other-app:data', 'should remain');

      await adapter.save('app-data', { value: 1 });
      await adapter.clear();

      expect(await adapter.load('app-data')).toBeNull();
      expect(localStorage.getItem('other-app:data')).toBe('should remain');
    });

    it('should work on empty storage', async () => {
      await expect(adapter.clear()).resolves.not.toThrow();
    });
  });

  describe('quota exceeded handling', () => {
    it('should throw specific error when quota is exceeded', async () => {
      // Mock localStorage.setItem to throw QuotaExceededError
      const originalSetItem = localStorage.setItem;
      const quotaError = new DOMException('Quota exceeded', 'QuotaExceededError');

      localStorage.setItem = vi.fn(() => {
        throw quotaError;
      });

      await expect(adapter.save('large-data', { data: 'x'.repeat(10000) }))
        .rejects.toThrow('Storage quota exceeded');

      localStorage.setItem = originalSetItem;
    });

    it('should rethrow non-quota errors', async () => {
      const originalSetItem = localStorage.setItem;
      const otherError = new Error('Some other error');

      localStorage.setItem = vi.fn(() => {
        throw otherError;
      });

      await expect(adapter.save('data', { value: 1 }))
        .rejects.toThrow('Some other error');

      localStorage.setItem = originalSetItem;
    });
  });

  describe('type safety', () => {
    it('should maintain type information through load', async () => {
      interface UserData {
        name: string;
        age: number;
        active: boolean;
      }

      const userData: UserData = {
        name: 'John',
        age: 30,
        active: true,
      };

      await adapter.save('user', userData);
      const loaded = await adapter.load<UserData>('user');

      // TypeScript should infer the correct type
      expect(loaded?.name).toBe('John');
      expect(loaded?.age).toBe(30);
      expect(loaded?.active).toBe(true);
    });
  });

  describe('async operations', () => {
    it('should handle multiple concurrent operations', async () => {
      const operations = [
        adapter.save('key1', { value: 1 }),
        adapter.save('key2', { value: 2 }),
        adapter.save('key3', { value: 3 }),
      ];

      await Promise.all(operations);

      const results = await Promise.all([
        adapter.load('key1'),
        adapter.load('key2'),
        adapter.load('key3'),
      ]);

      expect(results).toEqual([
        { value: 1 },
        { value: 2 },
        { value: 3 },
      ]);
    });
  });
});

