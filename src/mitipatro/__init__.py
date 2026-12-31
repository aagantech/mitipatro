"""mitipatro: Nepali (Bikram Sambat) dates, conversion and calendars.

>>> from mitipatro import BSDate, to_bs, to_ad
>>> to_bs("2026-12-31")
BSDate(year=2083, month=9, day=16)
>>> to_ad("2083-01-01")
datetime.date(2026, 4, 14)
"""

from .core import (
    FIRST_YEAR,
    LAST_YEAR,
    MONTHS,
    MONTHS_NE,
    WEEKDAYS,
    WEEKDAYS_NE,
    BSDate,
    OutOfRange,
    days_in_month,
    month_dates,
    nepali_digits,
    to_ad,
    to_bs,
)
from .days import NATIONAL_DAYS, NationalDay, national_days

__version__ = "0.1.0"
__all__ = [
    "FIRST_YEAR",
    "LAST_YEAR",
    "MONTHS",
    "MONTHS_NE",
    "NATIONAL_DAYS",
    "WEEKDAYS",
    "WEEKDAYS_NE",
    "BSDate",
    "NationalDay",
    "OutOfRange",
    "days_in_month",
    "month_dates",
    "national_days",
    "nepali_digits",
    "to_ad",
    "to_bs",
]
