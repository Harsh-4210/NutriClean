/**
 * NutriSense — Translation / i18n Service
 * Supports English, Hindi, and Marathi UI translations
 */

const translations = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.analyzer': 'Food Analyzer',
    'nav.meal_planner': 'Meal Planner',
    'nav.chat': 'AI Nutritionist',
    'nav.restaurants': 'Restaurant Finder',
    'nav.profile': 'My Profile',

    // Dashboard
    'dashboard.greeting': 'Good afternoon! 👋',
    'dashboard.subtitle': "Here's your nutrition overview for today",
    'dashboard.calories': 'Calories Today',
    'dashboard.protein': 'Protein',
    'dashboard.carbs': 'Carbs',
    'dashboard.fat': 'Fat',
    'dashboard.health_score': 'Health Score',
    'dashboard.score_info': 'Based on your nutrition balance',
    'dashboard.macro_breakdown': 'Macro Breakdown',
    'dashboard.weekly_trend': 'Weekly Calorie Trend',
    'dashboard.recent_meals': 'Recent Meals',
    'dashboard.view_all': 'View All',
    'dashboard.no_meals': 'No meals logged yet. Start by analyzing your food! 📸',
    'dashboard.quick_scan': 'Scan Food',
    'dashboard.quick_scan_desc': 'Photo or voice input',
    'dashboard.quick_chat': 'Ask AI',
    'dashboard.quick_chat_desc': 'Talk to your nutritionist',
    'dashboard.quick_plan': 'Meal Plan',
    'dashboard.quick_plan_desc': 'AI-generated plans',

    // Food Analyzer
    'analyzer.title': 'Food Analyzer 📸',
    'analyzer.subtitle': 'Upload a photo, describe your meal, or use voice input for instant AI analysis',
    'analyzer.upload_title': 'Drop your food photo here',
    'analyzer.upload_desc': 'or click to browse • supports JPG, PNG, WebP',
    'analyzer.or_describe': 'Or describe your meal',
    'analyzer.text_placeholder': 'e.g., I had dal chawal with raita for lunch',
    'analyzer.analyze': 'Analyze',
    'analyzer.take_photo': 'Take Photo',
    'analyzer.listening': 'Listening...',
    'analyzer.analyzing': 'Analyzing your food...',
    'analyzer.ai_working': 'Our AI is identifying nutrients and health insights',
    'analyzer.calories': 'calories',
    'analyzer.nutrients': 'Nutritional Breakdown',
    'analyzer.micronutrients': 'Vitamins & Minerals',
    'analyzer.insights': 'AI Health Insights',
    'analyzer.alternatives': 'Healthier Alternatives',
    'analyzer.save': '💾 Save to Log',
    'analyzer.new': '🔄 New Analysis',

    // Nutrients
    'nutrients.protein': 'Protein',
    'nutrients.carbs': 'Carbs',
    'nutrients.fat': 'Fat',
    'nutrients.fiber': 'Fiber',
    'nutrients.sugar': 'Sugar',

    // Meal Planner
    'meal_planner.title': 'Meal Planner 🍽️',
    'meal_planner.subtitle': 'Get AI-powered personalized meal plans based on your health goals',
    'meal_planner.preferences': 'Plan Preferences',
    'meal_planner.diet_type': 'Diet Type',
    'meal_planner.target_calories': 'Target Calories',
    'meal_planner.meals_per_day': 'Meals per Day',
    'meal_planner.cuisine': 'Cuisine:',
    'meal_planner.generate': 'Generate AI Meal Plan',
    'meal_planner.your_plan': 'Your Personalized Meal Plan',
    'meal_planner.generating': 'Crafting your perfect meal plan...',
    'meal_planner.ai_working': 'Our AI is considering your preferences and nutrition goals',

    // Chat
    'chat.title': 'AI Nutritionist 💬',
    'chat.subtitle': 'Ask me anything about food, nutrition, or your health goals',
    'chat.context': 'AI has access to your profile, dietary preferences, and meal history for personalized advice',
    'chat.welcome': 'Hello! I\'m your AI nutritionist. I can help you with meal suggestions, nutrition questions, dietary advice, and more. How can I help you today?',
    'chat.input_placeholder': 'Ask about nutrition, foods, or diet tips...',
    'chat.suggestion_1': 'What should I eat for dinner?',
    'chat.suggestion_2': 'How to increase protein?',
    'chat.suggestion_3': 'Is my diet balanced?',
    'chat.suggestion_4': 'Healthy Indian snacks?',

    // Restaurants
    'restaurants.title': 'Healthy Restaurant Finder 🗺️',
    'restaurants.subtitle': 'Discover nutritious dining options near you powered by Google Maps',
    'restaurants.search_placeholder': 'Search for healthy restaurants...',
    'restaurants.search': 'Search',
    'restaurants.allow_location': 'Allow location access to find healthy restaurants near you',
    'restaurants.enable_location': 'Enable Location',
    'restaurants.map_loading': 'Loading map...',

    // Profile
    'profile.title': 'My Health Profile 👤',
    'profile.subtitle': 'Personalize your experience for better recommendations',
    'profile.personal_info': 'Personal Information',
    'profile.age': 'Age',
    'profile.gender': 'Gender',
    'profile.height': 'Height (cm)',
    'profile.weight': 'Weight (kg)',
    'profile.activity': 'Activity Level',
    'profile.bmi_calculator': 'BMI Calculator',
    'profile.enter_details': 'Enter your details to calculate',
    'profile.daily_targets': 'Daily Targets',
    'profile.target_calories': 'Target Calories',
    'profile.target_protein': 'Target Protein',
    'profile.target_carbs': 'Target Carbs',
    'profile.target_fat': 'Target Fat',
    'profile.dietary_prefs': 'Dietary Preferences',
    'profile.allergies': 'Allergies & Intolerances',
    'profile.health_goals': 'Health Goals',
    'profile.save': '💾 Save Profile',
  },

  hi: {
    'nav.dashboard': 'डैशबोर्ड',
    'nav.analyzer': 'खाना विश्लेषक',
    'nav.meal_planner': 'भोजन योजना',
    'nav.chat': 'AI पोषण विशेषज्ञ',
    'nav.restaurants': 'रेस्टोरेंट खोजें',
    'nav.profile': 'मेरी प्रोफाइल',

    'dashboard.greeting': 'नमस्ते! 👋',
    'dashboard.subtitle': 'आज का आपका पोषण सारांश',
    'dashboard.calories': 'आज की कैलोरी',
    'dashboard.protein': 'प्रोटीन',
    'dashboard.carbs': 'कार्ब्स',
    'dashboard.fat': 'वसा',
    'dashboard.health_score': 'स्वास्थ्य स्कोर',
    'dashboard.score_info': 'आपके पोषण संतुलन पर आधारित',
    'dashboard.macro_breakdown': 'मैक्रो विवरण',
    'dashboard.weekly_trend': 'साप्ताहिक कैलोरी ट्रेंड',
    'dashboard.recent_meals': 'हाल के भोजन',
    'dashboard.view_all': 'सभी देखें',
    'dashboard.no_meals': 'अभी कोई भोजन रिकॉर्ड नहीं। खाना स्कैन करें! 📸',
    'dashboard.quick_scan': 'खाना स्कैन',
    'dashboard.quick_scan_desc': 'फोटो या आवाज',
    'dashboard.quick_chat': 'AI से पूछें',
    'dashboard.quick_chat_desc': 'पोषण विशेषज्ञ से बात करें',
    'dashboard.quick_plan': 'भोजन योजना',
    'dashboard.quick_plan_desc': 'AI द्वारा योजना',

    'analyzer.title': 'खाना विश्लेषक 📸',
    'analyzer.subtitle': 'फोटो अपलोड करें, भोजन बताएं, या आवाज से बताएं',
    'analyzer.upload_title': 'यहां खाने की फोटो डालें',
    'analyzer.upload_desc': 'या क्लिक करें • JPG, PNG, WebP',
    'analyzer.or_describe': 'या अपना भोजन बताएं',
    'analyzer.text_placeholder': 'जैसे, मैंने दाल चावल और रायता खाया',
    'analyzer.analyze': 'विश्लेषण',
    'analyzer.analyzing': 'खाना विश्लेषित हो रहा है...',
    'analyzer.save': '💾 सेव करें',
    'analyzer.new': '🔄 नया विश्लेषण',

    'nutrients.protein': 'प्रोटीन',
    'nutrients.carbs': 'कार्ब्स',
    'nutrients.fat': 'वसा',
    'nutrients.fiber': 'फाइबर',
    'nutrients.sugar': 'शुगर',

    'meal_planner.title': 'भोजन योजना 🍽️',
    'meal_planner.generate': 'AI भोजन योजना बनाएं',
    'meal_planner.generating': 'आपकी भोजन योजना बनाई जा रही है...',

    'chat.title': 'AI पोषण विशेषज्ञ 💬',
    'chat.welcome': 'नमस्ते! मैं आपका AI पोषण विशेषज्ञ हूं। खाने, पोषण, या स्वास्थ्य के बारे में कुछ भी पूछें!',
    'chat.input_placeholder': 'पोषण, खाना, या आहार के बारे में पूछें...',
    'chat.suggestion_1': 'रात को क्या खाना चाहिए?',
    'chat.suggestion_2': 'प्रोटीन कैसे बढ़ाएं?',
    'chat.suggestion_3': 'क्या मेरा खाना संतुलित है?',
    'chat.suggestion_4': 'स्वस्थ भारतीय स्नैक्स?',

    'restaurants.title': 'स्वस्थ रेस्टोरेंट 🗺️',
    'restaurants.enable_location': 'लोकेशन चालू करें',

    'profile.title': 'मेरी प्रोफाइल 👤',
    'profile.save': '💾 प्रोफाइल सेव करें',
  },

  mr: {
    'nav.dashboard': 'डॅशबोर्ड',
    'nav.analyzer': 'अन्न विश्लेषक',
    'nav.meal_planner': 'जेवण नियोजक',
    'nav.chat': 'AI पोषणतज्ञ',
    'nav.restaurants': 'रेस्टॉरंट शोधक',
    'nav.profile': 'माझी प्रोफाइल',

    'dashboard.greeting': 'नमस्कार! 👋',
    'dashboard.subtitle': 'आजचा तुमचा पोषण आढावा',
    'dashboard.calories': 'आजच्या कॅलरी',
    'dashboard.protein': 'प्रथिने',
    'dashboard.carbs': 'कार्ब्स',
    'dashboard.fat': 'चरबी',
    'dashboard.health_score': 'आरोग्य गुण',
    'dashboard.quick_scan': 'अन्न स्कॅन',
    'dashboard.quick_chat': 'AI ला विचारा',
    'dashboard.quick_plan': 'जेवण योजना',
    'dashboard.no_meals': 'अजून जेवण नोंदवलेले नाही. अन्न स्कॅन करा! 📸',

    'analyzer.title': 'अन्न विश्लेषक 📸',
    'analyzer.text_placeholder': 'उदा., मी दाल भात आणि रायता खाल्ला',
    'analyzer.analyze': 'विश्लेषण',

    'chat.title': 'AI पोषणतज्ञ 💬',
    'chat.welcome': 'नमस्कार! मी तुमचा AI पोषणतज्ञ आहे. अन्न, पोषण, किंवा आरोग्यबद्दल काहीही विचारा!',

    'profile.title': 'माझी प्रोफाइल 👤',
    'profile.save': '💾 प्रोफाइल जतन करा',
  }
};

let currentLang = 'en';

/**
 * Set the current language
 */
export function setLanguage(lang) {
  if (!translations[lang]) {
    console.warn(`[i18n] Language '${lang}' not supported`);
    return;
  }
  
  currentLang = lang;
  localStorage.setItem('nutrisense_lang', lang);
  applyTranslations();
}

/**
 * Get current language
 */
export function getLanguage() {
  return currentLang;
}

/**
 * Get a translation string
 */
export function t(key) {
  return translations[currentLang]?.[key] || translations.en[key] || key;
}

/**
 * Apply translations to all elements with data-i18n
 */
export function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const translation = t(key);
    if (translation) {
      el.textContent = translation;
    }
  });

  // Handle placeholder translations
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const translation = t(key);
    if (translation) {
      el.placeholder = translation;
    }
  });

  // Update HTML lang attribute
  document.documentElement.lang = currentLang;
}

/**
 * Initialize i18n
 */
export function initI18n() {
  const saved = localStorage.getItem('nutrisense_lang');
  if (saved && translations[saved]) {
    currentLang = saved;
  }
  applyTranslations();
}
