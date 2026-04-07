/**
 * NutriSense — SPA Router
 * Hash-based client-side router with auth guards
 */

const routes = new Map();
let currentPage = null;
let authGuardFn = null;

/**
 * Register a route
 */
export function registerRoute(path, pageId) {
  routes.set(path, pageId);
}

/**
 * Set the auth guard function
 */
export function setAuthGuard(guardFn) {
  authGuardFn = guardFn;
}

/**
 * Navigate to a page
 */
export function navigateTo(path) {
  window.location.hash = path;
}

/**
 * Get current route
 */
export function getCurrentRoute() {
  return window.location.hash.slice(1) || 'dashboard';
}

/**
 * Initialize the router
 */
export function initRouter(onPageChange) {
  // Register default routes
  registerRoute('dashboard', 'page-dashboard');
  registerRoute('analyzer', 'page-analyzer');
  registerRoute('meal-planner', 'page-meal-planner');
  registerRoute('chat', 'page-chat');
  registerRoute('restaurants', 'page-restaurants');
  registerRoute('profile', 'page-profile');

  function handleRouteChange() {
    const route = getCurrentRoute();
    const pageId = routes.get(route);

    if (!pageId) {
      navigateTo('dashboard');
      return;
    }

    // Check auth guard
    if (authGuardFn && !authGuardFn()) {
      return;
    }

    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
      page.classList.remove('active');
    });

    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
      targetPage.classList.add('active');
      currentPage = route;

      // Update nav items
      document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === route);
      });
      document.querySelectorAll('.bottom-nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === route);
      });

      // Callback
      if (onPageChange) {
        onPageChange(route, pageId);
      }

      // Announce page change for screen readers
      const ariaLive = document.getElementById('aria-live');
      if (ariaLive) {
        const pageTitle = targetPage.querySelector('.page-title');
        ariaLive.textContent = `Navigated to ${pageTitle?.textContent || route}`;
      }
    }
  }

  window.addEventListener('hashchange', handleRouteChange);
  
  // Handle initial route
  if (!window.location.hash) {
    window.location.hash = '#dashboard';
  } else {
    handleRouteChange();
  }

  return { handleRouteChange };
}
