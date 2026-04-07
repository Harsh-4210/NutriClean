/**
 * NutriSense — User Profile Module
 */
import { saveUserProfile, getUserProfile } from '../services/firebase.js';
import { calculateBMI, getBMICategory, calculateDailyCalories, calculateMacroTargets, showToast } from '../utils/helpers.js';
import { sanitizeInput } from '../utils/security.js';
import { announce } from '../utils/accessibility.js';

export async function initUserProfile() {
  setupChipToggles();
  setupBMICalculator();
  setupSaveButton();
  await loadProfile();
}

function setupChipToggles() {
  // Diet prefs, allergies, and goals - toggle on click
  ['diet-prefs', 'allergies', 'health-goals'].forEach(containerId => {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('active');
        updateTargets();
      });
    });
  });
}

function setupBMICalculator() {
  ['profile-weight', 'profile-height', 'profile-age', 'profile-gender', 'profile-activity'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', updateTargets);
    if (el) el.addEventListener('input', updateTargets);
  });
}

function updateTargets() {
  const weight = parseFloat(document.getElementById('profile-weight')?.value);
  const height = parseFloat(document.getElementById('profile-height')?.value);
  const age = parseInt(document.getElementById('profile-age')?.value);
  const gender = document.getElementById('profile-gender')?.value;
  const activity = document.getElementById('profile-activity')?.value;

  // BMI
  const bmi = calculateBMI(weight, height);
  const bmiEl = document.getElementById('profile-bmi');
  const bmiCatEl = document.getElementById('profile-bmi-category');
  
  if (bmiEl && bmi) {
    bmiEl.textContent = bmi;
    const cat = getBMICategory(bmi);
    bmiEl.style.color = cat.color;
    if (bmiCatEl) bmiCatEl.textContent = cat.label;
    drawBMIChart(bmi);
  }

  // Calorie & macro targets
  if (weight && height && age) {
    const calories = calculateDailyCalories(weight, height, age, gender, activity);
    const goal = document.querySelector('#health-goals .chip.active')?.dataset.goal || 'maintenance';
    const macros = calculateMacroTargets(calories, goal);

    const setTarget = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTarget('target-calories', `${calories} kcal`);
    setTarget('target-protein', `${macros.protein}g`);
    setTarget('target-carbs', `${macros.carbs}g`);
    setTarget('target-fat', `${macros.fat}g`);
  }
}

function drawBMIChart(bmi) {
  if (typeof google === 'undefined' || !google.charts) return;
  google.charts.setOnLoadCallback(() => {
    const c = document.getElementById('bmi-chart');
    if (!c) return;
    try {
      const d = google.visualization.arrayToDataTable([['Label','Value'],['BMI', bmi]]);
      new google.visualization.Gauge(c).draw(d, {
        width:'100%', height:150, min:10, max:40,
        greenFrom:18.5, greenTo:25, yellowFrom:25, yellowTo:30, redFrom:30, redTo:40,
        minorTicks:5, animation:{ duration:1000, easing:'out' }
      });
    } catch(e) { console.error(e); }
  });
}

function setupSaveButton() {
  const btn = document.getElementById('btn-save-profile');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const profileData = {
      age: parseInt(document.getElementById('profile-age')?.value) || null,
      gender: document.getElementById('profile-gender')?.value || null,
      height: parseFloat(document.getElementById('profile-height')?.value) || null,
      weight: parseFloat(document.getElementById('profile-weight')?.value) || null,
      activity: document.getElementById('profile-activity')?.value || 'moderate',
      dietaryPrefs: getActiveChips('diet-prefs', 'pref'),
      allergies: getActiveChips('allergies', 'allergy'),
      goals: getActiveChips('health-goals', 'goal'),
    };

    try {
      await saveUserProfile(profileData);
      showToast('Profile saved successfully! 🎉', 'success');
      announce('Profile saved');
      window.dispatchEvent(new CustomEvent('profile-updated'));
    } catch (error) {
      showToast('Failed to save profile', 'error');
    }
  });
}

function getActiveChips(containerId, dataAttr) {
  const container = document.getElementById(containerId);
  if (!container) return [];
  return Array.from(container.querySelectorAll('.chip.active')).map(c => c.dataset[dataAttr]);
}

async function loadProfile() {
  try {
    const profile = await getUserProfile();
    if (!profile) return;

    // Set form values
    const setVal = (id, val) => { const el = document.getElementById(id); if (el && val) el.value = val; };
    setVal('profile-age', profile.age);
    setVal('profile-gender', profile.gender);
    setVal('profile-height', profile.height);
    setVal('profile-weight', profile.weight);
    setVal('profile-activity', profile.activity);

    // Activate chips
    const activateChips = (containerId, dataAttr, values) => {
      if (!values?.length) return;
      const container = document.getElementById(containerId);
      if (!container) return;
      container.querySelectorAll('.chip').forEach(chip => {
        if (values.includes(chip.dataset[dataAttr])) chip.classList.add('active');
      });
    };
    activateChips('diet-prefs', 'pref', profile.dietaryPrefs);
    activateChips('allergies', 'allergy', profile.allergies);
    activateChips('health-goals', 'goal', profile.goals);

    updateTargets();
  } catch (e) { console.error('[Profile] Load error:', e); }
}
