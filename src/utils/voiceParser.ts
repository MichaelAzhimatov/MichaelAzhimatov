/**
 * Voice Parser Utility
 * Extracts quantities and item names from voice input
 */

// Map of spoken numbers to digits
const numberWords: { [key: string]: number } = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  thousand: 1000,
};

export interface ParsedVoiceResult {
  quantity: number | null;
  unit: string | null;
  itemName: string | null;
  confidence: 'high' | 'medium' | 'low';
}

/**
 * Parse voice input to extract quantity
 * Examples:
 * - "twenty three" → 23
 * - "forty-two boxes" → 42, unit: "boxes"
 * - "one hundred" → 100
 * - "5" → 5
 * - "apple juice" → itemName: "apple juice"
 */
export function parseVoiceInput(voiceText: string): ParsedVoiceResult {
  const text = voiceText.toLowerCase().trim();

  // Try to extract numeric quantity first
  const quantity = extractQuantity(text);
  const unit = extractUnit(text);

  // If no quantity found, treat as item name
  if (quantity === null) {
    return {
      quantity: null,
      unit: null,
      itemName: text,
      confidence: 'medium',
    };
  }

  return {
    quantity,
    unit,
    itemName: null,
    confidence: quantity !== null ? 'high' : 'low',
  };
}

/**
 * Extract numeric quantity from text
 */
function extractQuantity(text: string): number | null {
  // First, try direct digit extraction (e.g., "23", "100")
  const digitMatch = text.match(/\b(\d+(?:\.\d+)?)\b/);
  if (digitMatch) {
    return parseFloat(digitMatch[1]);
  }

  // Try word-to-number conversion
  const wordNumber = wordsToNumber(text);
  if (wordNumber !== null) {
    return wordNumber;
  }

  return null;
}

/**
 * Convert spoken numbers to digits
 */
function wordsToNumber(text: string): number | null {
  const words = text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/);
  let total = 0;
  let current = 0;

  for (const word of words) {
    const num = numberWords[word];

    if (num === undefined) {
      continue;
    }

    if (num >= 1000) {
      current = (current || 1) * num;
      total += current;
      current = 0;
    } else if (num >= 100) {
      current = (current || 1) * num;
    } else {
      current += num;
    }
  }

  total += current;

  return total > 0 ? total : null;
}

/**
 * Extract unit from text (boxes, kg, units, etc.)
 */
function extractUnit(text: string): string | null {
  const unitPatterns = [
    /\b(box|boxes)\b/i,
    /\b(unit|units)\b/i,
    /\b(piece|pieces)\b/i,
    /\b(kg|kilogram|kilograms)\b/i,
    /\b(g|gram|grams)\b/i,
    /\b(lb|lbs|pound|pounds)\b/i,
    /\b(oz|ounce|ounces)\b/i,
    /\b(liter|liters|l)\b/i,
    /\b(pack|packs)\b/i,
    /\b(case|cases)\b/i,
  ];

  for (const pattern of unitPatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

/**
 * Format quantity for display
 */
export function formatQuantity(quantity: number, unit?: string): string {
  const formattedNum = quantity % 1 === 0 ? quantity.toString() : quantity.toFixed(2);
  return unit ? `${formattedNum} ${unit}` : formattedNum;
}

/**
 * Validate if voice input seems like a quantity
 */
export function isQuantityInput(text: string): boolean {
  const quantity = extractQuantity(text);
  return quantity !== null;
}

/**
 * Extract item name from text (if no quantity detected)
 */
export function extractItemName(text: string): string {
  // Remove common quantity words and units
  return text
    .replace(/\b\d+(?:\.\d+)?\b/g, '')
    .replace(/\b(box|boxes|unit|units|piece|pieces)\b/gi, '')
    .trim();
}
