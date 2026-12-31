"""mitipatro command line: today's date, conversions and month calendars."""

from __future__ import annotations

import argparse
import sys

from . import MONTHS, MONTHS_NE, BSDate, days_in_month, national_days, nepali_digits, to_bs
from .core import OutOfRange
from .days import NationalDay


def _show(d: BSDate, nepali: bool) -> str:
    extra = ", ".join(n.name_ne if nepali else n.name for n in national_days(d))
    line = f"{d.format(nepali)}   ({d.to_ad().strftime('%a %d %b %Y')})"
    return f"{line}   {extra}" if extra else line


def calendar(year: int, month: int, nepali: bool = False, today: BSDate | None = None) -> str:
    """A month grid, Sunday first, with today in brackets."""
    title = f"{MONTHS_NE[month - 1]} {nepali_digits(year)}" if nepali else f"{MONTHS[month - 1]} {year}"
    first = BSDate(year, month, 1)
    end = BSDate(year, month, days_in_month(year, month))
    a, z = first.to_ad(), end.to_ad()
    ad = f"{a:%b} - {z:%b %Y}" if a.year == z.year else f"{a:%b %Y} - {z:%b %Y}"
    names = (
        ("आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि")
        if nepali
        else ("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")
    )
    head = "".join(n.rjust(5) for n in names)
    rows, cells = [f"{title}  ({ad})".center(34).rstrip(), head], ["     "] * first.weekday
    for day in range(1, days_in_month(year, month) + 1):
        d = BSDate(year, month, day)
        num = nepali_digits(day) if nepali else str(day)
        mark = f"[{num}]" if d == today else f" {num} " if not national_days(d) else f" {num}*"
        cells.append(mark.rjust(5))
        if len(cells) == 7:
            rows.append("".join(cells).rstrip())
            cells = []
    if cells:
        rows.append("".join(cells).rstrip())
    days = [
        f"  *{nepali_digits(n.day) if nepali else n.day}  {n.name_ne if nepali else n.name}"
        for n in _month_days(year, month)
    ]
    return "\n".join(rows + (["", *days] if days else []))


def _month_days(year: int, month: int) -> list[NationalDay]:
    seen: list[NationalDay] = []
    for day in range(1, days_in_month(year, month) + 1):
        seen += national_days(BSDate(year, month, day))
    return seen


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        prog="mitipatro",
        description="Nepali (Bikram Sambat) dates. With no arguments, shows today in Nepal.",
        epilog="examples:\n  mitipatro\n  mitipatro ad 2026-12-31\n  mitipatro bs 2083-09-16\n  mitipatro cal\n  mitipatro cal 2083 1 --ne",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    p.add_argument("--ne", action="store_true", help="write in Nepali")
    sub = p.add_subparsers(dest="cmd")
    a = sub.add_parser("ad", help="convert a Gregorian date to BS")
    a.add_argument("date", help="e.g. 2026-12-31")
    b = sub.add_parser("bs", help="convert a BS date to Gregorian")
    b.add_argument("date", help="e.g. 2083-09-16")
    c = sub.add_parser("cal", help="print a BS month calendar")
    c.add_argument("year", type=int, nargs="?")
    c.add_argument("month", type=int, nargs="?")
    for s in (a, b, c):
        s.add_argument("--ne", action="store_true", help="write in Nepali")
    args = p.parse_args(argv)

    try:
        today = BSDate.today()
        if args.cmd == "ad":
            print(_show(to_bs(args.date), args.ne))
        elif args.cmd == "bs":
            print(_show(BSDate.parse(args.date), args.ne))
        elif args.cmd == "cal":
            year = args.year or today.year
            month = args.month or (today.month if args.year is None else 1)
            print(calendar(year, month, args.ne, today))
        else:
            print(_show(today, args.ne))
    except (ValueError, OutOfRange) as e:
        print(f"mitipatro: {e}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
