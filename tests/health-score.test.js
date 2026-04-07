/**
 * NutriSense — Health Score Calculator Tests
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Import the functions we're testing (inline since we can't import ESM with Vite env)
// Replicate the pure functions here for testing

function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: '#3b82f6' };
  if (bmi < 25) return { label: 'Normal', color: '#10b981' };
  if (bmi < 30) return { label: 'Overweight', color: '#f59e0b' };
  return { label: 'Obese', color: '#ef4444' };
}

function calculateDailyCalories(weight, height, age, gender, activity) {
  if (!weight || !height || !age) return null;
  let bmr;
  if (gender === 'male') bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  else if (gender === 'female') bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  else bmr = 10 * weight + 6.25 * height - 5 * age - 78;
  const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, extreme: 1.9 };
  return Math.round(bmr * (mult[activity] || 1.55));
}

function calculateHealthScore(nutrition, targets) {
  if (!nutrition || !targets) return 50;
  let score = 50;
  if (targets.calories) {
    const r = nutrition.calories / targets.calories;
    if (r >= 0.8 && r <= 1.2) score += 15;
    else if (r >= 0.6 && r <= 1.4) score += 8;
    else score -= 5;
  }
  if (targets.protein && nutrition.protein) {
    const r = nutrition.protein / targets.protein;
    if (r >= 0.8) score += 10; else score += Math.round(r * 10);
  }
  if (nutrition.fiber) {
    if (nutrition.fiber >= 25) score += 10; else score += Math.round((nutrition.fiber / 25) * 10);
  }
  if (nutrition.sugar) {
    if (nutrition.sugar <= 25) score += 5; else score -= Math.min(10, Math.round((nutrition.sugar - 25) / 5));
  }
  const cnt = Object.values(nutrition).filter(v => v > 0).length;
  score += Math.min(10, cnt);
  return Math.max(0, Math.min(100, score));
}

function calculateMacroTargets(calories, goal) {
  const ratios = {
    'weight-loss': { protein: 0.35, carbs: 0.35, fat: 0.30 },
    'muscle-gain': { protein: 0.35, carbs: 0.45, fat: 0.20 },
    'maintenance': { protein: 0.25, carbs: 0.50, fat: 0.25 },
  };
  const r = ratios[goal] || ratios.maintenance;
  return { protein: Math.round((calories * r.protein) / 4), carbs: Math.round((calories * r.carbs) / 4), fat: Math.round((calories * r.fat) / 9) };
}

// ═══ Tests ═══

describe('BMI Calculator', () => {
  it('should calculate BMI correctly for normal weight', () => {
    const bmi = calculateBMI(70, 175);
    assert.equal(bmi, 22.9);
  });

  it('should return null for missing inputs', () => {
    assert.equal(calculateBMI(null, 175), null);
    assert.equal(calculateBMI(70, null), null);
    assert.equal(calculateBMI(0, 175), null);
  });

  it('should categorize BMI correctly', () => {
    assert.equal(getBMICategory(17).label, 'Underweight');
    assert.equal(getBMICategory(22).label, 'Normal');
    assert.equal(getBMICategory(27).label, 'Overweight');
    assert.equal(getBMICategory(35).label, 'Obese');
  });
});

describe('Daily Calorie Calculator (Mifflin-St Jeor)', () => {
  it('should calculate calories for a male', () => {
    const cal = calculateDailyCalories(80, 180, 30, 'male', 'moderate');
    assert.ok(cal > 2000 && cal < 3000, `Expected 2000-3000, got ${cal}`);
  });

  it('should calculate calories for a female', () => {
    const cal = calculateDailyCalories(60, 165, 25, 'female', 'light');
    assert.ok(cal > 1500 && cal < 2500, `Expected 1500-2500, got ${cal}`);
  });

  it('should return null for missing inputs', () => {
    assert.equal(calculateDailyCalories(null, 170, 25, 'male', 'moderate'), null);
  });

  it('should handle sedentary vs extreme activity difference', () => {
    const sedentary = calculateDailyCalories(70, 170, 30, 'male', 'sedentary');
    const extreme = calculateDailyCalories(70, 170, 30, 'male', 'extreme');
    assert.ok(extreme > sedentary, 'Extreme should be higher than sedentary');
    assert.ok(extreme - sedentary > 500, 'Difference should be > 500 cal');
  });
});

describe('Health Score Calculator', () => {
  it('should return 50 for null inputs', () => {
    assert.equal(calculateHealthScore(null, null), 50);
  });

  it('should score high for balanced nutrition', () => {
    const score = calculateHealthScore(
      { calories: 1900, protein: 55, carbs: 240, fat: 60, fiber: 28, sugar: 20 },
      { calories: 2000, protein: 60, carbs: 250, fat: 65 }
    );
    assert.ok(score >= 60, `Expected >= 60, got ${score}`);
  });

  it('should score low for excess sugar', () => {
    const score = calculateHealthScore(
      { calories: 2500, protein: 30, carbs: 350, fat: 90, fiber: 5, sugar: 80 },
      { calories: 2000, protein: 60, carbs: 250, fat: 65 }
    );
    assert.ok(score < 65, `Expected < 65, got ${score}`);
  });

  it('should be between 0 and 100', () => {
    for (let i = 0; i < 20; i++) {
      const score = calculateHealthScore(
        { calories: Math.random() * 3000, protein: Math.random() * 100, carbs: Math.random() * 400, fat: Math.random() * 100, fiber: Math.random() * 40, sugar: Math.random() * 80 },
        { calories: 2000, protein: 60, carbs: 250, fat: 65 }
      );
      assert.ok(score >= 0 && score <= 100, `Score out of range: ${score}`);
    }
  });
});

describe('Macro Target Calculator', () => {
  it('should calculate maintenance macros', () => {
    const macros = calculateMacroTargets(2000, 'maintenance');
    assert.ok(macros.protein > 0);
    assert.ok(macros.carbs > 0);
    assert.ok(macros.fat > 0);
    // Verify calorie math: protein*4 + carbs*4 + fat*9 ≈ 2000
    const totalCal = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9;
    assert.ok(Math.abs(totalCal - 2000) < 50, `Total cal ${totalCal} should be near 2000`);
  });

  it('should have higher protein for weight loss', () => {
    const wl = calculateMacroTargets(2000, 'weight-loss');
    const m = calculateMacroTargets(2000, 'maintenance');
    assert.ok(wl.protein > m.protein, 'Weight loss should have more protein');
  });
});
