# mitipatro

**मिति पात्रो**: Nepali (Bikram Sambat) dates for people and for code.

- **Website:** [aagantech.github.io/mitipatro](https://aagantech.github.io/mitipatro/). Works on phones.
  - [Calendar](https://aagantech.github.io/mitipatro/): every BS month from 2000 to 2090, with public holidays in red and the tithi of each day.
  - [Converter](https://aagantech.github.io/mitipatro/converter/): edit either date, or drag a slide rule that lines up the two calendars day by day.
  - [Panchang](https://aagantech.github.io/mitipatro/panchang/): tithi, nakshatra, yoga and karana with end times, sunrise and sunset, Rahu Kaal and other muhurtas for Kathmandu.
- **Free API:** plain JSON with no key, no sign-up and no rate limit. CORS is open, so you can call it from any site or app.
- **Python library and CLI:** `to_bs("2026-12-31")`, `mitipatro cal`.

![mitipatro: the Poush 2083 calendar with holidays and tithis on desktop, and the panchang on a phone](docs/mitipatro.jpg)

## Free API

Base URL: `https://aagantech.github.io/mitipatro/api/v1`

| Request | Gives you |
|---|---|
| [`/today.json`](https://aagantech.github.io/mitipatro/api/v1/today.json) | Today's date in Nepal, refreshed daily just after midnight NPT |
| [`/ad/2026-12-31.json`](https://aagantech.github.io/mitipatro/api/v1/ad/2026-12-31.json) | An English date converted to Nepali |
| [`/bs/2083-09-16.json`](https://aagantech.github.io/mitipatro/api/v1/bs/2083-09-16.json) | A Nepali date converted to English |
| [`/bs/2083/09.json`](https://aagantech.github.io/mitipatro/api/v1/bs/2083/09.json) | A Nepali month, day by day, to draw a calendar |
| [`/ad/2026/12.json`](https://aagantech.github.io/mitipatro/api/v1/ad/2026/12.json) | An English month with the Nepali date of each day |
| [`/bs/2083.json`](https://aagantech.github.io/mitipatro/api/v1/bs/2083.json) | Month lengths, start dates and national days of a year |
| [`/calendar.json`](https://aagantech.github.io/mitipatro/api/v1/calendar.json) | The whole month-length table, to convert offline |

```js
const res = await fetch("https://aagantech.github.io/mitipatro/api/v1/ad/2026-12-31.json");
const { bs, weekday } = await res.json();
bs.text_ne;   // "१६ पुस २०८३, बिहीबार"
bs.date;      // "2083-09-16"
weekday.name; // "Thursday"
```

A date that doesn't exist (`/bs/2083-08-30.json`, since Mangsir 2083 has 29 days) or falls outside the range returns 404.

The API is static files on GitHub Pages, so it stays up as long as GitHub Pages does, and it costs nothing to run.

## Python

```sh
pip install git+https://github.com/aagantech/mitipatro
```

```python
from mitipatro import BSDate, to_ad, to_bs

to_bs("2026-12-31")               # BSDate(year=2083, month=9, day=16)
to_ad("2083-01-01")               # datetime.date(2026, 4, 14)
BSDate.parse("२०८३/९/१६")          # Nepali digits are fine
d = BSDate.today()                # today in Nepal, whatever the server's time zone
d.format(nepali=True)             # "१६ पुस २०८३, बिहीबार"
d + 30, d - BSDate(2083, 1, 1)    # dates and day counts
```

It has no dependencies and runs on Python 3.10 and later.

## Command line

```console
$ mitipatro
16 Poush 2083, Thursday   (Thu 31 Dec 2026)

$ mitipatro bs 2072-06-03
3 Asoj 2072, Sunday   (Sun 20 Sep 2015)

$ mitipatro cal
Poush 2083  (Dec 2026 - Jan 2027)
  Sun  Mon  Tue  Wed  Thu  Fri  Sat
                  1    2    3    4
   5    6    7    8    9   10   11
  12   13   14   15  [16]  17   18
  19   20   21   22   23   24   25
  26   27*  28   29   30

  *27  Prithvi Jayanti
```

Add `--ne` to any command for Nepali output.

## How accurate is it?

The BS calendar has no formula. How many days each month has is set by calendar committees and published ahead of time. mitipatro covers **BS 2000–2090 (AD 1943–2034)**.

- **Two-source rule:** the month lengths were checked against three independent published tables. A year is included only where at least two of them agree. Before 2000 the sources disagree, and after 2090 only one has data, so those years are left out rather than guessed.
- **Known dates:** the tests check known anchor dates such as New Year 2080–2082, Republic Day (28 May 2008) and Constitution Day (20 Sep 2015).
- **Every day round-trips:** all 33,238 days convert to AD and back, in both Python and TypeScript.

National days that fall on a fixed BS date are marked, from the year each was first observed:
- Nepali New Year
- Loktantra Diwas
- Republic Day
- Constitution Day
- Prithvi Jayanti
- Maghe Sankranti
- Martyrs' Day
- Prajatantra Diwas

Festivals that follow the moon (Dashain, Tihar, Holi…) aren't marked yet: their dates depend on leap-month rules set each year, and a wrong holiday is worse than a missing one. The calendar shows each day's tithi instead.

### The panchang

The website calculates the panchang in the browser with [Astronomy Engine](https://github.com/cosinekitty/astronomy), using the Lahiri ayanamsa and sunrise in Kathmandu. Tests check the tithi on the days Nepal observed Ghatasthapana, Vijaya Dashami, Laxmi Puja and Buddha Jayanti, and that Purnima ends within three minutes of the astronomical full moon. Saait for weddings and other ceremonies are chosen by astrologers, so they aren't listed.

If you find a wrong date, please [open an issue](https://github.com/aagantech/mitipatro/issues) with a source.

## Development

```sh
pip install -e ".[dev]" && pytest          # library, CLI and API generator
python -m mitipatro.api site/api/v1        # write the whole API (about 69,000 small files)

cd web && npm install && npm run dev       # the website, http://localhost:3000
npm test
```

One table, `src/mitipatro/calendar.json`, feeds the Python package, the API and the website. `testdata/cases.json` holds the known dates that both test suites check.

## License

MIT
