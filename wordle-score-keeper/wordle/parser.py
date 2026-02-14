import re
from dataclasses import dataclass


@dataclass
class GameResult:
    player: str
    wordle_number: str
    score: int | str  # 1-6 or "X"
    hard_mode: bool

    @property
    def points(self):
        from wordle.scorer import calculate_points
        return calculate_points(self.score)


def parse_chat_log(chat_text: str) -> list[GameResult]:
    """Parse a Wordle chat log and extract game results."""
    results = []

    # Split chat into sections by username (lines that don't start with whitespace or special chars)
    sections = re.split(r"\n(?=[A-Za-z0-9_\-]+\n)", chat_text)

    for section in sections:
        lines = section.strip().split("\n")
        if not lines:
            continue

        user = lines[0].strip()

        # Match Wordle result patterns:
        # "Wordle 1557", "Wordle 1,557", "Wordle No. 1557"
        wordle_pattern = r"Wordle\s+(?:No\.\s+)?(?P<number>\d+(?:,\d+)?)\s+(?P<score>[X1-6])/6(?P<hard>\*)?"
        match = re.search(wordle_pattern, section)

        if match:
            wordle_number = match.group("number").replace(",", "")
            score_str = match.group("score")
            hard_mode = match.group("hard") is not None
            score = int(score_str) if score_str.isdigit() else "X"

            results.append(GameResult(
                player=user,
                wordle_number=wordle_number,
                score=score,
                hard_mode=hard_mode,
            ))

    return results
