import re


def similarity_percent(left: str, right: str) -> float:
    """Jaccard similarity over normalized five-token shingles (or tokens for short PDFs)."""
    def shingles(text: str) -> set[tuple[str, ...]]:
        tokens = re.findall(r"[\w]+", text.casefold())
        if not tokens:
            return set()
        width = min(5, len(tokens))
        return {tuple(tokens[i : i + width]) for i in range(max(1, len(tokens) - width + 1))}

    a, b = shingles(left), shingles(right)
    if not a and not b:
        return 0.0
    return round(100 * len(a & b) / len(a | b), 2)

