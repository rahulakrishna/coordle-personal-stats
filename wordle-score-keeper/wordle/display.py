import subprocess
from collections import defaultdict


def print_leaderboard(results: dict, hard_mode_users: dict, players: list[str]):
    """Print the leaderboard grouped by Wordle number."""
    wordle_groups = defaultdict(list)

    for player in players:
        player_scores = results.get(player, {})
        for wordle_num, points in player_scores.items():
            if points > 0:
                wordle_groups[wordle_num].append((player, points))

    print("Leaderboard:")
    for wordle_num in sorted(wordle_groups.keys()):
        print(f"\nWordle {wordle_num}:")
        sorted_players = sorted(
            wordle_groups[wordle_num], key=lambda x: x[1], reverse=True
        )
        for player, points in sorted_players:
            hard_indicator = (
                " (Hard Mode)"
                if player in hard_mode_users.get(wordle_num, set())
                else ""
            )
            print(f"  {player}: {points} pts{hard_indicator}")

    return wordle_groups


def print_alerts(results: dict, hard_mode_users: dict, players: list[str]):
    """Print alerts for unlisted and missing players."""
    # Unlisted players
    unlisted_players = {p: s for p, s in results.items() if p not in players}
    if unlisted_players:
        print(
            "\n⚠️  ALERT: The following players are not in the PLAYERS list but have played:"
        )
        for player, player_scores in unlisted_players.items():
            for wordle_num, points in player_scores.items():
                hard_indicator = (
                    " (Hard Mode)"
                    if player in hard_mode_users.get(wordle_num, set())
                    else ""
                )
                print(f"  Wordle {wordle_num} - {player}: {points} pts{hard_indicator}")

    # Missing players
    missing = [p for p in players if not results.get(p)]
    if missing:
        print(f"\n📝 Players on the leaderboard who haven't played ({len(missing)}):")
        for player in missing:
            print(f"  {player}")


def copy_to_clipboard(results: dict, players: list[str], wordle_groups: dict):
    """Copy scores to clipboard for spreadsheet pasting."""
    if not wordle_groups:
        return

    most_common_wordle = max(wordle_groups.keys(), key=lambda w: len(wordle_groups[w]))

    clipboard_data = []
    for player in players:
        player_scores = results.get(player, {})
        if most_common_wordle in player_scores:
            clipboard_data.append(str(player_scores[most_common_wordle]))
        else:
            clipboard_data.append("X")

    clipboard_text = "\n".join(clipboard_data)
    try:
        subprocess.run(["pbcopy"], input=clipboard_text, text=True, check=True)
        print(
            f"\nScores for Wordle {most_common_wordle} copied to clipboard for spreadsheet!"
        )
    except (subprocess.CalledProcessError, FileNotFoundError):
        print(f"\nScores for Wordle {most_common_wordle} for spreadsheet:")
        print(clipboard_text)


def print_player_stats(stats: dict):
    """Format and print player stats."""
    if stats["total_games"] == 0:
        print(f"No games found for {stats['player']}")
        return

    print(f"\nStats for {stats['player']}:")
    print(f"  Total games: {stats['total_games']}")
    if stats.get("average_score") is not None:
        print(f"  Average score: {stats['average_score']:.1f}/6")
    print(f"  Average points: {stats['average_points']:.1f}")
    if stats.get("best_game"):
        print(f"  Best game: Wordle {stats['best_game'].wordle_number} ({stats['best_game'].score}/6)")
    if stats.get("worst_game"):
        print(f"  Worst game: Wordle {stats['worst_game'].wordle_number} ({stats['worst_game'].score}/6)")
    print(f"  Hard mode: {stats['hard_mode_pct']:.0f}%")
    print(f"  Win rate: {stats['win_rate']:.0f}%")


def print_summary(summary_data: dict):
    """Format and print a period summary."""
    if summary_data["total_games"] == 0:
        print(f"No games found for period: {summary_data['period']}")
        return

    print(f"\nSummary for {summary_data['period']}:")
    print(f"  Total games: {summary_data['total_games']}")

    # Sort players by total points
    sorted_players = sorted(
        summary_data["players"].items(),
        key=lambda x: x[1]["total_points"],
        reverse=True,
    )
    print("\n  Rankings:")
    for i, (player, data) in enumerate(sorted_players, 1):
        avg = data["total_points"] / data["games"] if data["games"] else 0
        print(f"    {i}. {player}: {data['total_points']} pts ({data['games']} games, avg {avg:.1f})")
