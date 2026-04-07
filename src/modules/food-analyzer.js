/**
 * NutriSense — Food Analyzer Module
 * Handles camera capture, image upload, voice input, text input, and AI analysis
 */

import { analyzeFoodImage, analyzeFoodText } from '../services/gemini.js';
import { lookupIndianFood } from '../data/indian-foods.js';
import { saveMealLog } from '../services/firebase.js';
import { compressImage, showToast } from '../utils/helpers.js';
import { sanitizeInput, validateFileUpload } from '../utils/security.js';
import { announce } from '../utils/accessibility.js';

let currentAnalysis = null;
let currentImageBase64 = null;
let speechRecognition = null;

/**
 * Initialize the Food Analyzer module
 */
export function initFoodAnalyzer() {
  setupUploadZone();
  setupTextInput();
  setupVoiceInput();
  setupActionButtons();
}

// ── Upload Zone ──
function setupUploadZone() {
  const zone = document.getElementById('upload-zone');
  const fileInput = document.getElementById('file-input');
  const cameraBtn = document.getElementById('btn-camera');

  if (!zone || !fileInput) return;

  // Click to upload
  zone.addEventListener('click', () => fileInput.click());
  
  // Keyboard accessible
  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });

  // File selected
  fileInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) {
      handleFileUpload(e.target.files[0]);
    }
  });

  // Drag and drop
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('dragover');
  });

  zone.addEventListener('dragleave', () => {
    zone.classList.remove('dragover');
  });

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('dragover');
    if (e.dataTransfer.files?.[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  });

  // Camera button (mobile)
  if (cameraBtn) {
    cameraBtn.addEventListener('click', () => fileInput.click());
  }
}

async function handleFileUpload(file) {
  // Validate file
  const validation = validateFileUpload(file);
  if (!validation.valid) {
    showToast(validation.errors[0], 'error');
    return;
  }

  try {
    // Show preview
    const preview = document.getElementById('food-preview');
    const placeholder = document.getElementById('upload-placeholder');
    
    const reader = new FileReader();
    reader.onload = (e) => {
      if (preview) {
        preview.src = e.target.result;
        preview.style.display = 'block';
      }
      if (placeholder) placeholder.style.display = 'none';
    };
    reader.readAsDataURL(file);

    // Compress and analyze
    announce('Analyzing your food photo...');
    showAnalysisLoading(true);
    
    currentImageBase64 = await compressImage(file);
    const analysis = await analyzeFoodImage(currentImageBase64);
    
    displayAnalysis(analysis);
    announce(`Analysis complete. ${analysis.name}, ${analysis.calories} calories.`);
  } catch (error) {
    showToast(error.message || 'Failed to analyze image', 'error');
    showAnalysisLoading(false);
  }
}

// ── Text Input ──
function setupTextInput() {
  const textInput = document.getElementById('food-text-input');
  const analyzeBtn = document.getElementById('btn-analyze-text');

  if (!textInput || !analyzeBtn) return;

  analyzeBtn.addEventListener('click', () => handleTextAnalysis(textInput.value));
  
  textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleTextAnalysis(textInput.value);
    }
  });
}

