# Durations

Two functions in `src/duration.js`.

## parseDuration(text)

Returns the duration written in `text`, in milliseconds.

1. `text` is a string. Leading and trailing whitespace is ignored. Anything that is not a string throws a `RangeError`.
2. The text is one or more parts. A part is a number followed directly by a unit, with no space between them. Parts may be written together (`1h30m`) or separated by spaces (`1h 30m`, `1h   30m`).
3. Units, largest first: `h` (hours), `m` (minutes), `s` (seconds), `ms` (milliseconds). Units are lowercase only.
4. A number is one or more digits, optionally followed by a decimal point and one or more digits: `1`, `15`, `1.5`, `0.25`. Not numbers: `.5`, `1.`, `+1`, `-1`, `1e3`.
5. Parts go from larger units to smaller ones, and each unit appears at most once: `1h30m` and `1h0m5s` are valid; `30m1h` and `1m1m` are not.
6. The result is the total in milliseconds, rounded with `Math.round`.
7. Every other input throws a `RangeError`, for example: an empty or blank text, a number without a unit (`10`), an unknown unit (`1d`, `1H`), a unit without a number (`h`), a bad number, parts out of order or repeated.

## formatDuration(ms)

Returns `ms` written as a duration.

1. `ms` must be a non-negative integer (`Number.isInteger(ms) && ms >= 0`); anything else throws a `RangeError`.
2. The text lists the parts from the largest unit to the smallest, with no spaces, leaving out every part that is zero: `5400000` is `"1h30m"`, `1500` is `"1s500ms"`, `3600001` is `"1h1ms"`.
3. `0` is `"0ms"`.
4. Hours have no upper limit: `90000000` is `"25h"`.

## Together

For every non-negative integer `x`, `parseDuration(formatDuration(x)) === x`.
