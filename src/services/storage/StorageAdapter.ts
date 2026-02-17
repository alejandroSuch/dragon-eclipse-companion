/**
 * Storage Adapter Interface
 *
 * Abstraction layer for storage operations that allows easy switching
 * between different storage backends (localStorage, Firestore, etc.)
 */
export interface StorageAdapter {
  /**
   * Save data to storage
   * @param key - Storage key
   * @param data - Data to save (will be JSON serialized)
   */
  save(key: string, data: unknown): Promise<void>;

  /**
   * Load data from storage
   * @param key - Storage key
   * @returns Parsed data or null if key doesn't exist
   */
  load<T>(key: string): Promise<T | null>;

  /**
   * Delete a specific key from storage
   * @param key - Storage key to delete
   */
  delete(key: string): Promise<void>;

  /**
   * Clear all storage keys managed by this adapter
   */
  clear(): Promise<void>;
}