async function handleTextAnalysis(text) {
  const sanitized = sanitizeInput(text);
  if (!sanitized.trim()) {
    showToast('Please describe your food', 'warning');
    return;
  }

  try {
    announce('Analyzing your meal description...');
    showAnalysisLoading(true);

    // Check Indian food database first for instant results
    const indianMatch = lookupIndianFood(sanitized);
    
    let analysis;
    if (indianMatch) {
      // Supplement with local data for speed
      analysis = {
        ...indianMatch,
        healthScore: calculateQuickHealthScore(indianMatch),
        healthCategory: getHealthCategory(calculateQuickHealthScore(indianMatch)),
        insights: generateLocalInsights(indianMatch),
        alternatives: generateLocalAlternatives(indianMatch),
        micronutrients: {
          vitaminA: '8% DV', vitaminC: '5% DV', vitaminD: '0% DV',
          calcium: '10% DV', iron: '15% DV', potassium: '8% DV'
        },
        ingredients: [],
        isIndianFood: true,
        dietaryFlags: indianMatch.diet || []
      };
      
      // Also fire Gemini call to get richer data (async, will update if better)
      analyzeFoodText(sanitized).then(geminiResult => {
        if (geminiResult && geminiResult.insights) {
          // Merge Gemini insights with local data
          analysis.insights = geminiResult.insights;
          analysis.alternatives = geminiResult.alternatives || analysis.alternatives;
          analysis.micronutrients = geminiResult.micronutrients || analysis.micronutrients;
          displayAnalysis(analysis);
        }
      }).catch(() => { /* Local data is sufficient */ });
    } else {
      analysis = await analyzeFoodText(sanitized);
    }

    displayAnalysis(analysis);
    announce(`Analysis complete. ${analysis.name}, ${analysis.calories} calories.`);
  } catch (error) {
    showToast(error.message || 'Failed to analyze food', 'error');
    showAnalysisLoading(false);
  }
}

// ── Voice Input ──
function setupVoiceInput() {
  const voiceBtn = document.getElementById('btn-voice-input');
  const voiceStatus = document.getElementById('voice-status');
  const chatVoiceBtn = document.getElementById('btn-chat-voice');

  if (!voiceBtn) return;

  // Check browser support
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceBtn.style.display = 'none';
    if (chatVoiceBtn) chatVoiceBtn.style.display = 'none';
    return;
  }

  voiceBtn.addEventListener('click', () => {
    toggleVoiceInput('food-text-input', voiceStatus);
  });
}

function toggleVoiceInput(inputId, statusEl) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (speechRecognition) {
    speechRecognition.stop();
    speechRecognition = null;
    if (statusEl) statusEl.style.display = 'none';
    return;
  }

  speechRecognition = new SpeechRecognition();
  speechRecognition.lang = 'en-IN'; // English (India)
  speechRecognition.continuous = false;
  speechRecognition.interimResults = true;

  if (statusEl) statusEl.style.display = 'block';
  announce('Voice input active. Describe your meal.');

  speechRecognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map(r => r[0].transcript)
      .join('');
    
    const input = document.getElementById(inputId);
    if (input) input.value = transcript;
  };

  speechRecognition.onend = () => {
    speechRecognition = null;
    if (statusEl) statusEl.style.display = 'none';
    
    // Auto-analyze after voice input
    const input = document.getElementById(inputId);
    if (input?.value.trim()) {
      if (inputId === 'food-text-input') {
        handleTextAnalysis(input.value);
      }
    }
  };

  speechRecognition.onerror = (e) => {
    console.error('[Voice] Error:', e.error);
    speechRecognition = null;
    if (statusEl) statusEl.style.display = 'none';
    if (e.error !== 'no-speech') {
      showToast('Voice input error. Please try again.', 'error');
    }
  };

  speechRecognition.start();
}

// Export for use in chat module
export { toggleVoiceInput };

// ── Action Buttons ──
function setupActionButtons() {
  const saveBtn = document.getElementById('btn-save-meal');
  const newBtn = document.getElementById('btn-new-analysis');

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      if (!currentAnalysis) return;
      
      try {
        await saveMealLog({
          name: currentAnalysis.name,
          cuisine: currentAnalysis.cuisine,
          nutrition: {
            calories: currentAnalysis.calories,
            protein: currentAnalysis.protein,
            carbs: currentAnalysis.carbs,
            fat: currentAnalysis.fat,
            fiber: currentAnalysis.fiber,
            sugar: currentAnalysis.sugar
          },
          healthScore: currentAnalysis.healthScore,
          mealTime: getMealTime()
        });
        
        showToast('Meal saved to your log! 🎉', 'success');
        announce('Meal saved successfully');
        
        // Dispatch event for dashboard to update
        window.dispatchEvent(new CustomEvent('meal-logged'));
      } catch (error) {
        showToast('Failed to save meal', 'error');
      }
    });
  }

  if (newBtn) {
    newBtn.addEventListener('click', resetAnalyzer);
  }
}

