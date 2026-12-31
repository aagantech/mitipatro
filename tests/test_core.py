import datetime as dt
import json
from pathlib import Path

import pytest

from mitipatro import (
    FIRST_YEAR,
    LAST_YEAR,
    BSDate,
    OutOfRange,
    days_in_month,
    month_dates,
    national_days,
    nepali_digits,
    to_ad,
    to_bs,
)
from mitipatro.core import EPOCH_AD, LAST_AD, MONTH_DAYS

CASES = json.loads((Path(__file__).parents[1] / "testdata" / "cases.json").read_text("utf-8"))


@pytest.mark.parametrize("case", CASES["conversions"], ids=lambda c: c["note"])
def test_known_dates(case):
    assert str(to_bs(case["ad"])) == case["bs"]
    assert to_ad(case["bs"]).isoformat() == case["ad"]
    assert BSDate.parse(case["bs"]).weekday == case["weekday"]


def test_every_day_round_trips():
    d, n = EPOCH_AD, 0
    while d <= LAST_AD:
        assert BSDate.from_ad(d).to_ad() == d
        d += dt.timedelta(days=1)
        n += 1
    assert n == sum(sum(m) for m in MONTH_DAYS.values())


def test_days_follow_each_other():
    prev = BSDate(FIRST_YEAR, 1, 1)
    for _ in range(800):
        nxt = prev + 1
        assert nxt - prev == 1
        assert nxt > prev
        prev = nxt


def test_table_is_plausible():
    for year, months in MONTH_DAYS.items():
        assert 365 <= sum(months) <= 366, year
        assert all(29 <= m <= 32 for m in months), year


def test_range_is_enforced():
    assert (FIRST_YEAR, LAST_YEAR) == (2000, 2090)
    with pytest.raises(OutOfRange):
        to_bs("1943-04-13")
    with pytest.raises(OutOfRange):
        BSDate(2091, 1, 1)
    assert to_bs(LAST_AD) == BSDate(2090, 12, days_in_month(2090, 12))


@pytest.mark.parametrize(
    ("bad", "why"),
    [
        ("2083-13-01", "month must be 1-12"),
        ("2083-09-31", "Poush 2083 has 30 days"),
        ("2083-00-10", "month must be 1-12"),
        ("hello", "want a BS date"),
        ("2083/9", "want a BS date"),
    ],
)
def test_bad_dates(bad, why):
    with pytest.raises(ValueError, match=why):
        BSDate.parse(bad)


def test_parsing_and_display():
    d = BSDate.parse("२०८३/९/१६")
    assert d == BSDate(2083, 9, 16)
    assert d.format() == "16 Poush 2083, Thursday"
    assert d.format(nepali=True) == "१६ पुस २०८३, बिहीबार"
    assert nepali_digits("2083-09-16") == "२०८३-०९-१६"
    assert d - 16 == BSDate(2083, 8, 29)  # Mangsir 2083 has 29 days


def test_today_is_in_nepal_time():
    utc = dt.timezone.utc
    assert BSDate.today(utc) in (BSDate.today(), BSDate.today() - 1, BSDate.today() + 1)


def test_month_dates():
    days = month_dates(2083, 9)
    assert len(days) == 30
    assert days[0].to_ad() == dt.date(2026, 12, 16)


def test_national_days():
    assert [n.name for n in national_days(BSDate(2083, 6, 3))] == ["Constitution Day"]
    assert national_days(BSDate(2072, 6, 3)) == []  # promulgated that day, observed from 2073
    assert national_days(BSDate(2083, 9, 16)) == []
