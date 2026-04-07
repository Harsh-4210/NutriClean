/**
 * NutriSense — Health Dashboard Module
 * Google Charts visualizations, health score, daily tracking
 */

import { getTodayNutrition, getMealLogs, getUserProfile } from '../services/firebase.js';
import { getGreeting, calculateHealthScore, calculateDailyCalories, calculateMacroTargets, timeAgo } from '../utils/helpers.js';

let chartsLoaded = false;

export async function initDashboard() {
  if (typeof google !== 'undefined' && google.charts) {
    google.charts.load('current', { packages: ['gauge', 'corechart'] });
    google.charts.setOnLoadCallback(() => { chartsLoaded = true; refreshDashboard(); });
  }
  window.addEventListener('meal-logged', () => refreshDashboard());
}

export async function refreshDashboard() {
  updateGreeting();
  try {
    const [todayData, weeklyData, profile] = await Promise.all([
      getTodayNutrition(), getMealLogs(7), getUserProfile()
    ]);
    const targets = calcTargets(profile);
    updateStats(todayData);
    updateHealthScore(todayData, targets);
    updateMacroChart(todayData);
    updateWeeklyTrend(weeklyData);
    updateRecentMeals(todayData.meals || []);
  } catch (e) { console.error('[Dashboard]', e); }
}

function updateGreeting() {
  const el = document.getElementById('dashboard-greeting');
  if (!el) return;
  const nameEl = document.getElementById('user-display-name');
  const name = nameEl?.textContent || '';
  el.textContent = getGreeting(name !== 'User' ? name.split(' ')[0] : '');
}

function calcTargets(profile) {
  if (!profile?.age) return { calories: 2000, protein: 60, carbs: 250, fat: 65 };
  const cal = calculateDailyCalories(profile.weight, profile.height, profile.age, profile.gender, profile.activity || 'moderate');
  const macros = calculateMacroTargets(cal, profile.goals?.[0] || 'maintenance');
  return { calories: cal, ...macros };
}

function animateVal(id, value, suffix = '') {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();
  (function update(now) {
    const p = Math.min((now - start) / 800, 1);
    el.textContent = Math.round(value * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(update);
  })(start);
}

function updateStats(data) {
  animateVal('stat-calories', data.calories);
  animateVal('stat-protein', data.protein, 'g');
  animateVal('stat-carbs', data.carbs, 'g');
  animateVal('stat-fat', data.fat, 'g');
}

function updateHealthScore(data, targets) {
  if (!chartsLoaded) return;
  const container = document.getElementById('health-score-gauge');
  if (!container) return;
  const score = calculateHealthScore(data, targets);
  try {
    const d = google.visualization.arrayToDataTable([['Label','Value'],['Score', score]]);
    new google.visualization.Gauge(container).draw(d, {
      width: '100%', height: 250, greenFrom: 70, greenTo: 100,
      yellowFrom: 40, yellowTo: 70, redFrom: 0, redTo: 40, minorTicks: 5,
      animation: { duration: 1200, easing: 'out' }
    });
    const label = document.getElementById('health-score-label');
    if (label) label.textContent = score >= 70 ? '🎉 Great nutrition balance!' : score >= 40 ? '👍 Good. Add more protein & fiber' : '💡 Let\'s improve your diet';
  } catch (e) { console.error('[Chart]', e); }
}

function updateMacroChart(data) {
  if (!chartsLoaded) return;
  const container = document.getElementById('macro-chart');
  if (!container) return;
  try {
    const d = google.visualization.arrayToDataTable([
      ['Macro','Grams'], ['Protein', data.protein||0], ['Carbs', data.carbs||0],
      ['Fat', data.fat||0], ['Fiber', data.fiber||0]
    ]);
    new google.visualization.PieChart(container).draw(d, {
      pieHole: 0.45, legend: { position: 'bottom', textStyle: { color: '#94a3b8', fontSize: 12 } },
      backgroundColor: 'transparent', chartArea: { width: '90%', height: '80%' },
      colors: ['#00d4aa','#7c3aed','#f97316','#10b981'], pieSliceBorderColor: 'transparent',
      fontName: 'Inter', animation: { startup: true, duration: 800, easing: 'out' }
    });
  } catch (e) { console.error('[Chart]', e); }
}

function updateWeeklyTrend(weeklyMeals) {
  if (!chartsLoaded) return;
  const container = document.getElementById('calorie-trend-chart');
  if (!container) return;
  const days = {};
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days[key] = { cal: 0, label: d.toLocaleDateString('en-IN', { weekday: 'short' }) };
  }
  for (const m of weeklyMeals) {
    if (days[m.date] && m.nutrition) days[m.date].cal += m.nutrition.calories || 0;
  }
  try {
    const d = new google.visualization.DataTable();
    d.addColumn('string','Day'); d.addColumn('number','Calories'); d.addColumn({type:'string',role:'style'});
    const vals = Object.values(days);
    const todayLbl = vals[vals.length-1].label;
    for (const v of vals) d.addRow([v.label, v.cal, `color: ${v.label === todayLbl ? '#00d4aa' : '#7c3aed'}; opacity: 0.8`]);
    new google.visualization.ColumnChart(container).draw(d, {
      backgroundColor: 'transparent', chartArea: { width: '85%', height: '75%' }, legend: 'none',
      bar: { groupWidth: '60%' }, hAxis: { textStyle: { color: '#94a3b8' }, gridlines: { color: 'transparent' } },
      vAxis: { textStyle: { color: '#64748b' }, gridlines: { color: 'rgba(255,255,255,0.05)' }, minValue: 0 },
      fontName: 'Inter', animation: { startup: true, duration: 800, easing: 'out' }
    });
  } catch (e) { console.error('[Chart]', e); }
}

function updateRecentMeals(meals) {
  const c = document.getElementById('recent-meals-list');
  if (!c) return;
  if (!meals.length) { c.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:var(--space-8)">No meals logged yet. Scan your food! 📸</p>'; return; }
  const emoji = { breakfast:'🌅', lunch:'☀️', snack:'🍿', dinner:'🌙' };
  c.innerHTML = meals.slice(0,5).map(m => `
    <div style="display:flex;align-items:center;gap:var(--space-4);padding:var(--space-3);border-bottom:var(--border-subtle)">
      <div style="width:40px;height:40px;background:var(--bg-surface);border-radius:var(--radius-lg);display:flex;align-items:center;justify-content:center;font-size:1.2rem">${emoji[m.mealTime]||'🍽️'}</div>
      <div style="flex:1"><div style="font-weight:600;font-size:var(--text-sm)">${m.name}</div><div style="font-size:var(--text-xs);color:var(--text-muted)">${m.mealTime||'meal'} • ${timeAgo(m.createdAt)}</div></div>
      <div style="text-align:right"><div style="font-weight:700;font-size:var(--text-sm)">${m.nutrition?.calories||0} cal</div><div style="font-size:var(--text-xs);color:var(--text-muted)">P:${m.nutrition?.protein||0}g</div></div>
    </div>`).join('');
}
