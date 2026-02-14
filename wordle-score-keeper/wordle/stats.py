from datetime import datetime, timedelta

from wordle.storage import load_all_games, load_games_by_date_range


def player_stats(db_path: str, player: str) -> dict:
    """Get stats for a single player."""
    games = load_all_games(db_path)
    player_games = [g for g in games if g.player == player]

    if not player_games:
        return {"player": player, "total_games": 0}

    scores = [g.score for g in player_games]
    numeric_scores = [s for s in scores if isinstance(s, int)]
    points = [g.points for g in player_games]
    hard_mode_count = sum(1 for g in player_games if g.hard_mode)
    wins = sum(1 for s in scores if s != "X")

    best_game = None
    worst_game = None
    if numeric_scores:
        best_score = min(numeric_scores)
        worst_score = max(numeric_scores)
        best_game = next(g for g in player_games if g.score == best_score)
        worst_game = next(g for g in player_games if g.score == worst_score)

    return {
        "player": player,
        "total_games": len(player_games),
        "average_score": sum(numeric_scores) / len(numeric_scores) if numeric_scores else None,
        "average_points": sum(points) / len(points),
        "best_game": best_game,
        "worst_game": worst_game,
        "hard_mode_pct": (hard_mode_count / len(player_games)) * 100,
        "win_rate": (wins / len(player_games)) * 100,
    }


def summary(db_path: str, start_date: str, end_date: str) -> dict:
    """Aggregated stats for a date range."""
    games = load_games_by_date_range(db_path, start_date, end_date)

    if not games:
        return {"period": f"{start_date} to {end_date}", "players": {}, "total_games": 0}

    player_data = {}
    for game in games:
        if game.player not in player_data:
            player_data[game.player] = {"games": 0, "total_points": 0, "wins": 0}
        pd = player_data[game.player]
        pd["games"] += 1
        pd["total_points"] += game.points
        if game.score != "X":
            pd["wins"] += 1

    return {
        "period": f"{start_date} to {end_date}",
        "total_games": len(games),
        "players": player_data,
    }


def weekly_summary(db_path: str) -> dict:
    """Summary for the last 7 days."""
    end = datetime.now()
    start = end - timedelta(days=7)
    return summary(db_path, start.isoformat(), end.isoformat())


def monthly_summary(db_path: str) -> dict:
    """Summary for the last 30 days."""
    end = datetime.now()
    start = end - timedelta(days=30)
    return summary(db_path, start.isoformat(), end.isoformat())
