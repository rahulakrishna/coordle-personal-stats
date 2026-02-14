import os
import tempfile

import pytest

from wordle.parser import GameResult
from wordle.storage import init_db, save_games, load_all_games, load_games_by_date_range


@pytest.fixture
def db_path():
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    yield path
    os.unlink(path)


def test_init_db_creates_table(db_path):
    init_db(db_path)
    # Should not raise on second call
    init_db(db_path)


def test_save_and_load_roundtrip(db_path):
    init_db(db_path)
    games = [
        GameResult("alice", "100", 3, False),
        GameResult("bob", "100", 5, True),
    ]
    inserted = save_games(db_path, games)
    assert inserted == 2

    loaded = load_all_games(db_path)
    assert len(loaded) == 2
    assert loaded[0].player == "alice"
    assert loaded[0].score == 3
    assert loaded[1].player == "bob"
    assert loaded[1].hard_mode is True


def test_duplicate_prevention(db_path):
    init_db(db_path)
    games = [GameResult("alice", "100", 3, False)]

    assert save_games(db_path, games) == 1
    assert save_games(db_path, games) == 0  # duplicate skipped

    loaded = load_all_games(db_path)
    assert len(loaded) == 1


def test_date_range_filtering(db_path):
    init_db(db_path)
    games = [
        GameResult("alice", "100", 3, False),
        GameResult("bob", "101", 4, False),
    ]
    save_games(db_path, games)

    # Load with a range that includes now
    all_games = load_games_by_date_range(db_path, "2000-01-01", "2099-12-31")
    assert len(all_games) == 2

    # Load with a range in the past
    old_games = load_games_by_date_range(db_path, "2000-01-01", "2000-01-02")
    assert len(old_games) == 0
