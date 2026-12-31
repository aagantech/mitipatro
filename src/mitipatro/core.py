"""Bikram Sambat (BS) dates and conversion to and from the Gregorian calendar (AD).

The BS calendar has no formula: how many days each month has is decided
ahead of time and published. ``calendar.json`` holds those month lengths for
BS 2000-2090 (AD 1943-2034); dates outside that range raise ``OutOfRange``.
"""

from __future__ import annotations

import datetime as _dt
import json
import re
from dataclasses import dataclass
from functools import total_ordering
from importlib import resources
from itertools import accumulate

_data = json.loads(resources.files(__package__).joinpath("calendar.json").read_text("utf-8"))

MONTH_DAYS: dict[int, tuple[int, ...]] = {int(y): tuple(m) for y, m in _data["years"].items()}
FIRST_YEAR = min(MONTH_DAYS)
LAST_YEAR = max(MONTH_DAYS)
EPOCH_AD = _dt.date.fromisoformat(_data["epoch"]["ad"])  # BS FIRST_YEAR-01-01

MONTHS = ("Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Asoj", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra")
MONTHS_NE = ("बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत")
WEEKDAYS = ("Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")
WEEKDAYS_NE = ("आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार")

_DIGITS_NE = str.maketrans("0123456789", "०१२३४५६७८९")
_DIGITS_EN = str.maketrans("०१२३४५६७८९", "0123456789")

# Days from the epoch to the first day of each year, and of each month in it.
_year_start = dict(zip(sorted(MONTH_DAYS), accumulate((sum(MONTH_DAYS[y]) for y in sorted(MONTH_DAYS)), initial=0)))
LAST_AD = EPOCH_AD + _dt.timedelta(days=_year_start[LAST_YEAR] + sum(MONTH_DAYS[LAST_YEAR]) - 1)


class OutOfRange(ValueError):
    """The date is outside the years the calendar table covers."""


def nepali_digits(text: object) -> str:
    """'2083-09-16' -> '२०८३-०९-१६'."""
    return str(text).translate(_DIGITS_NE)


def days_in_month(year: int, month: int) -> int:
    _check_year(year)
    if not 1 <= month <= 12:
        raise ValueError(f"month must be 1-12, got {month}")
    return MONTH_DAYS[year][month - 1]


def _check_year(year: int) -> None:
    if year not in MONTH_DAYS:
        raise OutOfRange(f"BS {year} is outside the supported years {FIRST_YEAR}-{LAST_YEAR}")


@total_ordering
@dataclass(frozen=True)
class BSDate:
    """A date in Bikram Sambat. Months run 1 (Baisakh) to 12 (Chaitra)."""

    year: int
    month: int
    day: int

    def __post_init__(self) -> None:
        n = days_in_month(self.year, self.month)
        if not 1 <= self.day <= n:
            raise ValueError(f"{MONTHS[self.month - 1]} {self.year} has {n} days, got day {self.day}")

    # -- conversion -------------------------------------------------------

    @classmethod
    def from_ad(cls, d: _dt.date) -> BSDate:
        """The BS date for a Gregorian date (or datetime)."""
        if isinstance(d, _dt.datetime):
            d = d.date()
        if not EPOCH_AD <= d <= LAST_AD:
            raise OutOfRange(f"{d} is outside the supported range {EPOCH_AD} to {LAST_AD}")
        n = (d - EPOCH_AD).days
        year = FIRST_YEAR
        while n >= sum(MONTH_DAYS[year]):
            n -= sum(MONTH_DAYS[year])
            year += 1
        month = 1
        for length in MONTH_DAYS[year]:
            if n < length:
                break
            n -= length
            month += 1
        return cls(year, month, n + 1)

    def to_ad(self) -> _dt.date:
        n = _year_start[self.year] + sum(MONTH_DAYS[self.year][: self.month - 1]) + self.day - 1
        return EPOCH_AD + _dt.timedelta(days=n)

    @classmethod
    def today(cls, tz: _dt.tzinfo | None = None) -> BSDate:
        """Today in Nepal (UTC+5:45), unless another time zone is given."""
        tz = tz or _dt.timezone(_dt.timedelta(hours=5, minutes=45))
        return cls.from_ad(_dt.datetime.now(tz).date())

    @classmethod
    def parse(cls, text: str) -> BSDate:
        """Read '2083-09-16', '2083/9/16' or '२०८३-०९-१६'."""
        m = re.fullmatch(r"\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\s*", text.translate(_DIGITS_EN))
        if not m:
            raise ValueError(f"want a BS date like 2083-09-16, got {text!r}")
        return cls(*map(int, m.groups()))

    # -- arithmetic and comparison ----------------------------------------

    def __add__(self, days: int | _dt.timedelta) -> BSDate:
        if isinstance(days, _dt.timedelta):
            days = days.days
        if not isinstance(days, int):
            return NotImplemented
        return BSDate.from_ad(self.to_ad() + _dt.timedelta(days=days))

    def __sub__(self, other):
        if isinstance(other, BSDate):
            return (self.to_ad() - other.to_ad()).days
        if isinstance(other, (int, _dt.timedelta)):
            return self + (-other)
        return NotImplemented

    def __lt__(self, other: BSDate) -> bool:
        if not isinstance(other, BSDate):
            return NotImplemented
        return (self.year, self.month, self.day) < (other.year, other.month, other.day)

    # -- display ----------------------------------------------------------

    @property
    def weekday(self) -> int:
        """0 = Sunday ... 6 = Saturday, as on Nepali calendars."""
        return (self.to_ad().weekday() + 1) % 7

    @property
    def month_name(self) -> str:
        return MONTHS[self.month - 1]

    @property
    def month_name_ne(self) -> str:
        return MONTHS_NE[self.month - 1]

    def isoformat(self) -> str:
        return f"{self.year:04d}-{self.month:02d}-{self.day:02d}"

    __str__ = isoformat

    def format(self, nepali: bool = False) -> str:
        """'16 Poush 2083, Thursday' or '१६ पुस २०८३, बिहीबार'."""
        if nepali:
            return f"{nepali_digits(self.day)} {self.month_name_ne} {nepali_digits(self.year)}, {WEEKDAYS_NE[self.weekday]}"
        return f"{self.day} {self.month_name} {self.year}, {WEEKDAYS[self.weekday]}"


def to_bs(d: _dt.date | str) -> BSDate:
    """Gregorian -> BS. Accepts a date or an ISO string like '2026-12-31'."""
    if isinstance(d, str):
        d = _dt.date.fromisoformat(d.strip())
    return BSDate.from_ad(d)


def to_ad(d: BSDate | str) -> _dt.date:
    """BS -> Gregorian. Accepts a BSDate or a string like '2083-09-16'."""
    if isinstance(d, str):
        d = BSDate.parse(d)
    return d.to_ad()


def month_dates(year: int, month: int) -> list[BSDate]:
    """Every day of a BS month."""
    return [BSDate(year, month, d) for d in range(1, days_in_month(year, month) + 1)]
