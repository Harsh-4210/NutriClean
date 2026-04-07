/**
 * NutriSense — Accessibility Utilities
 * ARIA live announcements, keyboard navigation, focus trapping
 */

/**
 * Announce a message to screen readers
 */
export function announce(message, priority = 'polite') {
  const liveRegion = document.getElementById('aria-live');
  if (liveRegion) {
    liveRegion.setAttribute('aria-live', priority);
    liveRegion.textContent = '';
    // Force re-announcement
    setTimeout(() => {
      liveRegion.textContent = message;
    }, 100);
  }
}

/**
 * Create a focus trap within an element (for modals)
 */
export function createFocusTrap(element) {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  const focusableElements = element.querySelectorAll(focusableSelectors);
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  function handleKeydown(e) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        lastFocusable.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastFocusable) {
        firstFocusable.focus();
        e.preventDefault();
      }
    }
  }

  element.addEventListener('keydown', handleKeydown);

  // Focus first element
  if (firstFocusable) {
    firstFocusable.focus();
  }

  // Return cleanup function
  return () => {
    element.removeEventListener('keydown', handleKeydown);
  };
}

/**
 * Setup keyboard navigation for a list of items
 */
export function setupKeyboardNav(container, itemSelector, onSelect) {
  container.addEventListener('keydown', (e) => {
    const items = Array.from(container.querySelectorAll(itemSelector));
    const currentIndex = items.indexOf(document.activeElement);

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % items.length;
        items[nextIndex]?.focus();
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + items.length) % items.length;
        items[prevIndex]?.focus();
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (onSelect && document.activeElement) {
          onSelect(document.activeElement);
        }
        break;
      case 'Home':
        e.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        e.preventDefault();
        items[items.length - 1]?.focus();
        break;
    }
  });
}

/**
 * Check if user prefers reduced motion
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Set up global keyboard shortcuts
 */
export function initKeyboardShortcuts(shortcuts) {
  document.addEventListener('keydown', (e) => {
    // Don't trigger when typing in inputs
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      return;
    }

    for (const shortcut of shortcuts) {
      const matchCtrl = shortcut.ctrl ? (e.ctrlKey || e.metaKey) : true;
      const matchShift = shortcut.shift ? e.shiftKey : true;
      const matchKey = e.key.toLowerCase() === shortcut.key.toLowerCase();

      if (matchCtrl && matchShift && matchKey) {
        e.preventDefault();
        shortcut.handler();
        break;
      }
    }
  });
}
