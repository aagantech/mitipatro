import datetime as dt
import json

from mitipatro import BSDate
from mitipatro.api import ad_month, bs_month, bs_year, day, index


def test_day_has_both_calendars():
    d = day(BSDate(2083, 6, 3))
    assert d["bs"]["text"] == "3 Asoj 2083, Saturday"
    assert d["bs"]["date_ne"] == "२०८३-०६-०३"
    assert d["ad"]["date"] == "2026-09-19"
    assert d["weekday"] == {"index": 6, "name": "Saturday", "name_ne": "शनिबार"}
    assert d["national_days"] == [{"name": "Constitution Day", "name_ne": "संविधान दिवस"}]
    json.dumps(d)  # plain JSON all the way down


def test_months_line_up():
    m = bs_month(2083, 9)
    assert (m["days_in_month"], m["first_weekday"], m["starts_ad"], m["ends_ad"]) == (30, 3, "2026-12-16", "2027-01-14")
    assert m["days"][15] == {
        "bs": "2083-09-16",
        "ad": "2026-12-31",
        "day": 16,
        "day_ne": "१६",
        "ad_day": 31,
        "weekday": 4,
    }
    assert m["days"][26]["national_days"] == ["Prithvi Jayanti"]
    a = ad_month(2026, 12)
    assert len(a["days"]) == 31
    assert a["days"][-1]["bs"] == "2083-09-16"


def test_edges_of_the_range():
    assert ad_month(1943, 4)["days"][0]["bs"] == "2000-01-01"  # April 1943 starts on the 14th
    assert len(ad_month(1943, 4)["days"]) == 17
    assert ad_month(2034, 4)["days"][-1]["ad"] == "2034-04-13"


def test_year_and_index():
    y = bs_year(2083)
    assert y["starts_ad"] == "2026-04-14"
    assert y["days_in_year"] == sum(m["days_in_month"] for m in y["months"])
    assert {n["name"] for n in y["national_days"]} >= {"Nepali New Year", "Constitution Day"}
    assert index()["range"]["ad"] == ["1943-04-14", "2034-04-13"]


def test_build_writes_the_documented_files(tmp_path, monkeypatch):
    from mitipatro import api

    # Two years are enough to check the layout quickly.
    monkeypatch.setattr(api, "LAST_YEAR", 2001)
    monkeypatch.setattr(api, "LAST_AD", BSDate(2001, 12, 30).to_ad())
    n = api.build(tmp_path, today=dt.date(1944, 1, 1))
    for rel in [
        "index.json",
        "calendar.json",
        "today.json",
        "bs/2001.json",
        "bs/2001/12.json",
        "ad/1943/04.json",
        "bs/2000-01-01.json",
        "ad/1943-04-14.json",
    ]:
        assert (tmp_path / rel).is_file(), rel
    assert json.loads((tmp_path / "today.json").read_text("utf-8"))["bs"]["date"] == "2000-09-17"
    assert n == len(list(tmp_path.rglob("*.json")))
