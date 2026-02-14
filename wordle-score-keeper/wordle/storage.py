import sqlite3
from datetime import datetime

from wordle.parser import GameResult


def init_db(db_path: str):
    """Create the games table if it doesn't exist."""
    conn = sqlite3.connect(db_path)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS games (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player TEXT NOT NULL,
            wordle_number TEXT NOT NULL,
            score TEXT NOT NULL,
            points INTEGER NOT NULL,
            hard_mode BOOLEAN NOT NULL,
            recorded_at TEXT NOT NULL,
            UNIQUE(player, wordle_number)
        )
    """)
    conn.commit()
    conn.close()


def save_games(db_path: str, game_results: list[GameResult]) -> int:
    """Insert game results, skipping duplicates. Returns count of new records."""
    conn = sqlite3.connect(db_path)
    inserted = 0
    for game in game_results:
        try:
            conn.execute(
                "INSERT INTO games (player, wordle_number, score, points, hard_mode, recorded_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (
                    game.player,
                    game.wordle_number,
                    str(game.score),
                    game.points,
                    game.hard_mode,
                    datetime.now().isoformat(),
                ),
            )
            inserted += 1
        except sqlite3.IntegrityError:
            pass  # Duplicate player+wordle_number, skip
    conn.commit()
    conn.close()
    return inserted


def load_all_games(db_path: str) -> list[GameResult]:
    """Load all games from the database."""
    conn = sqlite3.connect(db_path)
    rows = conn.execute(
        "SELECT player, wordle_number, score, hard_mode FROM games"
    ).fetchall()
    conn.close()

    results = []
    for player, wordle_number, score, hard_mode in rows:
        score = int(score) if score.isdigit() else "X"
        results.append(GameResult(player, wordle_number, score, bool(hard_mode)))
    return results


def load_games_by_date_range(db_path: str, start: str, end: str) -> list[GameResult]:
    """Load games recorded within a date range (ISO format strings)."""
    conn = sqlite3.connect(db_path)
    rows = conn.execute(
        "SELECT player, wordle_number, score, hard_mode FROM games "
        "WHERE recorded_at >= ? AND recorded_at <= ?",
        (start, end),
    ).fetchall()
    conn.close()

    results = []
    for player, wordle_number, score, hard_mode in rows:
        score = int(score) if score.isdigit() else "X"
        results.append(GameResult(player, wordle_number, score, bool(hard_mode)))
    return results
