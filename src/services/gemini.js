/**
 * NutriSense — Google Gemini AI Service
 * Multimodal food analysis, meal planning, AI nutritionist chat
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { cacheGet, cacheSet } from '../utils/cache.js';
import { geminiRateLimiter } from '../utils/security.js';
import { sanitizeInput } from '../utils/security.js';

let genAI = null;
let model = null;
let chatSession = null;

const GEMINI_MODEL = 'gemini-1.5-flash';

/**
 * Initialize Gemini API
 */
export function initGemini() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[Gemini] No API key found. Running in demo mode.');
    return false;
  }
  
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ 
      model: GEMINI_MODEL,
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 2048,
      }
    });
    return true;
  } catch (error) {
    console.error('[Gemini] Init error:', error);
    return false;
  }
}

/**
 * Analyze food from an image (multimodal)
 * @param {string} imageBase64 - Base64 encoded food image
 * @returns {Promise<object>} Nutritional analysis
 */
export async function analyzeFoodImage(imageBase64) {
  // Check cache
  const cacheKey = imageBase64.slice(0, 100); // Use first 100 chars as key
  const cached = cacheGet('food_image', cacheKey);
  if (cached) return cached;
  
  // Rate limit check
  if (!geminiRateLimiter.tryConsume()) {
    throw new Error('Rate limit exceeded. Please wait a moment before trying again.');
  }

  if (!model) {
    return getDemoFoodAnalysis('Unknown Food');
  }

  const prompt = `You are a professional nutritionist AI. Analyze the food in this image and provide a detailed nutritional breakdown.

Return ONLY valid JSON (no markdown, no code fences) in this exact format:
{
  "name": "Name of the dish/food",
  "cuisine": "Cuisine type (e.g., Indian, Italian, Mexican)",
  "servingSize": "Estimated serving size",
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "fiber": 0,
  "sugar": 0,
  "sodium": 0,
  "micronutrients": {
    "vitaminA": "amount or % DV",
    "vitaminC": "amount or % DV",
    "vitaminD": "amount or % DV",
    "calcium": "amount or % DV",
    "iron": "amount or % DV",
    "potassium": "amount or % DV"
  },
  "healthScore": 0,
  "healthCategory": "Very Healthy|Healthy|Moderate|Unhealthy",
  "insights": "2-3 sentences about the health profile of this food, benefits and concerns",
  "alternatives": [
    {"name": "healthier alternative 1", "reason": "why it's healthier", "caloriesSaved": 0},
    {"name": "healthier alternative 2", "reason": "why it's healthier", "caloriesSaved": 0}
  ],
  "ingredients": ["ingredient1", "ingredient2"],
  "isIndianFood": false,
  "dietaryFlags": ["vegetarian", "gluten-free"]
}

healthScore should be 0-100. All numeric values should be realistic estimates for one serving. If uncertain, provide best estimates. Be accurate for Indian foods especially.`;

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64
        }
      }
    ]);
    
    const text = result.response.text();
    const analysis = parseGeminiResponse(text);
    
    // Cache the result
    cacheSet('food_image', cacheKey, analysis);
    
    return analysis;
  } catch (error) {
    console.error('[Gemini] Image analysis error:', error);
    throw new Error('Failed to analyze food image. Please try again.');
  }
}

/**
 * Analyze food from text description
 * @param {string} description - Text description of the food
 * @returns {Promise<object>} Nutritional analysis
 */
