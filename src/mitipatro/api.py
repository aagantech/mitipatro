"""Write the static JSON API: one small file per date, month and year.

    python -m mitipatro.api site/api/v1

Static files need no server, no key and no rate limit; GitHub Pages serves
them from a CDN with CORS open to any site. ``today.json`` is the only file
that changes, so a daily scheduled build keeps it current.
"""

from __future__ import annotations

import datetime as dt
import json
import sys
from pathlib import Path
from typing import Any

from . import __version__
from .core import (
    EPOCH_AD,
    FIRST_YEAR,
    LAST_AD,
    LAST_YEAR,
    MONTH_DAYS,
    MONTHS,
    MONTHS_NE,
    WEEKDAYS,
    WEEKDAYS_NE,
    BSDate,
    days_in_month,
    nepali_digits,
)
from .days import NATIONAL_DAYS, national_days

# A JSON object as written to the API files.
JSON = dict[str, Any]

BASE = "https://aagantech.github.io/mitipatro/api/v1"


def day(d: BSDate) -> JSON:
    """Everything about one date, the same whichever calendar you asked in."""
    ad = d.to_ad()
    return {
        "bs": {
            "date": d.isoformat(),
            "year": d.year,
            "month": d.month,
            "day": d.day,
            "month_name": d.month_name,
            "month_name_ne": d.month_name_ne,
            "text": d.format(),
            "text_ne": d.format(nepali=True),
            "date_ne": nepali_digits(d.isoformat()),
        },
        "ad": {"date": ad.isoformat(), "year": ad.year, "month": ad.month, "day": ad.day, "text": f"{ad:%A, %d %B %Y}"},
        "weekday": {"index": d.weekday, "name": WEEKDAYS[d.weekday], "name_ne": WEEKDAYS_NE[d.weekday]},
        "national_days": [{"name": n.name, "name_ne": n.name_ne} for n in national_days(d)],
    }


def _short(d: BSDate) -> JSON:
    """A date inside a month listing: enough to draw a calendar cell."""
    ad = d.to_ad()
    out = {
        "bs": d.isoformat(),
        "ad": ad.isoformat(),
        "day": d.day,
        "day_ne": nepali_digits(d.day),
        "ad_day": ad.day,
        "weekday": d.weekday,
    }
    names = [n.name for n in national_days(d)]
    if names:
        out["national_days"] = names
    return out


def bs_month(year: int, month: int) -> JSON:
    days = [BSDate(year, month, n) for n in range(1, days_in_month(year, month) + 1)]
    return {
        "year": year,
        "month": month,
        "month_name": MONTHS[month - 1],
        "month_name_ne": MONTHS_NE[month - 1],
        "days_in_month": len(days),
        "first_weekday": days[0].weekday,
        "starts_ad": days[0].to_ad().isoformat(),
        "ends_ad": days[-1].to_ad().isoformat(),
        "days": [_short(d) for d in days],
    }


def ad_month(year: int, month: int) -> JSON:
    first = dt.date(year, month, 1)
    nxt = dt.date(year + month // 12, month % 12 + 1, 1)
    days = []
    d = max(first, EPOCH_AD)
    while d < nxt and d <= LAST_AD:
        days.append(_short(BSDate.from_ad(d)))
        d += dt.timedelta(days=1)
    return {"year": year, "month": month, "month_name": f"{first:%B}", "days": days}


def bs_year(year: int) -> JSON:
    return {
        "year": year,
        "year_ne": nepali_digits(year),
        "days_in_year": sum(MONTH_DAYS[year]),
        "starts_ad": BSDate(year, 1, 1).to_ad().isoformat(),
        "months": [
            {
                "month": m,
                "month_name": MONTHS[m - 1],
                "month_name_ne": MONTHS_NE[m - 1],
                "days_in_month": days_in_month(year, m),
                "starts_ad": BSDate(year, m, 1).to_ad().isoformat(),
            }
            for m in range(1, 13)
        ],
        "national_days": [
            {"date": BSDate(year, n.month, n.day).isoformat(), "name": n.name, "name_ne": n.name_ne}
            for n in NATIONAL_DAYS
            if year >= n.since
        ],
    }


def index() -> JSON:
    return {
        "name": "mitipatro",
        "about": "Free Nepali (Bikram Sambat) calendar API. Static JSON: no key, no limits, CORS open.",
        "version": __version__,
        "range": {
            "bs": [f"{FIRST_YEAR}-01-01", BSDate(LAST_YEAR, 12, days_in_month(LAST_YEAR, 12)).isoformat()],
            "ad": [EPOCH_AD.isoformat(), LAST_AD.isoformat()],
        },
        "endpoints": {
            "today": f"{BASE}/today.json",
            "convert_ad_to_bs": f"{BASE}/ad/2026-12-31.json",
            "convert_bs_to_ad": f"{BASE}/bs/2083-09-16.json",
            "bs_month": f"{BASE}/bs/2083/09.json",
            "ad_month": f"{BASE}/ad/2026/12.json",
            "bs_year": f"{BASE}/bs/2083.json",
            "month_lengths": f"{BASE}/calendar.json",
        },
        "source": "https://github.com/aagantech/mitipatro",
    }


def build(out: Path, today: dt.date | None = None) -> int:
    """Write every file under out; returns how many."""
    files = 0

    def write(rel: str, data: JSON) -> None:
        nonlocal files
        p = out / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), "utf-8")
        files += 1

    write("index.json", index())
    write(
        "calendar.json",
        {
            "epoch": {"bs": f"{FIRST_YEAR}-01-01", "ad": EPOCH_AD.isoformat()},
            "months": {"names": MONTHS, "names_ne": MONTHS_NE},
            "years": {str(y): MONTH_DAYS[y] for y in sorted(MONTH_DAYS)},
        },
    )
    nepal = dt.timezone(dt.timedelta(hours=5, minutes=45))
    t = BSDate.from_ad(today or dt.datetime.now(nepal).date())
    write("today.json", {**day(t), "updated": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")})

    for year in range(FIRST_YEAR, LAST_YEAR + 1):
        write(f"bs/{year}.json", bs_year(year))
        for month in range(1, 13):
            write(f"bs/{year}/{month:02d}.json", bs_month(year, month))
    for year in range(EPOCH_AD.year, LAST_AD.year + 1):
        for month in range(1, 13):
            m = ad_month(year, month)
            if m["days"]:
                write(f"ad/{year}/{month:02d}.json", m)

    d = BSDate(FIRST_YEAR, 1, 1)
    end = BSDate(LAST_YEAR, 12, days_in_month(LAST_YEAR, 12))
    while True:
        info = day(d)
        write(f"bs/{d.isoformat()}.json", info)
        write(f"ad/{info['ad']['date']}.json", info)
        if d == end:
            break
        d = d + 1
    return files


if __name__ == "__main__":
    target = Path(sys.argv[1] if len(sys.argv) > 1 else "site/api/v1")
    n = build(target)
    print(f"wrote {n} files to {target}")
