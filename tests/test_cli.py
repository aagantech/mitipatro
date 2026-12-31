from mitipatro import BSDate
from mitipatro.cli import calendar, main


def test_convert(capsys):
    assert main(["ad", "2026-12-31"]) == 0
    assert capsys.readouterr().out.startswith("16 Poush 2083, Thursday")
    assert main(["bs", "2072-06-03"]) == 0
    assert "Sun 20 Sep 2015" in capsys.readouterr().out


def test_errors(capsys):
    assert main(["ad", "1900-01-01"]) == 2
    assert "outside the supported range" in capsys.readouterr().err
    assert main(["bs", "2083-13-01"]) == 2


def test_calendar_grid():
    out = calendar(2083, 9, today=BSDate(2083, 9, 16))
    lines = out.splitlines()
    assert lines[0].strip() == "Poush 2083  (Dec 2026 - Jan 2027)"
    assert lines[2].endswith("1    2    3    4")  # 1 Poush is a Wednesday
    assert "[16]" in out
    assert "27*" in out
    assert "Prithvi Jayanti" in out