export async function analyzeFoodText(description) {
  const sanitized = sanitizeInput(description);
  
  // Check cache
  const cached = cacheGet('food_text', sanitized.toLowerCase());
  if (cached) return cached;
  
  if (!geminiRateLimiter.tryConsume()) {
    throw new Error('Rate limit exceeded. Please wait a moment before trying again.');
  }

  if (!model) {
    return getDemoFoodAnalysis(sanitized);
  }

  const prompt = `You are a professional nutritionist AI. The user described their meal as: "${sanitized}"

Analyze this meal and provide a detailed nutritional breakdown.

Return ONLY valid JSON (no markdown, no code fences) in this exact format:
{
  "name": "Name of the dish/food",
  "cuisine": "Cuisine type",
  "servingSize": "Estimated serving size",
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "fiber": 0,
  "sugar": 0,
  "sodium": 0,
  "micronutrients": {
    "vitaminA": "amount or % DV",
    "vitaminC": "amount or % DV",
    "vitaminD": "amount or % DV",
    "calcium": "amount or % DV",
    "iron": "amount or % DV",
    "potassium": "amount or % DV"
  },
  "healthScore": 0,
  "healthCategory": "Very Healthy|Healthy|Moderate|Unhealthy",
  "insights": "2-3 sentences about the health profile",
  "alternatives": [
    {"name": "healthier alternative 1", "reason": "why", "caloriesSaved": 0},
    {"name": "healthier alternative 2", "reason": "why", "caloriesSaved": 0}
  ],
  "ingredients": ["ingredient1", "ingredient2"],
  "isIndianFood": false,
  "dietaryFlags": ["vegetarian"]
}

healthScore should be 0-100. Be especially accurate for Indian foods. Provide realistic values.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const analysis = parseGeminiResponse(text);
    
    cacheSet('food_text', sanitized.toLowerCase(), analysis);
    
    return analysis;
  } catch (error) {
    console.error('[Gemini] Text analysis error:', error);
    throw new Error('Failed to analyze food. Please try again.');
  }
}

/**
 * Generate a personalized meal plan
 */
export async function generateMealPlan(userProfile, preferences) {
  if (!geminiRateLimiter.tryConsume()) {
    throw new Error('Rate limit exceeded. Please wait a moment.');
  }

  const cacheKey = JSON.stringify({ ...preferences, goal: userProfile?.goals?.[0] });
  const cached = cacheGet('meal_plan', cacheKey);
  if (cached) return cached;

  if (!model) {
    return getDemoMealPlan();
  }

  const prompt = `You are an expert nutritionist creating a personalized daily meal plan.

User Profile:
- Age: ${userProfile?.age || 'Not specified'}
- Gender: ${userProfile?.gender || 'Not specified'}
- Activity Level: ${userProfile?.activity || 'moderate'}
- Health Goals: ${userProfile?.goals?.join(', ') || 'general health'}
- Dietary Preferences: ${userProfile?.dietaryPrefs?.join(', ') || 'none'}
- Allergies: ${userProfile?.allergies?.join(', ') || 'none'}

Plan Preferences:
- Diet Type: ${preferences.dietType || 'balanced'}
- Target Calories: ${preferences.targetCalories || 2000}
- Meals per Day: ${preferences.mealsPerDay || 3}
- Preferred Cuisine: ${preferences.cuisine || 'mixed'}

Return ONLY valid JSON (no markdown, no code fences):
{
  "totalCalories": 0,
  "totalProtein": 0,
  "totalCarbs": 0,
  "totalFat": 0,
  "meals": [
    {
      "type": "Breakfast|Lunch|Dinner|Snack",
      "name": "Meal name",
      "description": "Brief description",
      "calories": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0,
      "fiber": 0,
      "prepTime": "15 mins",
      "ingredients": ["ingredient 1", "ingredient 2"],
      "instructions": "Brief cooking instructions"
    }
  ],
  "tips": ["Tip 1 for the day", "Tip 2"],
  "alternatives": {"Breakfast": "Alternative breakfast suggestion"}
}

Make it practical, delicious, and nutritionally balanced. If Indian cuisine is preferred, use authentic Indian dishes with accurate nutrition values.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const plan = parseGeminiResponse(text);
    
    cacheSet('meal_plan', cacheKey, plan);
    
    return plan;
  } catch (error) {
    console.error('[Gemini] Meal plan error details:', error);
    throw new Error('Failed to generate meal plan: ' + (error.message || 'Please try again.'));
  }
}

/**
 * AI Nutritionist Chat
 */
