/**
 * NutriSense — Firebase Service
 * Google OAuth + Firestore for user profiles, meal logs, and data persistence
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  getDocs,
  Timestamp 
} from 'firebase/firestore';

// Firebase config from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

let app = null;
let auth = null;
let db = null;
let currentUser = null;

/**
 * Initialize Firebase
 */
export function initFirebase() {
  try {
    if (!firebaseConfig.apiKey) {
      console.warn('[Firebase] No API key found. Running in demo mode.');
      return false;
    }
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    return true;
  } catch (error) {
    console.error('[Firebase] Init error:', error);
    return false;
  }
}

/**
 * Listen for auth state changes
 */
export function onAuthChange(callback) {
  if (!auth) {
    // Demo mode - simulate auth
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    currentUser = user;
    callback(user);
  });
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle() {
  if (!auth) {
    // Demo mode - return mock user
    const mockUser = {
      uid: 'demo-user-' + Date.now(),
      displayName: 'Demo User',
      email: 'demo@nutrisense.app',
      photoURL: null
    };
    currentUser = mockUser;
    return mockUser;
  }

  const provider = new GoogleAuthProvider();
  provider.addScope('profile');
  provider.addScope('email');
  
  try {
    const result = await signInWithPopup(auth, provider);
    currentUser = result.user;
    
    // Create/update user profile in Firestore
    await saveUserProfile({
      displayName: result.user.displayName,
      email: result.user.email,
      photoURL: result.user.photoURL,
      lastLogin: new Date().toISOString()
    });
    
    return result.user;
  } catch (error) {
    console.error('[Firebase] Sign-in error:', error);
    throw error;
  }
}

/**
 * Sign out
 */
export async function firebaseSignOut() {
  if (!auth) {
    currentUser = null;
    return;
  }
  try {
    await signOut(auth);
    currentUser = null;
  } catch (error) {
    console.error('[Firebase] Sign-out error:', error);
    throw error;
  }
}

/**
 * Get current user
 */
export function getCurrentUser() {
  return currentUser;
}

// ═══ User Profile ═══

/**
 * Save user profile to Firestore
 */
export async function saveUserProfile(profileData) {
  const userId = currentUser?.uid;
  if (!userId) return;
  
  if (!db) {
    // Demo mode - use localStorage
    const existing = JSON.parse(localStorage.getItem('nutrisense_profile') || '{}');
    const merged = { ...existing, ...profileData, updatedAt: new Date().toISOString() };
    localStorage.setItem('nutrisense_profile', JSON.stringify(merged));
    return merged;
  }

  try {
    const profileRef = doc(db, 'users', userId);
    await setDoc(profileRef, {
      ...profileData,
      updatedAt: Timestamp.now()
    }, { merge: true });
    return profileData;
  } catch (error) {
    console.error('[Firebase] Save profile error:', error);
    // Fallback to localStorage
    localStorage.setItem('nutrisense_profile', JSON.stringify(profileData));
    return profileData;
  }
}

/**
 * Get user profile from Firestore
 */
export async function getUserProfile() {
  const userId = currentUser?.uid;
  if (!userId) return null;
  
  if (!db) {
    return JSON.parse(localStorage.getItem('nutrisense_profile') || 'null');
  }

  try {
    const profileRef = doc(db, 'users', userId);
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      return profileSnap.data();
    }
    return null;
  } catch (error) {
    console.error('[Firebase] Get profile error:', error);
    return JSON.parse(localStorage.getItem('nutrisense_profile') || 'null');
  }
}

// ═══ Meal Logs ═══

/**
 * Save a meal log
 */
export async function saveMealLog(mealData) {
  const userId = currentUser?.uid;
  if (!userId) return null;
  
  const log = {
    userId,
    ...mealData,
    createdAt: new Date().toISOString(),
    date: new Date().toISOString().split('T')[0]
  };

  if (!db) {
    const meals = JSON.parse(localStorage.getItem('nutrisense_meals') || '[]');
    log.id = 'meal-' + Date.now();
    meals.unshift(log);
    // Keep only last 100 meals
    localStorage.setItem('nutrisense_meals', JSON.stringify(meals.slice(0, 100)));
    return log;
  }

  try {
    const mealsRef = collection(db, 'meals');
    const docRef = await addDoc(mealsRef, {
      ...log,
      createdAt: Timestamp.now()
    });
    log.id = docRef.id;
    return log;
  } catch (error) {
    console.error('[Firebase] Save meal error:', error);
    // Fallback to localStorage
    const meals = JSON.parse(localStorage.getItem('nutrisense_meals') || '[]');
    log.id = 'meal-' + Date.now();
    meals.unshift(log);
    localStorage.setItem('nutrisense_meals', JSON.stringify(meals.slice(0, 100)));
    return log;
  }
}

/**
 * Get meal logs for a date range
 */
export async function getMealLogs(days = 7) {
  const userId = currentUser?.uid;
  if (!userId) return [];

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];
  
  if (!db) {
    const meals = JSON.parse(localStorage.getItem('nutrisense_meals') || '[]');
    return meals.filter(m => m.userId === userId && m.date >= startDateStr);
  }

  try {
    const mealsRef = collection(db, 'meals');
    const q = query(
      mealsRef,
      where('userId', '==', userId),
      where('date', '>=', startDateStr),
      orderBy('date', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('[Firebase] Get meals error:', error);
    const meals = JSON.parse(localStorage.getItem('nutrisense_meals') || '[]');
    return meals.filter(m => m.userId === userId && m.date >= startDateStr);
  }
}

/**
 * Get today's nutrition summary
 */
export async function getTodayNutrition() {
  const today = new Date().toISOString().split('T')[0];
  const meals = await getMealLogs(1);
  const todayMeals = meals.filter(m => m.date === today);
  
  const summary = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    mealCount: todayMeals.length,
    meals: todayMeals
  };
  
  for (const meal of todayMeals) {
    if (meal.nutrition) {
      summary.calories += meal.nutrition.calories || 0;
      summary.protein += meal.nutrition.protein || 0;
      summary.carbs += meal.nutrition.carbs || 0;
      summary.fat += meal.nutrition.fat || 0;
      summary.fiber += meal.nutrition.fiber || 0;
      summary.sugar += meal.nutrition.sugar || 0;
    }
  }
  
  return summary;
}

// ═══ Chat History ═══

/**
 * Save chat messages
 */
export async function saveChatMessages(messages) {
  const userId = currentUser?.uid;
  if (!userId) return;
  
  // Only persist the last 50 messages
  const toSave = messages.slice(-50);
  
  if (!db) {
    localStorage.setItem('nutrisense_chat', JSON.stringify(toSave));
    return;
  }

  try {
    const chatRef = doc(db, 'chats', userId);
    await setDoc(chatRef, {
      messages: toSave,
      updatedAt: Timestamp.now()
    });
  } catch {
    localStorage.setItem('nutrisense_chat', JSON.stringify(toSave));
  }
}

/**
 * Load chat messages
 */
export async function loadChatMessages() {
  const userId = currentUser?.uid;
  if (!userId) return [];
  
  if (!db) {
    return JSON.parse(localStorage.getItem('nutrisense_chat') || '[]');
  }

  try {
    const chatRef = doc(db, 'chats', userId);
    const chatSnap = await getDoc(chatRef);
    if (chatSnap.exists()) {
      return chatSnap.data().messages || [];
    }
    return [];
  } catch {
    return JSON.parse(localStorage.getItem('nutrisense_chat') || '[]');
  }
}