// ── Display Functions ──
function showAnalysisLoading(show) {
  const results = document.getElementById('analysis-results');
  const loading = document.getElementById('analysis-loading');
  
  if (results) results.style.display = show ? 'none' : 'flex';
  if (loading) loading.style.display = show ? 'block' : 'none';
}

function displayAnalysis(analysis) {
  currentAnalysis = analysis;
  showAnalysisLoading(false);
  
  const results = document.getElementById('analysis-results');
  if (results) results.style.display = 'flex';

  // Food name
  const nameEl = document.getElementById('result-food-name');
  if (nameEl) nameEl.textContent = analysis.name || 'Unknown Food';

  // Badges
  const healthBadge = document.getElementById('result-health-badge');
  const cuisineBadge = document.getElementById('result-cuisine-badge');
  
  if (healthBadge) {
    healthBadge.textContent = analysis.healthCategory || 'Moderate';
    healthBadge.className = 'badge ' + getHealthBadgeClass(analysis.healthScore);
  }
  if (cuisineBadge) cuisineBadge.textContent = analysis.cuisine || 'International';

  // Calories
  const caloriesEl = document.getElementById('result-calories');
  if (caloriesEl) {
    animateNumber(caloriesEl, 0, analysis.calories || 0, 1000);
  }

  // Nutrient bars
  updateNutrientBar('protein', analysis.protein, 50);
  updateNutrientBar('carbs', analysis.carbs, 100);
  updateNutrientBar('fat', analysis.fat, 65);
  updateNutrientBar('fiber', analysis.fiber, 30);
  updateNutrientBar('sugar', analysis.sugar, 50);

  // Micronutrients
  const microList = document.getElementById('micronutrient-list');
  if (microList && analysis.micronutrients) {
    microList.innerHTML = Object.entries(analysis.micronutrients)
      .map(([key, value]) => `
        <div style="display: flex; justify-content: space-between; padding: var(--space-2); background: var(--bg-surface); border-radius: var(--radius-md);">
          <span style="color: var(--text-secondary); font-size: var(--text-sm);">${formatMicroName(key)}</span>
          <span style="font-weight: 600; font-size: var(--text-sm);">${value}</span>
        </div>
      `).join('');
  }

  // Insights
  const insightsEl = document.getElementById('insights-content');
  if (insightsEl) insightsEl.textContent = analysis.insights || '';

  // Alternatives
  const altList = document.getElementById('alternatives-list');
  if (altList && analysis.alternatives) {
    altList.innerHTML = analysis.alternatives.map(alt => `
      <div style="display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--bg-surface); border-radius: var(--radius-lg); margin-bottom: var(--space-2);">
        <span style="font-size: 1.2rem;">🔄</span>
        <div>
          <div style="font-weight: 600; font-size: var(--text-sm);">${alt.name}</div>
          <div style="font-size: var(--text-xs); color: var(--text-muted);">${alt.reason}${alt.caloriesSaved ? ` • Save ${alt.caloriesSaved} cal` : ''}</div>
        </div>
      </div>
    `).join('');
  }

  // Health Score Gauge (Google Charts)
  drawHealthGauge(analysis.healthScore || 50);
}

function updateNutrientBar(name, value, maxValue) {
  const bar = document.getElementById(`bar-${name}`);
  const val = document.getElementById(`val-${name}`);
  
  if (bar) {
    const pct = Math.min(100, (value / maxValue) * 100);
    setTimeout(() => { bar.style.width = `${pct}%`; }, 100);
  }
  if (val) val.textContent = `${Math.round(value || 0)}g`;
}

