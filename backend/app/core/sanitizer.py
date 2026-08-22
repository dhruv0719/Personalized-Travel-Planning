import re
import html
from typing import Optional

SCRIPT_TAG_PATTERN = re.compile(r"(?i)<\s*script[^>]*>.*?<\s*/\s*script\s*>", re.DOTALL)
HTML_TAG_PATTERN = re.compile(r"<[^>]*?>")
JAVASCRIPT_URI_PATTERN = re.compile(r"(?i)javascript:\s*")


def sanitize_text(text: Optional[str]) -> Optional[str]:
    """
    Sanitizes user input by stripping <script> tags, general HTML elements,
    and javascript: URI schemas, while trimming whitespace.
    Prevents Stored XSS and content injection attacks.
    """
    if text is None:
        return None

    # 1. Remove entire <script>...</script> blocks
    cleaned = SCRIPT_TAG_PATTERN.sub("", text)

    # 2. Strip remaining HTML tags
    cleaned = HTML_TAG_PATTERN.sub("", cleaned)

    # 3. Strip javascript: URI schemes
    cleaned = JAVASCRIPT_URI_PATTERN.sub("", cleaned)

    # 4. Clean whitespace
    cleaned = cleaned.strip()

    return cleaned
