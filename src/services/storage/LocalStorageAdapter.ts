import { StorageAdapter } from './StorageAdapter';

/**
 * LocalStorage implementation of StorageAdapter
 *
 * Uses browser's localStorage with a prefix to namespace all keys.
 * All operations are async to maintain interface compatibility with
 * future cloud storage implementations.
 */
export class LocalStorageAdapter implements StorageAdapter {
  private readonly prefix = 'dragon-eclipse:';

  /**
   * Save data to localStorage with JSON serialization
   * @throws Error if storage quota is exceeded
   */
  async save(key: string, data: unknown): Promise<void> {
    try {
      const prefixedKey = this.prefix + key;
      const serialized = JSON.stringify(data);
      localStorage.setItem(prefixedKey, serialized);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded');
      }
      throw error;
    }
  }

  /**
   * Load data from localStorage with JSON deserialization
   * @returns Parsed data or null if key doesn't exist
   * @throws Error if stored data is not valid JSON
   */
  async load<T>(key: string): Promise<T | null> {
    try {
      const prefixedKey = this.prefix + key;
      const item = localStorage.getItem(prefixedKey);

      if (item === null) {
        return null;
      }

      return JSON.parse(item) as T;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(`Failed to parse stored data for key: ${key}`);
      }
      throw error;
    }
  }

  /**
   * Delete a specific key from localStorage
   */
  async delete(key: string): Promise<void> {
    const prefixedKey = this.prefix + key;
    localStorage.removeItem(prefixedKey);
  }

  /**
   * Clear all keys with the dragon-eclipse prefix
   */
  async clear(): Promise<void> {
    const keysToRemove: string[] = [];

    // Collect all keys that start with the prefix
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(this.prefix)) {
        keysToRemove.push(key);
      }
    }

    // Remove collected keys
    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });
  }
}

// Export a singleton instance for easy use
export const storageAdapter = new LocalStorageAdapter();