export async function chatWithNutritionist(message, userContext = {}) {
  const sanitized = sanitizeInput(message);
  
  if (!geminiRateLimiter.tryConsume()) {
    throw new Error('Rate limit exceeded. Please wait a moment.');
  }

  if (!model) {
    return getDemoChatResponse(sanitized);
  }

  // Initialize or reuse chat session
  if (!chatSession) {
    const systemPrompt = `You are NutriSense AI, a friendly and knowledgeable nutritionist assistant. You provide personalized dietary advice, answer nutrition questions, and help users build healthier eating habits.

User Context:
- Name: ${userContext.name || 'User'}
- Age: ${userContext.age || 'Not specified'}
- Goals: ${userContext.goals?.join(', ') || 'general health'}
- Dietary Preferences: ${userContext.dietaryPrefs?.join(', ') || 'none'}
- Allergies: ${userContext.allergies?.join(', ') || 'none'}
- Today's Intake: ${userContext.todayCalories || 0} calories, ${userContext.todayProtein || 0}g protein

Guidelines:
- Be concise but informative (2-4 paragraphs max)
- Use emojis sparingly for friendliness
- Reference their specific profile when relevant
- For Indian food queries, provide accurate nutritional information
- Always prioritize health safety — recommend consulting a doctor for medical conditions
- Provide specific, actionable advice
- If asked about meal timing, consider the current time of day`;

    chatSession = model.startChat({
      history: [
        { role: 'user', parts: [{ text: 'System: ' + systemPrompt }] },
        { role: 'model', parts: [{ text: 'I understand. I\'m ready to help as NutriSense AI nutritionist.' }] }
      ]
    });
  }

  try {
    const result = await chatSession.sendMessage(sanitized);
    return result.response.text();
  } catch (error) {
    console.error('[Gemini] Chat error details:', error);
    // Reset chat session on error
    chatSession = null;
    throw new Error('Chat error: ' + (error.message || 'Please try again.'));
  }
}

/**
 * Reset chat session (for new conversations or context update)
 */
export function resetChatSession() {
  chatSession = null;
}

// ═══ Response Parser ═══

/**
 * Parse Gemini response text to JSON
 * Handles various response formats (with/without code fences)
 */
export function parseGeminiResponse(text) {
  if (!text) throw new Error('Empty response from AI');
  
  let cleaned = text.trim();
  
  // Remove markdown code fences if present
  cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
  
  // Remove any leading/trailing whitespace and newlines
  cleaned = cleaned.trim();
  
  // Find the first { and last }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error('No JSON object found in response');
  }
  
  cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Try to fix common JSON issues
    cleaned = cleaned
      .replace(/,\s*}/g, '}')     // trailing commas
      .replace(/,\s*\]/g, ']')    // trailing commas in arrays
      .replace(/'/g, '"')         // single quotes
      .replace(/[\r\n\t]/g, ' '); // newlines and tabs
    
    try {
      return JSON.parse(cleaned);
    } catch {
      console.error('[Gemini] JSON parse error:', e.message, '\nText:', text.slice(0, 200));
      throw new Error('Failed to parse AI response');
    }
  }
}

// ═══ Demo Mode Responses ═══

function getDemoFoodAnalysis(name) {
  return {
    name: name || 'Sample Food',
    cuisine: 'Indian',
    servingSize: '1 plate (250g)',
    calories: 350,
    protein: 12,
    carbs: 45,
    fat: 14,
    fiber: 6,
    sugar: 4,
    sodium: 580,
    micronutrients: {
      vitaminA: '15% DV',
      vitaminC: '8% DV',
      vitaminD: '2% DV',
      calcium: '12% DV',
      iron: '18% DV',
      potassium: '10% DV'
    },
    healthScore: 72,
    healthCategory: 'Healthy',
    insights: 'This is a well-balanced meal with good protein and fiber content. The moderate calorie count makes it suitable for most dietary goals. Consider adding more vegetables to boost vitamin content.',
    alternatives: [
      { name: 'Brown rice instead of white', reason: 'More fiber and lower glycemic index', caloriesSaved: 30 },
      { name: 'Grilled instead of fried', reason: 'Reduces fat content significantly', caloriesSaved: 80 }
    ],
    ingredients: ['rice', 'dal', 'vegetables', 'spices', 'oil'],
    isIndianFood: true,
    dietaryFlags: ['vegetarian']
  };
}

