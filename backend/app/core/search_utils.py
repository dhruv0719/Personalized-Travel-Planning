import unicodedata
import re
from typing import List


def escape_like(text: str) -> str:
    """
    Escapes SQL LIKE wildcards: %, _, \ so they are matched literally.
    """
    if not text:
        return ""
    return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def unaccent(text: str) -> str:
    """
    Removes accents / diacritics from a string.
    Example: 'São Paulo' -> 'Sao Paulo', 'München' -> 'Munchen', 'Tōkyō' -> 'Tokyo'
    """
    if not text:
        return ""
    normalized = unicodedata.normalize("NFKD", text)
    return "".join(c for c in normalized if not unicodedata.combining(c))


def get_search_variations(query: str) -> List[str]:
    """
    Generates variations of a search query for resilient matching:
    1. Raw search query
    2. Unaccented / ASCII normalized query
    """
    if not query:
        return []
    cleaned = query.strip()
    raw_escaped = escape_like(cleaned)
    unaccent_escaped = escape_like(unaccent(cleaned))
    
    variations = [raw_escaped]
    if unaccent_escaped != raw_escaped and unaccent_escaped:
        variations.append(unaccent_escaped)
    return variations
