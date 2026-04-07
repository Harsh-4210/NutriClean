/**
 * NutriSense — Security Utilities
 * CSP enforcement, input sanitization, API key validation, rate limiting
 */

// ── Input Sanitization ──
const DANGEROUS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /on\w+\s*=\s*["'][^"']*["']/gi,
  /javascript:/gi,
  /data:text\/html/gi,
  /<iframe/gi,
  /<object/gi,
  /<embed/gi,
  /<form/gi
];

/**
 * Sanitize user input to prevent XSS
 * @param {string} input - Raw user input
 * @returns {string} Sanitized input
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  let sanitized = input.trim();
  
  // Remove dangerous patterns
  for (const pattern of DANGEROUS_PATTERNS) {
    sanitized = sanitized.replace(pattern, '');
  }
  
  // Encode HTML entities
  const div = document.createElement('div');
  div.textContent = sanitized;
  return div.innerHTML;
}

/**
 * Sanitize input for display (preserves some formatting)
 */
export function sanitizeForDisplay(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// ── API Key Validation ──
/**
 * Validate that required API keys are present
 * @returns {{ valid: boolean, missing: string[] }}
 */
export function validateApiKeys() {
  const required = {
    'VITE_GEMINI_API_KEY': import.meta.env.VITE_GEMINI_API_KEY,
    'VITE_FIREBASE_API_KEY': import.meta.env.VITE_FIREBASE_API_KEY,
  };

  const missing = [];
  for (const [name, value] of Object.entries(required)) {
    if (!value || value === 'undefined' || value.startsWith('YOUR_')) {
      missing.push(name);
    }
  }

  return {
    valid: missing.length === 0,
    missing
  };
}

// ── Rate Limiting (Token Bucket via localStorage) ──
const RATE_LIMIT_KEY = 'nutrisense_rate_limit';

/**
 * Token bucket rate limiter
 */
class RateLimiter {
  constructor(maxTokens = 20, refillRate = 1, refillInterval = 3000) {
    this.maxTokens = maxTokens;
    this.refillRate = refillRate;
    this.refillInterval = refillInterval;
  }

  _getState() {
    try {
      const stored = localStorage.getItem(RATE_LIMIT_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Ignore parse errors
    }
    return { tokens: this.maxTokens, lastRefill: Date.now() };
  }

  _setState(state) {
    try {
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(state));
    } catch {
      // Storage might be full
    }
  }

  /**
   * Try to consume a token. Returns true if allowed, false if rate limited.
   */
  tryConsume() {
    const state = this._getState();
    const now = Date.now();
    const elapsed = now - state.lastRefill;
    const tokensToAdd = Math.floor(elapsed / this.refillInterval) * this.refillRate;
    
    state.tokens = Math.min(this.maxTokens, state.tokens + tokensToAdd);
    if (tokensToAdd > 0) {
      state.lastRefill = now;
    }

    if (state.tokens > 0) {
      state.tokens--;
      this._setState(state);
      return true;
    }

    this._setState(state);
    return false;
  }

  /**
   * Get remaining tokens
   */
  remaining() {
    return this._getState().tokens;
  }
}

// Singleton rate limiter for API calls
export const apiRateLimiter = new RateLimiter(20, 1, 3000);

// Stricter rate limiter for Gemini API (expensive calls)
export const geminiRateLimiter = new RateLimiter(10, 1, 6000);

// ── Secure Data Handling ──
/**
 * Clear sensitive data from memory
 */
export function clearSensitiveData(obj) {
  if (typeof obj === 'object' && obj !== null) {
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'string') {
        obj[key] = '';
      }
      delete obj[key];
    }
  }
}

/**
 * Validate file upload (type and size)
 */
export function validateFileUpload(file, maxSizeMB = 10) {
  const errors = [];
  
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
  if (!allowedTypes.includes(file.type)) {
    errors.push(`Invalid file type: ${file.type}. Allowed: JPG, PNG, WebP, HEIC`);
  }
  
  const maxSize = maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    errors.push(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Max: ${maxSizeMB}MB`);
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Log security events
 */
export function logSecurityEvent(event, details = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    event,
    ...details
  };
  
  if (import.meta.env.DEV) {
    console.warn('[Security]', entry);
  }
  
  // In production, you'd send this to a logging service
}