function getDemoMealPlan() {
  return {
    totalCalories: 1950,
    totalProtein: 85,
    totalCarbs: 245,
    totalFat: 65,
    meals: [
      {
        type: 'Breakfast',
        name: 'Masala Oats with Fruit',
        description: 'Savory oats cooked with vegetables and Indian spices, served with fresh fruit',
        calories: 380,
        protein: 14,
        carbs: 55,
        fat: 12,
        fiber: 8,
        prepTime: '15 mins',
        ingredients: ['rolled oats', 'mixed vegetables', 'turmeric', 'cumin', 'banana', 'curd'],
        instructions: 'Cook oats with vegetables and spices. Serve with curd and fresh fruit on the side.'
      },
      {
        type: 'Lunch',
        name: 'Dal Tadka with Brown Rice & Salad',
        description: 'Yellow lentils with tempering, served with brown rice and fresh vegetable salad',
        calories: 550,
        protein: 22,
        carbs: 78,
        fat: 15,
        fiber: 12,
        prepTime: '30 mins',
        ingredients: ['toor dal', 'brown rice', 'tomatoes', 'onions', 'garlic', 'cumin', 'ghee', 'cucumber', 'carrot'],
        instructions: 'Cook dal with spices, prepare brown rice. Make tadka with ghee and cumin. Serve with fresh salad.'
      },
      {
        type: 'Snack',
        name: 'Sprouts Chaat',
        description: 'Mixed sprouts with lemon, vegetables, and chaat spices',
        calories: 180,
        protein: 10,
        carbs: 25,
        fat: 4,
        fiber: 6,
        prepTime: '10 mins',
        ingredients: ['mixed sprouts', 'onion', 'tomato', 'lemon', 'chaat masala', 'green chili'],
        instructions: 'Mix boiled sprouts with chopped vegetables, lemon juice, and chaat masala.'
      },
      {
        type: 'Dinner',
        name: 'Palak Paneer with Roti',
        description: 'Spinach and cottage cheese curry with whole wheat flatbread',
        calories: 520,
        protein: 25,
        carbs: 52,
        fat: 22,
        fiber: 8,
        prepTime: '35 mins',
        ingredients: ['spinach', 'paneer', 'onion', 'tomato', 'garlic', 'ginger', 'cream', 'whole wheat flour'],
        instructions: 'Blanch and puree spinach. Cook with paneer cubes and spices. Serve with fresh rotis.'
      },
      {
        type: 'Snack',
        name: 'Masala Buttermilk + Almonds',
        description: 'Spiced buttermilk with a handful of almonds',
        calories: 150,
        protein: 8,
        carbs: 10,
        fat: 9,
        fiber: 2,
        prepTime: '5 mins',
        ingredients: ['curd', 'water', 'cumin', 'mint', 'salt', 'almonds'],
        instructions: 'Blend curd with water and spices. Enjoy with 10-12 almonds.'
      }
    ],
    tips: [
      '💧 Drink at least 8 glasses of water throughout the day',
      '🍋 Start your morning with warm lemon water for better digestion',
      '🕐 Try to eat dinner at least 2 hours before bedtime'
    ],
    alternatives: {
      'Breakfast': 'Moong Dal Chilla with mint chutney (320 cal)',
      'Lunch': 'Rajma Chawal with raita (580 cal)',
      'Dinner': 'Mixed Vegetable Khichdi with papad (450 cal)'
    }
  };
}

function getDemoChatResponse(message) {
  const lower = message.toLowerCase();
  
  if (lower.includes('protein')) {
    return 'Great question about protein! 💪 For an adult with moderate activity, aim for 0.8-1.2g of protein per kg of body weight. Indian foods rich in protein include paneer (18g per 100g), chickpeas (19g per 100g), and moong dal (24g per 100g). Try adding a serving of dal or sprouts to each meal!';
  }
  if (lower.includes('weight loss') || lower.includes('lose weight')) {
    return 'For healthy weight loss, I recommend a calorie deficit of 500 kcal/day for ~0.5kg loss per week. 📉 Focus on:\n\n1. High protein foods to preserve muscle\n2. Fiber-rich foods for satiety (oats, vegetables, dal)\n3. Avoiding liquid calories and refined sugar\n4. Eating mindfully — no distractions while eating\n\nWould you like me to create a personalized meal plan for your weight loss goal?';
  }
  if (lower.includes('dinner') || lower.includes('eat')) {
    return 'For a healthy dinner tonight, I suggest: 🍽️\n\n**Grilled Paneer Tikka Salad** (380 cal)\n- Marinated paneer grilled with bell peppers\n- Mixed green salad with cucumber, tomatoes\n- Mint-yogurt dressing\n\nThis gives you 22g protein, 15g fiber, and keeps calories moderate for the evening. Want me to suggest alternatives?';
  }
  
  return 'That\'s a great nutrition question! 🌿 Based on general dietary guidelines, I\'d recommend focusing on a balanced mix of whole grains, lean proteins, healthy fats, and plenty of fruits/vegetables. Each meal should ideally have a good balance of macronutrients.\n\nWould you like me to go into more specific detail about your particular question? I can also create a customized plan based on your profile!';
}
