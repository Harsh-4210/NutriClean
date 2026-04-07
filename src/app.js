/**
 * NutriSense — Main Application Controller
 * Entry point: initializes all services, modules, routing, and auth
 */

import './styles/variables.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';

import { initFirebase, onAuthChange, signInWithGoogle, firebaseSignOut, getCurrentUser } from './services/firebase.js';
import { initGemini } from './services/gemini.js';
import { initI18n, setLanguage } from './services/translate.js';
import { initRouter, navigateTo } from './utils/router.js';
import { validateApiKeys, logSecurityEvent } from './utils/security.js';
import { showToast } from './utils/helpers.js';
import { announce, initKeyboardShortcuts } from './utils/accessibility.js';

import { initFoodAnalyzer } from './modules/food-analyzer.js';
import { initDashboard, refreshDashboard } from './modules/health-dashboard.js';
import { initMealPlanner } from './modules/meal-planner.js';
import { initChat } from './modules/ai-chat.js';
import { initRestaurantFinder } from './modules/restaurant-finder.js';
import { initUserProfile } from './modules/user-profile.js';

// ═══ App State ═══
let isAuthenticated = false;
let modulesInitialized = false;

// ═══ Boot Sequence ═══
document.addEventListener('DOMContentLoaded', () => {
  console.log('%c🥗 NutriSense v1.0.0', 'color: #00d4aa; font-size: 20px; font-weight: bold;');
  console.log('%cAI-Powered Food & Health Intelligence', 'color: #94a3b8; font-size: 12px;');

  // 1. Validate API keys
  const keyStatus = validateApiKeys();
  if (!keyStatus.valid) {
    console.warn('[App] Missing API keys:', keyStatus.missing.join(', '));
    console.info('[App] Running in demo mode — features will use sample data');
  }

  // 2. Initialize services
  const firebaseReady = initFirebase();
  const geminiReady = initGemini();
  initI18n();

  // 3. Mouse tracking for ambient glow effect
  document.addEventListener('mousemove', (e) => {
    document.body.style.setProperty('--mouse-x', e.clientX + 'px');
    document.body.style.setProperty('--mouse-y', e.clientY + 'px');
  });

  // 4. Setup auth
  setupAuth();

  // 5. Keyboard shortcuts
  initKeyboardShortcuts([
    { key: '1', handler: () => navigateTo('dashboard') },
    { key: '2', handler: () => navigateTo('analyzer') },
    { key: '3', handler: () => navigateTo('meal-planner') },
    { key: '4', handler: () => navigateTo('chat') },
    { key: '5', handler: () => navigateTo('restaurants') },
    { key: '6', handler: () => navigateTo('profile') },
  ]);

  // 6. Register service worker
  registerServiceWorker();

  // 7. Language switcher
  setupLanguageSwitcher();

  logSecurityEvent('app_initialized', { firebase: firebaseReady, gemini: geminiReady });
});

// ═══ Auth ═══
function setupAuth() {
  const signInBtn = document.getElementById('btn-google-signin');
  const signOutBtn = document.getElementById('btn-signout');

  if (signInBtn) {
    signInBtn.addEventListener('click', async () => {
      try {
        signInBtn.disabled = true;
        signInBtn.innerHTML = '<span class="spinner" style="width:20px;height:20px;border-width:2px"></span> Signing in...';
        await signInWithGoogle();
      } catch (error) {
        console.error('Firebase Auth Error:', error);
        showToast('Sign-in failed: ' + (error.message || 'Please try again.'), 'error');
        signInBtn.disabled = false;
        signInBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg> Sign in with Google`;
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener('click', async () => {
      try {
        await firebaseSignOut();
        showToast('Signed out successfully', 'info');
      } catch { showToast('Sign-out error', 'error'); }
    });
  }

  // Listen for auth changes
  onAuthChange((user) => {
    if (user) {
      handleSignIn(user);
    } else {
      handleSignOut();
    }
  });
}

function handleSignIn(user) {
  isAuthenticated = true;

  // Switch screens
  const authScreen = document.getElementById('auth-screen');
  const mainApp = document.getElementById('main-app');
  if (authScreen) authScreen.classList.remove('active');
  if (mainApp) mainApp.classList.add('active');

  // Update user info in sidebar
  const avatar = document.getElementById('user-avatar');
  const displayName = document.getElementById('user-display-name');
  const email = document.getElementById('user-email');

  if (avatar) avatar.src = user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=00d4aa&color=0a0f1c`;
  if (displayName) displayName.textContent = user.displayName || 'User';
  if (email) email.textContent = user.email || '';

  announce(`Welcome, ${user.displayName || 'User'}!`);

  // Initialize all modules (only once)
  if (!modulesInitialized) {
    initModules();
    modulesInitialized = true;
  }

  // Setup router
  initRouter((route) => {
    if (route === 'dashboard') refreshDashboard();
  });
}

function handleSignOut() {
  isAuthenticated = false;
  
  const authScreen = document.getElementById('auth-screen');
  const mainApp = document.getElementById('main-app');
  if (authScreen) authScreen.classList.add('active');
  if (mainApp) mainApp.classList.remove('active');
}

// ═══ Module Initialization ═══
function initModules() {
  initFoodAnalyzer();
  initDashboard();
  initMealPlanner();
  initChat();
  initRestaurantFinder();
  initUserProfile();

  // Quick action buttons on dashboard
  document.getElementById('quick-analyze')?.addEventListener('click', () => navigateTo('analyzer'));
  document.getElementById('quick-chat')?.addEventListener('click', () => navigateTo('chat'));
  document.getElementById('quick-plan')?.addEventListener('click', () => navigateTo('meal-planner'));
  document.getElementById('btn-view-all-meals')?.addEventListener('click', () => navigateTo('analyzer'));
}

// ═══ Language Switcher ═══
function setupLanguageSwitcher() {
  document.querySelectorAll('.lang-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lang-option').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      setLanguage(btn.dataset.lang);
      showToast(`Language changed to ${btn.textContent}`, 'info');
    });
  });
}

// ═══ Service Worker ═══
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js');
        console.log('[SW] Registered:', reg.scope);
      } catch (e) {
        console.warn('[SW] Registration failed:', e);
      }
    });
  }
}
