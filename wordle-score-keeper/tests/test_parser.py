from wordle.parser import parse_chat_log, GameResult


def test_parse_standard_format():
    chat = """slothbehaviour
12:05 AM
Wordle 1,700 4/6*

⬜⬜⬜⬜⬜
⬜⬜🟩⬜⬜
⬜⬜🟩🟨🟨
🟩🟩🟩🟩🟩
"""
    results = parse_chat_log(chat)
    assert len(results) == 1
    assert results[0].player == "slothbehaviour"
    assert results[0].wordle_number == "1700"
    assert results[0].score == 4
    assert results[0].hard_mode is True


def test_parse_without_comma():
    chat = """Quiet_Guava_3705
9:08 AM
Wordle 1700 4/6*

⬛🟩⬛⬛⬛
🟩🟩🟩🟩🟩
"""
    results = parse_chat_log(chat)
    assert len(results) == 1
    assert results[0].wordle_number == "1700"
    assert results[0].score == 4


def test_parse_no_format():
    chat = """player1
10:00 AM
Wordle No. 1557 3/6

⬛🟩⬛⬛⬛
⬛🟩🟩⬛⬛
🟩🟩🟩🟩🟩
"""
    results = parse_chat_log(chat)
    assert len(results) == 1
    assert results[0].wordle_number == "1557"
    assert results[0].score == 3
    assert results[0].hard_mode is False


def test_parse_failed_game():
    chat = """player1
10:00 AM
Wordle 1700 X/6

⬛⬛⬛⬛⬛
⬛⬛⬛⬛⬛
⬛⬛⬛⬛⬛
⬛⬛⬛⬛⬛
⬛⬛⬛⬛⬛
⬛⬛⬛⬛⬛
"""
    results = parse_chat_log(chat)
    assert len(results) == 1
    assert results[0].score == "X"
    assert results[0].points == 0


def test_parse_multi_player():
    chat = """slothbehaviour
12:05 AM
Wordle 1,700 4/6*

⬜⬜⬜⬜⬜
🟩🟩🟩🟩🟩
User Avatar
Kind_Bandicoot_6692
12:07 AM
Wordle 1,700 3/6

⬜⬜⬜⬜🟨
⬜⬜🟩⬜⬜
🟩🟩🟩🟩🟩
"""
    results = parse_chat_log(chat)
    assert len(results) == 2
    assert results[0].player == "slothbehaviour"
    assert results[1].player == "Kind_Bandicoot_6692"
    assert results[0].score == 4
    assert results[1].score == 3
