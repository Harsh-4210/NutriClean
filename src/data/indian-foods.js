/**
 * NutriSense — Indian Foods Database
 * Pre-mapped nutrition data for 80+ common Indian dishes
 * Supplements Gemini API with instant local lookups
 */

export const indianFoods = {
  // ═══ Breakfast ═══
  "idli": { name: "Idli (2 pcs)", calories: 130, protein: 4, carbs: 24, fat: 1, fiber: 2, sugar: 1, cuisine: "South Indian", diet: ["vegetarian", "vegan"], serving: "2 pieces (100g)" },
  "dosa": { name: "Plain Dosa", calories: 168, protein: 4, carbs: 28, fat: 5, fiber: 1, sugar: 2, cuisine: "South Indian", diet: ["vegetarian", "vegan"], serving: "1 dosa (120g)" },
  "masala dosa": { name: "Masala Dosa", calories: 285, protein: 7, carbs: 42, fat: 10, fiber: 3, sugar: 3, cuisine: "South Indian", diet: ["vegetarian"], serving: "1 dosa (200g)" },
  "poha": { name: "Poha", calories: 244, protein: 5, carbs: 42, fat: 7, fiber: 3, sugar: 2, cuisine: "Maharashtrian", diet: ["vegetarian", "vegan"], serving: "1 plate (200g)" },
  "upma": { name: "Upma", calories: 210, protein: 5, carbs: 35, fat: 6, fiber: 2, sugar: 1, cuisine: "South Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "paratha": { name: "Plain Paratha", calories: 220, protein: 5, carbs: 30, fat: 10, fiber: 2, sugar: 1, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 paratha (80g)" },
  "aloo paratha": { name: "Aloo Paratha", calories: 300, protein: 7, carbs: 42, fat: 12, fiber: 3, sugar: 2, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 paratha (120g)" },
  "puri": { name: "Puri (2 pcs)", calories: 300, protein: 5, carbs: 34, fat: 16, fiber: 2, sugar: 1, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "2 puris (80g)" },
  "medu vada": { name: "Medu Vada (2 pcs)", calories: 294, protein: 10, carbs: 30, fat: 15, fiber: 4, sugar: 1, cuisine: "South Indian", diet: ["vegetarian", "vegan"], serving: "2 vadas (100g)" },
  "pongal": { name: "Ven Pongal", calories: 260, protein: 8, carbs: 40, fat: 8, fiber: 2, sugar: 1, cuisine: "South Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "sabudana khichdi": { name: "Sabudana Khichdi", calories: 320, protein: 6, carbs: 55, fat: 10, fiber: 1, sugar: 2, cuisine: "Maharashtrian", diet: ["vegetarian"], serving: "1 plate (200g)" },
  "thepla": { name: "Thepla (2 pcs)", calories: 240, protein: 6, carbs: 32, fat: 10, fiber: 3, sugar: 1, cuisine: "Gujarati", diet: ["vegetarian"], serving: "2 theplas (80g)" },

  // ═══ Dal & Lentils ═══
  "dal tadka": { name: "Dal Tadka", calories: 180, protein: 12, carbs: 25, fat: 5, fiber: 7, sugar: 2, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "dal makhani": { name: "Dal Makhani", calories: 280, protein: 14, carbs: 30, fat: 12, fiber: 8, sugar: 3, cuisine: "Punjabi", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "sambar": { name: "Sambar", calories: 140, protein: 8, carbs: 22, fat: 3, fiber: 5, sugar: 3, cuisine: "South Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "rasam": { name: "Rasam", calories: 60, protein: 2, carbs: 10, fat: 1, fiber: 1, sugar: 2, cuisine: "South Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "chana dal": { name: "Chana Dal", calories: 200, protein: 13, carbs: 28, fat: 5, fiber: 8, sugar: 2, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "moong dal": { name: "Moong Dal", calories: 150, protein: 12, carbs: 22, fat: 2, fiber: 5, sugar: 1, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },

  // ═══ Rice Dishes ═══
  "jeera rice": { name: "Jeera Rice", calories: 220, protein: 4, carbs: 42, fat: 5, fiber: 1, sugar: 0, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 plate (200g)" },
  "biryani veg": { name: "Veg Biryani", calories: 350, protein: 8, carbs: 52, fat: 12, fiber: 3, sugar: 2, cuisine: "Hyderabadi", diet: ["vegetarian"], serving: "1 plate (300g)" },
  "chicken biryani": { name: "Chicken Biryani", calories: 450, protein: 28, carbs: 50, fat: 16, fiber: 2, sugar: 2, cuisine: "Hyderabadi", diet: [], serving: "1 plate (350g)" },
  "pulao": { name: "Vegetable Pulao", calories: 280, protein: 6, carbs: 48, fat: 8, fiber: 3, sugar: 2, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 plate (250g)" },
  "curd rice": { name: "Curd Rice", calories: 240, protein: 8, carbs: 38, fat: 6, fiber: 1, sugar: 4, cuisine: "South Indian", diet: ["vegetarian"], serving: "1 plate (250g)" },
  "lemon rice": { name: "Lemon Rice", calories: 250, protein: 5, carbs: 45, fat: 6, fiber: 1, sugar: 1, cuisine: "South Indian", diet: ["vegetarian", "vegan"], serving: "1 plate (250g)" },
  "khichdi": { name: "Khichdi", calories: 200, protein: 10, carbs: 32, fat: 4, fiber: 4, sugar: 1, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (250g)" },

  // ═══ Sabzi / Curries ═══
  "paneer butter masala": { name: "Paneer Butter Masala", calories: 380, protein: 18, carbs: 16, fat: 28, fiber: 2, sugar: 5, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "palak paneer": { name: "Palak Paneer", calories: 320, protein: 20, carbs: 12, fat: 22, fiber: 4, sugar: 3, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "chole": { name: "Chole (Chana Masala)", calories: 240, protein: 14, carbs: 35, fat: 6, fiber: 10, sugar: 4, cuisine: "Punjabi", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "rajma": { name: "Rajma Curry", calories: 220, protein: 14, carbs: 32, fat: 5, fiber: 9, sugar: 3, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "aloo gobi": { name: "Aloo Gobi", calories: 180, protein: 5, carbs: 25, fat: 8, fiber: 4, sugar: 3, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "bhindi masala": { name: "Bhindi Masala", calories: 150, protein: 4, carbs: 18, fat: 8, fiber: 5, sugar: 3, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "baingan bharta": { name: "Baingan Bharta", calories: 165, protein: 4, carbs: 18, fat: 9, fiber: 6, sugar: 4, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "malai kofta": { name: "Malai Kofta", calories: 420, protein: 12, carbs: 28, fat: 30, fiber: 3, sugar: 5, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "kadai paneer": { name: "Kadai Paneer", calories: 350, protein: 18, carbs: 14, fat: 26, fiber: 3, sugar: 4, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "matar paneer": { name: "Matar Paneer", calories: 330, protein: 18, carbs: 20, fat: 22, fiber: 5, sugar: 4, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "mix veg curry": { name: "Mixed Vegetable Curry", calories: 160, protein: 5, carbs: 22, fat: 6, fiber: 5, sugar: 3, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (200g)" },
  "dal chawal": { name: "Dal Chawal", calories: 350, protein: 14, carbs: 55, fat: 7, fiber: 6, sugar: 2, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 plate (350g)" },

  // ═══ Breads ═══
  "roti": { name: "Roti / Chapati", calories: 104, protein: 3, carbs: 20, fat: 1, fiber: 2, sugar: 0, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 roti (40g)" },
  "naan": { name: "Naan", calories: 260, protein: 8, carbs: 45, fat: 5, fiber: 2, sugar: 3, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 naan (90g)" },
  "butter naan": { name: "Butter Naan", calories: 320, protein: 8, carbs: 45, fat: 12, fiber: 2, sugar: 3, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 naan (100g)" },
  "garlic naan": { name: "Garlic Naan", calories: 300, protein: 8, carbs: 46, fat: 10, fiber: 2, sugar: 3, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 naan (95g)" },
  "kulcha": { name: "Kulcha", calories: 280, protein: 7, carbs: 42, fat: 9, fiber: 2, sugar: 2, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 kulcha (90g)" },
  "bhatura": { name: "Bhatura", calories: 330, protein: 7, carbs: 45, fat: 14, fiber: 2, sugar: 2, cuisine: "Punjabi", diet: ["vegetarian"], serving: "1 bhatura (100g)" },

  // ═══ Snacks ═══
  "samosa": { name: "Samosa (1 pc)", calories: 260, protein: 5, carbs: 30, fat: 14, fiber: 2, sugar: 1, cuisine: "North Indian", diet: ["vegetarian", "vegan"], serving: "1 samosa (80g)" },
  "pakora": { name: "Pakora / Bhajiya (5 pcs)", calories: 250, protein: 5, carbs: 22, fat: 16, fiber: 2, sugar: 1, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "5 pieces (100g)" },
  "vada pav": { name: "Vada Pav", calories: 290, protein: 6, carbs: 38, fat: 13, fiber: 2, sugar: 2, cuisine: "Maharashtrian", diet: ["vegetarian"], serving: "1 piece (120g)" },
  "pav bhaji": { name: "Pav Bhaji", calories: 400, protein: 10, carbs: 52, fat: 18, fiber: 6, sugar: 5, cuisine: "Maharashtrian", diet: ["vegetarian"], serving: "1 plate (300g)" },
  "dhokla": { name: "Dhokla (4 pcs)", calories: 180, protein: 8, carbs: 28, fat: 4, fiber: 2, sugar: 3, cuisine: "Gujarati", diet: ["vegetarian"], serving: "4 pieces (120g)" },
  "kachori": { name: "Kachori (1 pc)", calories: 280, protein: 6, carbs: 30, fat: 15, fiber: 3, sugar: 1, cuisine: "Rajasthani", diet: ["vegetarian"], serving: "1 kachori (80g)" },
  "paneer tikka": { name: "Paneer Tikka (6 pcs)", calories: 280, protein: 18, carbs: 8, fat: 20, fiber: 2, sugar: 2, cuisine: "North Indian", diet: ["vegetarian"], serving: "6 pieces (150g)" },
  "sprouts chaat": { name: "Sprouts Chaat", calories: 150, protein: 10, carbs: 22, fat: 3, fiber: 6, sugar: 2, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 bowl (150g)" },
  "bhel puri": { name: "Bhel Puri", calories: 200, protein: 5, carbs: 32, fat: 7, fiber: 3, sugar: 4, cuisine: "Maharashtrian", diet: ["vegetarian"], serving: "1 plate (150g)" },

  // ═══ Non-Veg ═══
  "butter chicken": { name: "Butter Chicken", calories: 440, protein: 32, carbs: 14, fat: 30, fiber: 2, sugar: 5, cuisine: "Punjabi", diet: [], serving: "1 bowl (250g)" },
  "chicken curry": { name: "Chicken Curry", calories: 350, protein: 30, carbs: 10, fat: 22, fiber: 2, sugar: 3, cuisine: "Pan-Indian", diet: [], serving: "1 bowl (250g)" },
  "egg curry": { name: "Egg Curry (2 eggs)", calories: 280, protein: 18, carbs: 12, fat: 18, fiber: 2, sugar: 3, cuisine: "Pan-Indian", diet: [], serving: "1 bowl (200g)" },
  "fish curry": { name: "Fish Curry", calories: 280, protein: 28, carbs: 8, fat: 15, fiber: 1, sugar: 2, cuisine: "Pan-Indian", diet: [], serving: "1 bowl (200g)" },
  "tandoori chicken": { name: "Tandoori Chicken (2 pcs)", calories: 340, protein: 36, carbs: 6, fat: 20, fiber: 1, sugar: 2, cuisine: "North Indian", diet: [], serving: "2 pieces (200g)" },
  "keema": { name: "Keema (Minced Meat)", calories: 320, protein: 24, carbs: 10, fat: 22, fiber: 2, sugar: 2, cuisine: "North Indian", diet: [], serving: "1 bowl (200g)" },

  // ═══ Sweets / Desserts ═══
  "gulab jamun": { name: "Gulab Jamun (2 pcs)", calories: 300, protein: 4, carbs: 45, fat: 12, fiber: 0, sugar: 35, cuisine: "North Indian", diet: ["vegetarian"], serving: "2 pieces (80g)" },
  "rasgulla": { name: "Rasgulla (2 pcs)", calories: 190, protein: 4, carbs: 38, fat: 2, fiber: 0, sugar: 30, cuisine: "Bengali", diet: ["vegetarian"], serving: "2 pieces (80g)" },
  "jalebi": { name: "Jalebi (3 pcs)", calories: 350, protein: 3, carbs: 55, fat: 14, fiber: 0, sugar: 40, cuisine: "North Indian", diet: ["vegetarian"], serving: "3 pieces (80g)" },
  "kheer": { name: "Kheer (Rice Pudding)", calories: 280, protein: 8, carbs: 42, fat: 10, fiber: 1, sugar: 28, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (200g)" },
  "halwa": { name: "Sooji Halwa", calories: 350, protein: 5, carbs: 48, fat: 16, fiber: 1, sugar: 30, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (150g)" },
  "laddu": { name: "Besan Laddu (2 pcs)", calories: 360, protein: 8, carbs: 40, fat: 20, fiber: 2, sugar: 28, cuisine: "North Indian", diet: ["vegetarian"], serving: "2 pieces (80g)" },

  // ═══ Drinks ═══
  "chai": { name: "Masala Chai", calories: 80, protein: 2, carbs: 12, fat: 3, fiber: 0, sugar: 10, cuisine: "Pan-Indian", diet: ["vegetarian"], serving: "1 cup (150ml)" },
  "lassi": { name: "Sweet Lassi", calories: 160, protein: 5, carbs: 24, fat: 5, fiber: 0, sugar: 20, cuisine: "Punjabi", diet: ["vegetarian"], serving: "1 glass (200ml)" },
  "buttermilk": { name: "Buttermilk (Chaas)", calories: 40, protein: 3, carbs: 5, fat: 1, fiber: 0, sugar: 4, cuisine: "Pan-Indian", diet: ["vegetarian"], serving: "1 glass (200ml)" },
  "nimbu pani": { name: "Nimbu Pani", calories: 50, protein: 0, carbs: 13, fat: 0, fiber: 0, sugar: 12, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 glass (250ml)" },
  "coconut water": { name: "Coconut Water", calories: 45, protein: 1, carbs: 9, fat: 0, fiber: 0, sugar: 6, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 glass (240ml)" },
  "mango lassi": { name: "Mango Lassi", calories: 220, protein: 6, carbs: 38, fat: 5, fiber: 1, sugar: 30, cuisine: "Punjabi", diet: ["vegetarian"], serving: "1 glass (250ml)" },

  // ═══ Accompaniments ═══
  "raita": { name: "Boondi Raita", calories: 80, protein: 4, carbs: 8, fat: 3, fiber: 0, sugar: 4, cuisine: "North Indian", diet: ["vegetarian"], serving: "1 bowl (100g)" },
  "pickle": { name: "Mango Pickle", calories: 50, protein: 0, carbs: 5, fat: 3, fiber: 1, sugar: 2, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 tbsp (15g)" },
  "papad": { name: "Roasted Papad", calories: 40, protein: 2, carbs: 6, fat: 1, fiber: 1, sugar: 0, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "1 papad (15g)" },
  "chutney": { name: "Green Chutney (Mint)", calories: 20, protein: 1, carbs: 3, fat: 0, fiber: 1, sugar: 1, cuisine: "Pan-Indian", diet: ["vegetarian", "vegan"], serving: "2 tbsp (30g)" },
};

/**
 * Look up an Indian food by name (fuzzy match)
 * @param {string} query - Food name to search
 * @returns {object|null} Food data or null
 */
export function lookupIndianFood(query) {
  if (!query) return null;
  
  const normalized = query.toLowerCase().trim();
  
  // Exact match
  if (indianFoods[normalized]) {
    return { ...indianFoods[normalized], isLocalData: true };
  }
  
  // Partial match
  for (const [key, value] of Object.entries(indianFoods)) {
    if (normalized.includes(key) || key.includes(normalized) || 
        value.name.toLowerCase().includes(normalized)) {
      return { ...value, isLocalData: true };
    }
  }
  
  return null;
}

/**
 * Search Indian foods (for autocomplete)
 */
export function searchIndianFoods(query, limit = 5) {
  if (!query || query.length < 2) return [];
  
  const normalized = query.toLowerCase().trim();
  const results = [];
  
  for (const [key, value] of Object.entries(indianFoods)) {
    if (key.includes(normalized) || value.name.toLowerCase().includes(normalized)) {
      results.push({ key, ...value });
      if (results.length >= limit) break;
    }
  }
  
  return results;
}

/**
 * Get a random healthy Indian meal suggestion
 */
export function getHealthyIndianSuggestion() {
  const healthy = Object.entries(indianFoods)
    .filter(([_, food]) => food.calories < 300 && food.protein > 8 && food.fiber > 3)
    .map(([key, food]) => ({ key, ...food }));
  
  return healthy[Math.floor(Math.random() * healthy.length)] || null;
}

/**
 * Get foods by dietary preference
 */
export function getFoodsByDiet(diet) {
  return Object.entries(indianFoods)
    .filter(([_, food]) => food.diet.includes(diet))
    .map(([key, food]) => ({ key, ...food }));
}