function drawHealthGauge(score) {
  if (typeof google === 'undefined' || !google.charts) return;
  
  google.charts.load('current', { packages: ['gauge'] });
  google.charts.setOnLoadCallback(() => {
    const container = document.getElementById('result-health-gauge');
    if (!container) return;

    const data = google.visualization.arrayToDataTable([
      ['Label', 'Value'],
      ['Health', score]
    ]);

    const options = {
      width: '100%',
      height: 200,
      greenFrom: 70,
      greenTo: 100,
      yellowFrom: 40,
      yellowTo: 70,
      redFrom: 0,
      redTo: 40,
      minorTicks: 5,
      animation: { duration: 1000, easing: 'out' }
    };

    const chart = new google.visualization.Gauge(container);
    chart.draw(data, options);
  });
}

function resetAnalyzer() {
  currentAnalysis = null;
  currentImageBase64 = null;
  
  const results = document.getElementById('analysis-results');
  const preview = document.getElementById('food-preview');
  const placeholder = document.getElementById('upload-placeholder');
  const textInput = document.getElementById('food-text-input');
  const fileInput = document.getElementById('file-input');
  
  if (results) results.style.display = 'none';
  if (preview) { preview.style.display = 'none'; preview.src = ''; }
  if (placeholder) placeholder.style.display = 'block';
  if (textInput) textInput.value = '';
  if (fileInput) fileInput.value = '';
  
  // Reset nutrient bars
  ['protein', 'carbs', 'fat', 'fiber', 'sugar'].forEach(n => {
    const bar = document.getElementById(`bar-${n}`);
    if (bar) bar.style.width = '0%';
  });
}

// ── Utilities ──
function animateNumber(element, start, end, duration) {
  const startTime = performance.now();
  const diff = end - start;
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out
    
    element.textContent = Math.round(start + diff * eased);
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

function calculateQuickHealthScore(food) {
  let score = 50;
  if (food.fiber > 5) score += 15;
  else if (food.fiber > 2) score += 8;
  if (food.protein > 15) score += 15;
  else if (food.protein > 8) score += 8;
  if (food.sugar < 5) score += 10;
  else if (food.sugar > 20) score -= 15;
  if (food.calories < 300) score += 5;
  else if (food.calories > 500) score -= 10;
  if (food.fat < 10) score += 5;
  return Math.max(0, Math.min(100, score));
}

function getHealthCategory(score) {
  if (score >= 75) return 'Very Healthy';
  if (score >= 55) return 'Healthy';
  if (score >= 35) return 'Moderate';
  return 'Unhealthy';
}

function getHealthBadgeClass(score) {
  if (score >= 70) return 'badge-success';
  if (score >= 40) return 'badge-warning';
  return 'badge-error';
}

function formatMicroName(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
}

function getMealTime() {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 18) return 'snack';
  return 'dinner';
}

function generateLocalInsights(food) {
  const insights = [];
  if (food.protein > 15) insights.push('Great source of protein.');
  if (food.fiber > 5) insights.push('High in dietary fiber, great for digestion.');
  if (food.calories < 200) insights.push('Low calorie option.');
  if (food.sugar > 20) insights.push('High in sugar — consider moderation.');
  if (food.fat > 20) insights.push('Contains significant fat — watch portions.');
  if (food.diet?.includes('vegan')) insights.push('Vegan-friendly option.');
  return insights.join(' ') || 'A balanced food item for your diet.';
}

function generateLocalAlternatives(food) {
  const alternatives = [];
  if (food.calories > 300) {
    alternatives.push({ name: 'Smaller portion', reason: 'Reduces calorie intake', caloriesSaved: Math.round(food.calories * 0.3) });
  }
  if (food.fat > 15) {
    alternatives.push({ name: 'Grilled/baked version', reason: 'Less oil and fat', caloriesSaved: Math.round(food.fat * 4) });
  }
  if (food.sugar > 15) {
    alternatives.push({ name: 'Less sugar variant', reason: 'Better blood sugar control', caloriesSaved: Math.round(food.sugar * 2) });
  }
  if (alternatives.length === 0) {
    alternatives.push({ name: 'Add a side salad', reason: 'Boost fiber and vitamins', caloriesSaved: 0 });
  }
  return alternatives;
}
