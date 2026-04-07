/**
 * NutriSense — Helper Utilities
 */

/**
 * Format a number with commas
 */
export function formatNumber(num) {
  return new Intl.NumberFormat().format(num);
}

/**
 * Format calories display
 */
export function formatCalories(cal) {
  return `${Math.round(cal)} kcal`;
}

/**
 * Format grams
 */
export function formatGrams(g) {
  return `${Math.round(g * 10) / 10}g`;
}

/**
 * Get time-aware greeting
 */
export function getGreeting(name = '') {
  const hour = new Date().getHours();
  let greeting;
  
  if (hour < 5) greeting = 'Good night';
  else if (hour < 12) greeting = 'Good morning';
  else if (hour < 17) greeting = 'Good afternoon';
  else if (hour < 21) greeting = 'Good evening';
  else greeting = 'Good night';
  
  return name ? `${greeting}, ${name}! 👋` : `${greeting}! 👋`;
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function timeAgo(date) {
  const now = new Date();
  const d = new Date(date);
  const seconds = Math.floor((now - d) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return d.toLocaleDateString();
}

/**
 * Format date for display
 */
export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(date));
}

/**
 * Compress an image file for API upload
 * @param {File} file - Image file
 * @param {number} maxWidth - Max width in pixels
 * @param {number} quality - JPEG quality (0-1)
 * @returns {Promise<string>} Base64 encoded image
 */
export function compressImage(file, maxWidth = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64.split(',')[1]); // Remove data URL prefix
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Debounce function
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle function
 */
export function throttle(fn, interval = 300) {
  let lastTime = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastTime >= interval) {
      lastTime = now;
      fn(...args);
    }
  };
}

/**
 * Calculate BMI
 */
export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/**
 * Get BMI category
 */
export function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#3b82f6' };
  if (bmi < 25) return { label: 'Normal', color: '#10b981' };
  if (bmi < 30) return { label: 'Overweight', color: '#f59e0b' };
  return { label: 'Obese', color: '#ef4444' };
}

/**
 * Calculate daily calorie needs (Mifflin-St Jeor)
 */
export function calculateDailyCalories(weight, height, age, gender, activity) {
  if (!weight || !height || !age) return null;
  
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else if (gender === 'female') {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 78; // Average
  }
  
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    extreme: 1.9
  };
  
  return Math.round(bmr * (multipliers[activity] || 1.55));
}

/**
 * Calculate macro targets from calorie goal
 */
export function calculateMacroTargets(calories, goal = 'maintenance') {
  const ratios = {
    'weight-loss': { protein: 0.35, carbs: 0.35, fat: 0.30 },
    'muscle-gain': { protein: 0.35, carbs: 0.45, fat: 0.20 },
    'maintenance': { protein: 0.25, carbs: 0.50, fat: 0.25 },
    'energy': { protein: 0.20, carbs: 0.55, fat: 0.25 },
    'heart-health': { protein: 0.25, carbs: 0.45, fat: 0.30 },
    'gut-health': { protein: 0.20, carbs: 0.55, fat: 0.25 }
  };
  
  const ratio = ratios[goal] || ratios.maintenance;
  
  return {
    protein: Math.round((calories * ratio.protein) / 4), // 4 cal per gram
    carbs: Math.round((calories * ratio.carbs) / 4),
    fat: Math.round((calories * ratio.fat) / 9) // 9 cal per gram
  };
}

/**
 * Calculate health score from nutritional data
 * Returns 0-100
 */
export function calculateHealthScore(nutrition, targets) {
  if (!nutrition || !targets) return 50;
  
  let score = 50; // Base score
  
  // Calorie balance (±20% of target is good)
  if (targets.calories) {
    const calRatio = nutrition.calories / targets.calories;
    if (calRatio >= 0.8 && calRatio <= 1.2) score += 15;
    else if (calRatio >= 0.6 && calRatio <= 1.4) score += 8;
    else score -= 5;
  }
  
  // Protein adequacy
  if (targets.protein && nutrition.protein) {
    const proteinRatio = nutrition.protein / targets.protein;
    if (proteinRatio >= 0.8) score += 10;
    else score += Math.round(proteinRatio * 10);
  }
  
  // Fiber (target: 25-30g)
  if (nutrition.fiber) {
    if (nutrition.fiber >= 25) score += 10;
    else score += Math.round((nutrition.fiber / 25) * 10);
  }
  
  // Penalize excess sugar (target: < 25g)
  if (nutrition.sugar) {
    if (nutrition.sugar <= 25) score += 5;
    else score -= Math.min(10, Math.round((nutrition.sugar - 25) / 5));
  }
  
  // Variety bonus (based on number of nutrients present)
  const nutrientCount = Object.values(nutrition).filter(v => v > 0).length;
  score += Math.min(10, nutrientCount);
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Show a toast notification
 */
export function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Generate a unique ID
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * Get today's date key for daily tracking
 */
export function getTodayKey() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Deep clone an object
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
