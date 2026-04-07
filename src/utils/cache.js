/**
 * NutriSense — Cache Utility
 * In-memory + localStorage cache for API responses
 * Prevents duplicate Gemini API calls for the same food
 */

const CACHE_PREFIX = 'nutrisense_cache_';
const CACHE_INDEX_KEY = 'nutrisense_cache_index';
const MAX_CACHE_ENTRIES = 50;
const DEFAULT_TTL = 24 * 60 * 60 * 1000; // 24 hours

// In-memory cache for current session
const memoryCache = new Map();

/**
 * Generate a cache key from input
 * @param {string} type - Cache type (e.g., 'food_analysis', 'meal_plan')
 * @param {string} input - Input to hash
 * @returns {string} Cache key
 */
function generateKey(type, input) {
  // Simple hash for the input
  let hash = 0;
  const str = `${type}:${input}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return `${CACHE_PREFIX}${type}_${Math.abs(hash).toString(36)}`;
}

/**
 * Get data from cache (memory first, then localStorage)
 * @param {string} type - Cache type
 * @param {string} input - Original input
 * @returns {any|null} Cached data or null
 */
export function cacheGet(type, input) {
  const key = generateKey(type, input);
  
  // Check memory cache first (faster)
  if (memoryCache.has(key)) {
    const entry = memoryCache.get(key);
    if (Date.now() < entry.expiry) {
      return entry.data;
    }
    memoryCache.delete(key);
  }
  
  // Check localStorage
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const entry = JSON.parse(stored);
      if (Date.now() < entry.expiry) {
        // Promote to memory cache
        memoryCache.set(key, entry);
        return entry.data;
      }
      // Expired — clean up
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore parse/access errors
  }
  
  return null;
}

/**
 * Set data in cache (both memory and localStorage)
 * @param {string} type - Cache type
 * @param {string} input - Original input
 * @param {any} data - Data to cache
 * @param {number} ttl - Time to live in ms (default: 24h)
 */
export function cacheSet(type, input, data, ttl = DEFAULT_TTL) {
  const key = generateKey(type, input);
  const entry = {
    data,
    expiry: Date.now() + ttl,
    type,
    createdAt: Date.now()
  };
  
  // Store in memory
  memoryCache.set(key, entry);
  
  // Store in localStorage
  try {
    localStorage.setItem(key, JSON.stringify(entry));
    updateCacheIndex(key);
  } catch (e) {
    // Storage full — evict oldest entries
    if (e.name === 'QuotaExceededError') {
      evictOldest(5);
      try {
        localStorage.setItem(key, JSON.stringify(entry));
        updateCacheIndex(key);
      } catch {
        // Give up on localStorage, memory cache still works
      }
    }
  }
}

/**
 * Invalidate a specific cache entry
 */
export function cacheInvalidate(type, input) {
  const key = generateKey(type, input);
  memoryCache.delete(key);
  try {
    localStorage.removeItem(key);
  } catch { /* ignore */ }
}

/**
 * Clear all cache entries
 */
export function cacheClear() {
  memoryCache.clear();
  try {
    const index = getCacheIndex();
    for (const key of index) {
      localStorage.removeItem(key);
    }
    localStorage.removeItem(CACHE_INDEX_KEY);
  } catch { /* ignore */ }
}

/**
 * Get cache statistics
 */
export function cacheStats() {
  const index = getCacheIndex();
  let totalSize = 0;
  let validCount = 0;
  let expiredCount = 0;
  
  for (const key of index) {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        totalSize += stored.length;
        const entry = JSON.parse(stored);
        if (Date.now() < entry.expiry) {
          validCount++;
        } else {
          expiredCount++;
        }
      }
    } catch { /* ignore */ }
  }
  
  return {
    memoryEntries: memoryCache.size,
    storageEntries: index.length,
    validEntries: validCount,
    expiredEntries: expiredCount,
    approximateSizeKB: Math.round(totalSize / 1024)
  };
}

// ── Internal helpers ──

function getCacheIndex() {
  try {
    const stored = localStorage.getItem(CACHE_INDEX_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function updateCacheIndex(key) {
  const index = getCacheIndex();
  if (!index.includes(key)) {
    index.push(key);
    // Enforce max entries
    while (index.length > MAX_CACHE_ENTRIES) {
      const oldest = index.shift();
      localStorage.removeItem(oldest);
      memoryCache.delete(oldest);
    }
    localStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(index));
  }
}

function evictOldest(count = 5) {
  const index = getCacheIndex();
  const toRemove = index.splice(0, count);
  for (const key of toRemove) {
    localStorage.removeItem(key);
    memoryCache.delete(key);
  }
  localStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(index));
}
