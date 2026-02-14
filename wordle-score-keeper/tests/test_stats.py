import os
import tempfile

import pytest

from wordle.parser import GameResult
from wordle.storage import init_db, save_games
from wordle.stats import player_stats, weekly_summary, monthly_summary


@pytest.fixture
def db_path():
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    init_db(path)
    yield path
    os.unlink(path)


def _seed_games(db_path):
    games = [
        GameResult("alice", "100", 3, False),
        GameResult("alice", "101", 2, True),
        GameResult("alice", "102", "X", False),
        GameResult("bob", "100", 6, False),
    ]
    save_games(db_path, games)


def test_player_stats_average(db_path):
    _seed_games(db_path)
    stats = player_stats(db_path, "alice")
    assert stats["total_games"] == 3
    # Numeric scores: 3, 2 -> average = 2.5
    assert stats["average_score"] == 2.5


def test_player_stats_best_worst(db_path):
    _seed_games(db_path)
    stats = player_stats(db_path, "alice")
    assert stats["best_game"].score == 2
    assert stats["worst_game"].score == 3


def test_player_stats_hard_mode_pct(db_path):
    _seed_games(db_path)
    stats = player_stats(db_path, "alice")
    # 1 out of 3 games in hard mode
    assert abs(stats["hard_mode_pct"] - 33.333) < 1


def test_player_stats_win_rate(db_path):
    _seed_games(db_path)
    stats = player_stats(db_path, "alice")
    # 2 wins out of 3 games
    assert abs(stats["win_rate"] - 66.666) < 1


def test_player_stats_no_games(db_path):
    stats = player_stats(db_path, "nobody")
    assert stats["total_games"] == 0


def test_weekly_summary(db_path):
    _seed_games(db_path)
    data = weekly_summary(db_path)
    # Games were just inserted, so they should be in the last 7 days
    assert data["total_games"] == 4
    assert "alice" in data["players"]
    assert "bob" in data["players"]


def test_monthly_summary(db_path):
    _seed_games(db_path)
    data = monthly_summary(db_path)
    assert data["total_games"] == 4
