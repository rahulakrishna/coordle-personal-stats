import argparse
import sys

import yaml

from wordle.parser import parse_chat_log
from wordle.scorer import score_games
from wordle.storage import init_db, save_games
from wordle.stats import player_stats, weekly_summary, monthly_summary
from wordle.display import (
    print_leaderboard,
    print_alerts,
    copy_to_clipboard,
    print_player_stats,
    print_summary,
)


def load_config(path="config.yaml"):
    with open(path) as f:
        return yaml.safe_load(f)


def cmd_score(args):
    config = load_config()
    players = config["players"]
    db_path = config["database_path"]

    if args.file:
        with open(args.file) as f:
            chat_text = f.read()
    else:
        chat_text = sys.stdin.read()

    game_results = parse_chat_log(chat_text)
    scored = score_games(game_results, players)

    # Persist to DB
    init_db(db_path)
    inserted = save_games(db_path, game_results)
    if inserted:
        print(f"Saved {inserted} new game(s) to database.")

    # Display
    wordle_groups = print_leaderboard(
        scored["leaderboard"], scored["hard_mode_users"], players
    )
    print_alerts(scored["leaderboard"], scored["hard_mode_users"], players)
    copy_to_clipboard(scored["leaderboard"], players, wordle_groups)


def cmd_stats(args):
    config = load_config()
    db_path = config["database_path"]
    stats = player_stats(db_path, args.player)
    print_player_stats(stats)


def cmd_summary(args):
    config = load_config()
    db_path = config["database_path"]

    if args.monthly:
        data = monthly_summary(db_path)
    else:
        data = weekly_summary(db_path)

    print_summary(data)


def main():
    parser = argparse.ArgumentParser(description="Wordle Score Keeper")
    subparsers = parser.add_subparsers(dest="command")

    # score subcommand
    score_parser = subparsers.add_parser("score", help="Parse chat log and score games")
    score_parser.add_argument("file", nargs="?", help="Chat log file (default: stdin)")
    score_parser.set_defaults(func=cmd_score)

    # stats subcommand
    stats_parser = subparsers.add_parser("stats", help="Show player stats")
    stats_parser.add_argument("player", help="Player name")
    stats_parser.set_defaults(func=cmd_stats)

    # summary subcommand
    summary_parser = subparsers.add_parser("summary", help="Show period summary")
    summary_parser.add_argument("--weekly", action="store_true", default=True, help="Last 7 days (default)")
    summary_parser.add_argument("--monthly", action="store_true", help="Last 30 days")
    summary_parser.set_defaults(func=cmd_summary)

    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        sys.exit(1)

    args.func(args)


if __name__ == "__main__":
    main()
