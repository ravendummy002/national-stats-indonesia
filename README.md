[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=r16q3s2q)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/ravendummy002/national-stats-indonesia/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=r16q3s2q)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/ravendummy002/national-stats-indonesia/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=r16q3s2q)

# Indonesia in Numbers

A five-page statistics site on Indonesia in 2024: population 281.6 million (BPS), GDP $1.40 trillion growing 5.03% (World Bank), inflation 1.57% — the lowest in over sixty years — unemployment 4.9%, poverty 8.57%, life expectancy 74.2 years.

## Pages

- **Overview** (`app/index.html`) — headline 2024 KPIs, population and GDP-growth charts, at-a-glance table.
- **Economy** (`app/economy.html`) — GDP, the inflation collapse, jobs and what drives the economy.
- **People** (`app/people.html`) — age structure, poverty trend, urban–rural divide, health and education.
- **Provinces** (`app/provinces.html`) — the six biggest provinces, ranked bars and full table; Java holds 156.9M, ~56% of the country.
- **Sources** (`app/sources.html`) — every figure traced to its publisher and year, with methods notes.

## How it works

Static files only — no build step, no network requests, no external libraries. Charts are hand-drawn inline SVG. Open `app/index.html` in any browser, desktop or phone.

`main.ts` copies `app/` and `screenshots/` to `/output` and writes `dossier.json` describing the site for the judge.

## Figures

All figures are real and verified against BPS (Statistics Indonesia), World Bank World Development Indicators and UN World Population Prospects 2024. Reference year 2024 unless stated. See `app/sources.html` for full citations.

Built for the [make.fun bounty](https://make.fun/bounty/best-national-statistics-site-20261126-0539?ref=r16q3s2q) — "Make the best national statistics site".
