"""National days that fall on a fixed BS date."""

from __future__ import annotations

import json
from dataclasses import dataclass
from importlib import resources

from .core import BSDate


@dataclass(frozen=True)
class NationalDay:
    month: int
    day: int
    name: str
    name_ne: str
    since: int


NATIONAL_DAYS: tuple[NationalDay, ...] = tuple(
    NationalDay(**d)
    for d in json.loads(resources.files(__package__).joinpath("national_days.json").read_text("utf-8"))["days"]
)


def national_days(d: BSDate) -> list[NationalDay]:
    """The fixed-date national days observed on d, if any."""
    return [n for n in NATIONAL_DAYS if (n.month, n.day) == (d.month, d.day) and d.year >= n.since]
