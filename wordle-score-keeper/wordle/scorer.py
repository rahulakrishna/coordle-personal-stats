from collections import defaultdict

from wordle.parser import GameResult

SCORES = {1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1, "X": 0}


def calculate_points(score: int | str) -> int:
    """Convert a Wordle score (1-6 or 'X') to points."""
    return SCORES[score]


def score_games(game_results: list[GameResult], players: list[str]) -> dict:
    """Build leaderboard structure from game results.

    Returns a dict with keys:
        leaderboard: dict[player][wordle_number] -> points
        hard_mode_users: dict[wordle_number] -> set of players
        players_who_played: dict[wordle_number] -> set of players
    """
    leaderboard = defaultdict(lambda: defaultdict(int))
    hard_mode_users = defaultdict(set)
    players_who_played = defaultdict(set)

    for game in game_results:
        points = game.points

        if game.hard_mode:
            hard_user = f"{game.player} (Hard)"
            if hard_user in players:
                leaderboard[hard_user][game.wordle_number] += points
                hard_mode_users[game.wordle_number].add(hard_user)
                players_who_played[game.wordle_number].add(hard_user)
            else:
                leaderboard[game.player][game.wordle_number] += points
                hard_mode_users[game.wordle_number].add(game.player)
                players_who_played[game.wordle_number].add(game.player)
        else:
            leaderboard[game.player][game.wordle_number] += points
            players_who_played[game.wordle_number].add(game.player)

    return {
        "leaderboard": dict(leaderboard),
        "hard_mode_users": dict(hard_mode_users),
        "players_who_played": dict(players_who_played),
    }
