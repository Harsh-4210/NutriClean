/**
 * NutriSense — Gemini Response Parser Tests
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Replicate parseGeminiResponse for testing
function parseGeminiResponse(text) {
  if (!text) throw new Error('Empty response from AI');
  let cleaned = text.trim();
  cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
  cleaned = cleaned.trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1) throw new Error('No JSON object found in response');
  cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  try { return JSON.parse(cleaned); }
  catch {
    cleaned = cleaned.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']').replace(/'/g, '"').replace(/[\r\n\t]/g, ' ');
    try { return JSON.parse(cleaned); }
    catch { throw new Error('Failed to parse AI response'); }
  }
}

describe('Gemini Response Parser', () => {
  it('should parse clean JSON', () => {
    const result = parseGeminiResponse('{"name": "Dal", "calories": 180}');
    assert.equal(result.name, 'Dal');
    assert.equal(result.calories, 180);
  });

  it('should handle code fences', () => {
    const result = parseGeminiResponse('```json\n{"name": "Roti", "calories": 104}\n```');
    assert.equal(result.name, 'Roti');
  });

  it('should handle leading text before JSON', () => {
    const result = parseGeminiResponse('Here is the analysis:\n{"name": "Biryani", "calories": 450}');
    assert.equal(result.name, 'Biryani');
    assert.equal(result.calories, 450);
  });

  it('should handle trailing commas', () => {
    const result = parseGeminiResponse('{"name": "Samosa", "calories": 260,}');
    assert.equal(result.name, 'Samosa');
  });

  it('should throw on empty input', () => {
    assert.throws(() => parseGeminiResponse(''), /Empty response/);
    assert.throws(() => parseGeminiResponse(null), /Empty response/);
  });

  it('should throw on non-JSON input', () => {
    assert.throws(() => parseGeminiResponse('This is not JSON at all'), /No JSON object/);
  });

  it('should parse nested objects', () => {
    const input = '{"name":"Paneer","micronutrients":{"calcium":"20% DV","iron":"5% DV"},"alternatives":[{"name":"Tofu","reason":"Lower fat"}]}';
    const result = parseGeminiResponse(input);
    assert.equal(result.micronutrients.calcium, '20% DV');
    assert.equal(result.alternatives[0].name, 'Tofu');
  });

  it('should handle single quotes (from some LLMs)', () => {
    const result = parseGeminiResponse("{'name': 'Chai', 'calories': 80}");
    assert.equal(result.name, 'Chai');
  });
});
