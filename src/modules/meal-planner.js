/**
 * NutriSense — Meal Planner Module
 */
import { generateMealPlan } from '../services/gemini.js';
import { getUserProfile } from '../services/firebase.js';
import { showToast } from '../utils/helpers.js';
import { announce } from '../utils/accessibility.js';

let currentPlan = null;

export function initMealPlanner() {
  setupCuisineChips();
  const genBtn = document.getElementById('btn-generate-plan');
  if (genBtn) genBtn.addEventListener('click', handleGeneratePlan);
}

function setupCuisineChips() {
  document.querySelectorAll('[data-cuisine]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-cuisine]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });
}

async function handleGeneratePlan() {
  const diet = document.getElementById('plan-diet')?.value || 'balanced';
  const calories = parseInt(document.getElementById('plan-calories')?.value) || 2000;
  const meals = parseInt(document.getElementById('plan-meals')?.value) || 3;
  const cuisine = document.querySelector('[data-cuisine].active')?.dataset.cuisine || 'indian';

  const resultsEl = document.getElementById('meal-plan-results');
  const loadingEl = document.getElementById('plan-loading');
  if (resultsEl) resultsEl.style.display = 'none';
  if (loadingEl) loadingEl.style.display = 'block';
  announce('Generating your personalized meal plan...');

  try {
    const profile = await getUserProfile() || {};
    currentPlan = await generateMealPlan(profile, { dietType: diet, targetCalories: calories, mealsPerDay: meals, cuisine });
    displayPlan(currentPlan);
    announce('Meal plan generated successfully!');
  } catch (error) {
    showToast(error.message || 'Failed to generate plan', 'error');
  } finally {
    if (loadingEl) loadingEl.style.display = 'none';
  }
}

function displayPlan(plan) {
  const resultsEl = document.getElementById('meal-plan-results');
  if (resultsEl) resultsEl.style.display = 'block';

  // Summary chart
  if (typeof google !== 'undefined' && google.charts) {
    google.charts.setOnLoadCallback(() => {
      const c = document.getElementById('plan-macro-chart');
      if (!c) return;
      try {
        const d = google.visualization.arrayToDataTable([
          ['Macro','Grams'], ['Protein', plan.totalProtein||0], ['Carbs', plan.totalCarbs||0], ['Fat', plan.totalFat||0]
        ]);
        new google.visualization.PieChart(c).draw(d, {
          pieHole: 0.4, backgroundColor: 'transparent', chartArea: { width:'90%', height:'90%' },
          colors: ['#00d4aa','#7c3aed','#f97316'], pieSliceBorderColor: 'transparent',
          legend: { position:'bottom', textStyle:{ color:'#94a3b8', fontSize:12 } }, fontName:'Inter'
        });
      } catch(e) { console.error(e); }
    });
  }

  // Meal cards
  const container = document.getElementById('meal-cards-container');
  if (!container || !plan.meals) return;

  const typeEmoji = { Breakfast:'🌅', Lunch:'☀️', Snack:'🍿', Dinner:'🌙' };

  container.innerHTML = plan.meals.map((meal, i) => `
    <div class="meal-card animate-fade-in-up" style="animation-delay:${i*100}ms">
      <div class="meal-card-image" style="display:flex;align-items:center;justify-content:center;font-size:3rem;background:var(--bg-surface)">
        ${typeEmoji[meal.type] || '🍽️'}
      </div>
      <div class="meal-card-body">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="badge badge-info">${meal.type}</span>
          <span style="font-size:var(--text-xs);color:var(--text-muted)">⏱️ ${meal.prepTime || '20 mins'}</span>
        </div>
        <h4 class="meal-card-title" style="margin-top:var(--space-2)">${meal.name}</h4>
        <p style="font-size:var(--text-sm);color:var(--text-secondary);margin:var(--space-2) 0">${meal.description || ''}</p>
        ${meal.ingredients ? `<div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:var(--space-2)">🧾 ${meal.ingredients.join(', ')}</div>` : ''}
        <div class="meal-card-nutrients">
          <div class="meal-card-nutrient"><div class="meal-card-nutrient-value" style="color:var(--primary)">${meal.calories||0}</div><div class="meal-card-nutrient-label">Cal</div></div>
          <div class="meal-card-nutrient"><div class="meal-card-nutrient-value">${meal.protein||0}g</div><div class="meal-card-nutrient-label">Protein</div></div>
          <div class="meal-card-nutrient"><div class="meal-card-nutrient-value">${meal.carbs||0}g</div><div class="meal-card-nutrient-label">Carbs</div></div>
          <div class="meal-card-nutrient"><div class="meal-card-nutrient-value">${meal.fat||0}g</div><div class="meal-card-nutrient-label">Fat</div></div>
        </div>
      </div>
    </div>
  `).join('');

  // Tips
  if (plan.tips?.length) {
    container.innerHTML += `
      <div class="card" style="grid-column:1/-1">
        <h4 style="margin-bottom:var(--space-3)">💡 Tips for Today</h4>
        ${plan.tips.map(t => `<p style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:var(--space-2)">${t}</p>`).join('')}
      </div>`;
  }
}
