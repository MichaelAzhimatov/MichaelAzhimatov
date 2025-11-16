"""
Utility Functions
Voice parsing and other helpers
"""

import re
from typing import Dict, Optional

# Number word mappings
NUMBER_WORDS = {
    'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4,
    'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9,
    'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13,
    'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
    'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30,
    'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70,
    'eighty': 80, 'ninety': 90, 'hundred': 100, 'thousand': 1000
}

def parse_voice_quantity(text: str) -> Dict:
    """
    Parse voice input to extract quantity and/or item name

    Examples:
        "twenty three" -> {'quantity': 23, 'item_name': None}
        "forty-two boxes" -> {'quantity': 42, 'item_name': None}
        "apple juice" -> {'quantity': None, 'item_name': 'apple juice'}
        "five apple juice" -> {'quantity': 5, 'item_name': 'apple juice'}

    Args:
        text: Voice input text

    Returns:
        Dictionary with 'quantity' and 'item_name'
    """
    text = text.lower().strip()

    result = {
        'quantity': None,
        'item_name': None,
        'unit': None
    }

    # Try to extract numeric digits first (e.g., "23", "100")
    digit_match = re.search(r'\b(\d+(?:\.\d+)?)\b', text)
    if digit_match:
        result['quantity'] = int(float(digit_match.group(1)))
        # Remove the number from text to get item name
        remaining_text = text.replace(digit_match.group(1), '').strip()
        if remaining_text:
            result['item_name'] = remaining_text
        return result

    # Try to convert word numbers (e.g., "twenty three")
    quantity = words_to_number(text)
    if quantity is not None:
        result['quantity'] = quantity
        return result

    # No quantity found, treat entire text as item name
    result['item_name'] = text

    # Try to extract unit
    unit = extract_unit(text)
    if unit:
        result['unit'] = unit

    return result


def words_to_number(text: str) -> Optional[int]:
    """
    Convert spoken numbers to digits

    Examples:
        "twenty three" -> 23
        "one hundred" -> 100
        "forty-two" -> 42

    Args:
        text: Text containing number words

    Returns:
        Integer value or None
    """
    words = text.lower().replace('-', ' ').replace(',', ' ').split()

    total = 0
    current = 0

    for word in words:
        # Remove common non-number words
        word = word.strip()

        if word in NUMBER_WORDS:
            num = NUMBER_WORDS[word]

            if num >= 1000:
                current = (current or 1) * num
                total += current
                current = 0
            elif num >= 100:
                current = (current or 1) * num
            else:
                current += num
        elif word in ['and', 'a']:
            # Ignore filler words
            continue
        else:
            # Non-number word found
            if current > 0 or total > 0:
                # We had started parsing numbers but hit non-number
                break

    total += current

    return total if total > 0 else None


def extract_unit(text: str) -> Optional[str]:
    """
    Extract unit from text (boxes, kg, units, etc.)

    Args:
        text: Text to parse

    Returns:
        Unit string or None
    """
    unit_patterns = {
        r'\b(box|boxes)\b': 'boxes',
        r'\b(unit|units)\b': 'units',
        r'\b(piece|pieces)\b': 'pieces',
        r'\b(kg|kilogram|kilograms)\b': 'kg',
        r'\b(g|gram|grams)\b': 'grams',
        r'\b(lb|lbs|pound|pounds)\b': 'lbs',
        r'\b(oz|ounce|ounces)\b': 'oz',
        r'\b(liter|liters|l)\b': 'liters',
        r'\b(pack|packs)\b': 'packs',
        r'\b(case|cases)\b': 'cases',
    }

    for pattern, unit in unit_patterns.items():
        if re.search(pattern, text, re.IGNORECASE):
            return unit

    return None


def format_quantity(quantity: int, unit: str = "units") -> str:
    """
    Format quantity for display

    Args:
        quantity: Numeric quantity
        unit: Unit string

    Returns:
        Formatted string
    """
    if quantity == 1 and unit.endswith('s'):
        # Singular form
        unit = unit[:-1]

    return f"{quantity} {unit}"


def is_quantity_input(text: str) -> bool:
    """
    Check if text seems like a quantity input

    Args:
        text: Text to check

    Returns:
        True if seems like quantity, False otherwise
    """
    # Check for digits
    if re.search(r'\d', text):
        return True

    # Check for number words
    words = text.lower().split()
    for word in words:
        if word in NUMBER_WORDS:
            return True

    return False


def extract_item_name(text: str) -> str:
    """
    Extract item name from text (remove quantity words)

    Args:
        text: Text to parse

    Returns:
        Item name string
    """
    # Remove digits
    text = re.sub(r'\b\d+(?:\.\d+)?\b', '', text)

    # Remove number words
    words = text.split()
    filtered_words = [
        word for word in words
        if word.lower() not in NUMBER_WORDS and word.lower() not in ['and', 'a']
    ]

    # Remove units
    unit_words = ['box', 'boxes', 'unit', 'units', 'piece', 'pieces',
                  'kg', 'gram', 'grams', 'lb', 'lbs', 'oz', 'liter', 'liters']
    filtered_words = [
        word for word in filtered_words
        if word.lower() not in unit_words
    ]

    return ' '.join(filtered_words).strip()


# ==================== Testing Functions ====================

def test_voice_parser():
    """Test the voice parser with various inputs"""
    test_cases = [
        "twenty three",
        "forty-two boxes",
        "one hundred",
        "5",
        "apple juice",
        "five apple juice",
        "ten kilograms of bananas",
        "coca cola",
        "three hundred and fifty units"
    ]

    print("Testing Voice Parser:")
    print("=" * 50)

    for test in test_cases:
        result = parse_voice_quantity(test)
        print(f"Input: '{test}'")
        print(f"Result: {result}")
        print("-" * 50)


if __name__ == "__main__":
    test_voice_parser()
