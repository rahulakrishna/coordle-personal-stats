from wordle.scorer import calculate_points, score_games, SCORES
from wordle.parser import GameResult


def test_score_mappings():
    assert calculate_points(1) == 6
    assert calculate_points(2) == 5
    assert calculate_points(3) == 4
    assert calculate_points(4) == 3
    assert calculate_points(5) == 2
    assert calculate_points(6) == 1
    assert calculate_points("X") == 0


def test_scores_dict():
    assert SCORES == {1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1, "X": 0}


def test_score_games_basic():
    games = [
        GameResult("alice", "100", 3, False),
        GameResult("bob", "100", 5, False),
    ]
    result = score_games(games, ["alice", "bob"])
    assert result["leaderboard"]["alice"]["100"] == 4
    assert result["leaderboard"]["bob"]["100"] == 2


def test_score_games_hard_mode():
    games = [
        GameResult("alice", "100", 3, True),
    ]
    result = score_games(games, ["alice"])
    assert "alice" in result["leaderboard"]
    assert "alice" in result["hard_mode_users"]["100"]


def test_score_games_hard_mode_separate_player():
    games = [
        GameResult("alice", "100", 3, True),
    ]
    result = score_games(games, ["alice", "alice (Hard)"])
    assert "alice (Hard)" in result["leaderboard"]
    assert result["leaderboard"]["alice (Hard)"]["100"] == 4
