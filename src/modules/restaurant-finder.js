/**
 * NutriSense — Restaurant Finder Module
 */
import { initMaps, getCurrentLocation, searchHealthyRestaurants } from '../services/maps.js';
import { showToast } from '../utils/helpers.js';
import { announce } from '../utils/accessibility.js';

let userLocation = null;

export function initRestaurantFinder() {
  const locationBtn = document.getElementById('btn-get-location');
  const searchBtn = document.getElementById('btn-search-restaurants');

  if (locationBtn) locationBtn.addEventListener('click', handleGetLocation);
  if (searchBtn) searchBtn.addEventListener('click', () => handleSearch());

  // Type filter chips
  document.querySelectorAll('[data-type]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-type]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      if (userLocation) handleSearch(chip.dataset.type);
    });
  });

  // Initialize map
  initMaps('restaurant-map');
}

async function handleGetLocation() {
  try {
    announce('Getting your location...');
    userLocation = await getCurrentLocation();
    showToast('Location found! Searching restaurants...', 'success');
    handleSearch();
  } catch (error) {
    showToast('Could not get location. Please enable location access.', 'error');
    // Use demo data
    handleSearch();
  }
}

async function handleSearch(type) {
  const activeType = type || document.querySelector('[data-type].active')?.dataset.type || 'healthy';
  const searchInput = document.getElementById('restaurant-search');
  
  announce('Searching for healthy restaurants...');

  try {
    const location = userLocation || { lat: 18.5204, lng: 73.8567 }; // Default: Pune
    const restaurants = await searchHealthyRestaurants(location, activeType);
    displayRestaurants(restaurants);
    if (restaurants.length) announce(`Found ${restaurants.length} healthy restaurants near you`);
    else showToast('No restaurants found. Try a different category.', 'info');
  } catch (error) {
    showToast('Search failed. Please try again.', 'error');
  }
}

function displayRestaurants(restaurants) {
  const list = document.getElementById('restaurant-list');
  if (!list) return;

  if (!restaurants.length) {
    list.innerHTML = '<div class="card" style="text-align:center;padding:var(--space-8);color:var(--text-muted)"><p>No restaurants found nearby.</p></div>';
    return;
  }

  list.innerHTML = restaurants.map((r, i) => `
    <div class="restaurant-item animate-fade-in-up" style="animation-delay:${i*80}ms" tabindex="0" role="button" aria-label="${r.name}">
      <div style="width:50px;height:50px;border-radius:var(--radius-lg);background:var(--bg-elevated);display:flex;align-items:center;justify-content:center;font-size:1.5rem;flex-shrink:0">
        🍽️
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:600;font-size:var(--text-sm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.name}</div>
        <div style="font-size:var(--text-xs);color:var(--text-muted);margin-top:2px">${r.address}</div>
        <div style="display:flex;gap:var(--space-3);margin-top:var(--space-1);font-size:var(--text-xs)">
          <span style="color:var(--warning)">⭐ ${r.rating || 'N/A'}</span>
          <span style="color:var(--text-muted)">(${r.totalRatings || 0} reviews)</span>
          ${r.isOpen !== null ? `<span style="color:${r.isOpen ? 'var(--success)' : 'var(--error)'}">${r.isOpen ? '🟢 Open' : '🔴 Closed'}</span>` : ''}
          <span style="color:var(--text-muted)">${'💰'.repeat(r.priceLevel || 1)}</span>
        </div>
      </div>
    </div>
  `).join('');
}
