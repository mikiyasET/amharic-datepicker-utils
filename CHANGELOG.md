# Changelog

All notable changes to `amharic-datepicker-utils` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

Add new entries under **[Unreleased]** as you make changes. `npm version <patch|minor|major>` moves them
into a dated release section automatically (see `scripts/release-changelog.mjs`).

## [Unreleased]

## [1.2.0] - 2026-12-22

### Added
- `formatTimeOfDay`: writes a time without a date on either clock, for example `ምሽት 2:00`, `Evening 2:00`, `8:00 PM` or `20:00`.
- `parseTimeOfDay`: reads `20:00`, `8:00 PM`, `2:00 ማታ`, `ምሽት 2:00` or `Evening 2:00` back to a 24-hour time, or `null` when the text is not a time.
- `ethTimePeriodsEn`: English names of the eight periods, in the order of `ethTimePeriods`.

## [1.1.3] - 2026-12-11

### Changed
- README: the What's New section now describes v1.1.2 instead of v1.1.0.

## [1.1.2] - 2026-12-11

### Fixed
- `fromGeez` now reads numbers of one million and above correctly: `fromGeez('፻፼')` returns `1000000` (it returned `10100`), and `fromGeez(toGeez(n))` round-trips for every positive integer.
- `toEthiopian('2023-09-12')` and other date-only `YYYY-MM-DD` strings are read as that local day. Before, they were parsed as UTC midnight and gave the previous day in time zones west of UTC.

## [1.1.1] - 2026-11-26

### Added
- All 8 Amharic time-of-day periods: `ንጋት`, `ጠዋት`, `ከሰዓት`, `ወደ ማታ`, `ምሽት`, `ማታ`, `ሌሊት`, `እኩለ ሌሊት`, plus the ordered `ethTimePeriods` list.
- New `EthTimePeriodConfig` boundaries: `midnightHour`, `lateNightStart`, `dawnStart` and `duskStart`.
- `toGregorianTime` accepts any of the 8 period names as well as `ቀን` / `ማታ`.

### Changed
- `getEthTimePeriod` default ranges are now: 00 እኩለ ሌሊት, 01–04 ሌሊት, 05 ንጋት, 06–11 ጠዋት, 12–16 ከሰዓት, 17 ወደ ማታ, 18–20 ምሽት, 21–23 ማታ. Hours outside 0–23 wrap around.

### Fixed
- The `a` token in `formatEthiopian` showed only `ጠዋት` or `ምሽት`, based on ቀን/ማታ. It now shows the real period for the hour.

## [1.1.0] - 2026-11-06

### Added
- `toEthiopian` accepts a JS `Date`, a date string or a `{ year, month, day }` object, as well as three numbers. `toGregorian` accepts an object.
- `toGregorianDate` returns a native JS `Date`, with an optional 24-hour time or an Ethiopian hour plus `ampm`.
- `formatEthiopian` (alias `formatEthDate`): presets (`full`, `long`, `medium`, `short`, `iso`, `geez`, `time`, `datetime`), custom token patterns, `am` / `en` locales and Ge'ez output.
- `parseEthiopianDate`: reads ISO, day-month-year, Amharic month names, transliterated month names and Ge'ez numerals.
- `isValidEthDate`.
- Ge'ez numerals: `toGeez` and `fromGeez`.
- Date math and comparison: `addDays`, `subDays`, `addMonths`, `subMonths`, `addYears`, `subYears`, `diffDays`, `compareEthDates`, `isSameEthDate`, `isBeforeEthDate`, `isAfterEthDate`.
- Weekdays: `getDayOfWeek` and `getEthDayName` (Amharic or English, full or short).
- Name lists: `ethMonthsEn`, `ethMonthsShort`, `ethDaysEn`, `ethDaysShort`.
- Configurable period boundaries for `getEthTimePeriod` (`EthTimePeriodConfig`).
- Exported types `EthDate`, `EthDateTime`, `GregDate`, `GregDateTime`, `FormatOptions`, and the constant `JD_EPOCH_OFFSET_AMETE_MIHRET`.
- Test suite (`npm test`).

### Changed
- Rewrote the Julian Day Number conversions for exact round-trips across leap years and ጳጉሜ.
- The exported name lists are now read-only arrays.

## [1.0.0] - 2026-06-02

### Added
- First release: the calendar logic of `amharic-datepicker`, published as its own dependency-free package.
- Ethiopian ↔ Gregorian conversion: `toEthiopian`, `toGregorian`, and the Julian Day Number functions `gregToJDN`, `jdnToGreg`, `ethToJDN`, `jdnToEth`.
- Calendar helpers: `isEthiopianLeapYear`, `getDaysInMonth`, `getFirstDayOfMonth`, `getGregDaysInMonth`, `getGregFirstDayOfMonth`.
- Ethiopian clock: `toEthiopianTime`, `toGregorianTime` and `getEthTimePeriod` (ጠዋት, ከሰዓት, ምሽት, ሌሊት).
- Gregorian 12h ↔ 24h helpers: `toGregorianTime12h`, `toGregorianTime24h`.
- Name lists: `ethMonths`, `ethDays`, `ethAMPMs`, `gregMonths`, `gregDays`, `gregAMPMs`.
