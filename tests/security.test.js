/**
 * NutriSense — Security Tests
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Replicate security functions for testing
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  let s = input.trim();
  const patterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /on\w+\s*=\s*["'][^"']*["']/gi,
    /javascript:/gi,
    /data:text\/html/gi,
    /<iframe/gi, /<object/gi, /<embed/gi, /<form/gi
  ];
  for (const p of patterns) s = s.replace(p, '');
  const div = { textContent: '', get innerHTML() { return this.textContent.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); } };
  div.textContent = s;
  return div.innerHTML;
}

function validateFileUpload(file, maxSizeMB = 10) {
  const errors = [];
  const allowed = ['image/jpeg','image/png','image/webp','image/heic'];
  if (!allowed.includes(file.type)) errors.push(`Invalid file type: ${file.type}`);
  if (file.size > maxSizeMB * 1024 * 1024) errors.push('File too large');
  return { valid: errors.length === 0, errors };
}

describe('Input Sanitization', () => {
  it('should remove script tags', () => {
    const result = sanitizeInput('Hello <script>alert("xss")</script> World');
    assert.ok(!result.includes('<script'), `Should not contain script: ${result}`);
    assert.ok(!result.includes('alert'), `Should not contain alert: ${result}`);
  });

  it('should remove event handlers', () => {
    const result = sanitizeInput('Click <img onerror="alert(1)" src=x>');
    assert.ok(!result.includes('onerror'), `Should not contain onerror: ${result}`);
  });

  it('should remove javascript: protocol', () => {
    const result = sanitizeInput('javascript:alert(1)');
    assert.ok(!result.includes('javascript:'), `Should not contain javascript: ${result}`);
  });

  it('should handle empty and non-string inputs', () => {
    assert.equal(sanitizeInput(''), '');
    assert.equal(sanitizeInput(null), '');
    assert.equal(sanitizeInput(undefined), '');
    assert.equal(sanitizeInput(123), '');
  });

  it('should preserve safe text', () => {
    const result = sanitizeInput('I had dal chawal for lunch');
    assert.equal(result, 'I had dal chawal for lunch');
  });

  it('should handle unicode (Hindi/Marathi)', () => {
    const result = sanitizeInput('मैंने दाल चावल खाया');
    assert.ok(result.includes('दाल'), 'Should preserve Hindi text');
  });

  it('should block iframe injection', () => {
    const result = sanitizeInput('test <iframe src="evil.com"></iframe> end');
    assert.ok(!result.includes('<iframe'), 'Should not contain iframe');
  });
});

describe('File Upload Validation', () => {
  it('should accept valid JPEG', () => {
    const result = validateFileUpload({ type: 'image/jpeg', size: 5 * 1024 * 1024 });
    assert.equal(result.valid, true);
  });

  it('should reject non-image files', () => {
    const result = validateFileUpload({ type: 'text/html', size: 1024 });
    assert.equal(result.valid, false);
    assert.ok(result.errors[0].includes('Invalid file type'));
  });

  it('should reject oversized files', () => {
    const result = validateFileUpload({ type: 'image/png', size: 15 * 1024 * 1024 });
    assert.equal(result.valid, false);
  });

  it('should accept WebP', () => {
    const result = validateFileUpload({ type: 'image/webp', size: 2 * 1024 * 1024 });
    assert.equal(result.valid, true);
  });
});
