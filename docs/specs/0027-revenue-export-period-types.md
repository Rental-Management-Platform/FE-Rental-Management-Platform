# 0027. Revenue Excel export: choose the period by type

**Date**: 2026-12-01
**Status**: Accepted

## Summary

The "Tải Excel" button on the revenue page (#43) asks the backend for "the last 7, 30, 90 or 365 days". The backend removed that today: a request now needs a `type` that says how the period is written (a day range, one month, one quarter, a month range, one year or a year range), and a request with `days` is a 400. This spec replaces the four item list with a "Loại kỳ" select and the fields of the chosen type, and it starts on the last 30 days so the old one press habit still works. A period that has not begun is refused in the browser, the page names the saved file from the period it sent, and the rest of the download (token, 429 wait, cancel on leaving, no file on any error) stays as built. Until this ships, every press of the button ends in an error.

> **Amended 2026-12-01 (no spec of its own, at the engineer's request)**: the lead line of the zone (AC-10) and the words "(thanh toán thử)" in the zone title were removed, under the rule "no guidance text" of `AGENTS.md`. AC-10 no longer holds. The zone is titled "Tải file Excel" and has no sentence above its fields.

## Context

Contract 6.45 of `api-for-frontend.md` changed on 2026-12-01 (its changelog entry marks it "ĐỔI KHÁC VỚI TRƯỚC"). `GET /orders/revenue/export` no longer takes `days`; `type` is required and is one of `dayRange`, `month`, `quarter`, `monthRange`, `year`, `yearRange`, each with its own parameters, all strings in an exact pattern (`YYYY-MM-DD`, `YYYY-MM`, `YYYY`, quarter `1` to `4`). A type accepts only its own parameters (one from another type is a 400 at that parameter), a reversed period is a 400 at the end field (`to`, `toMonth`, `toYear`), and two equal ends are valid. The server works out the first and last day of the period in Vietnam time, so the page never computes an end date. A period in progress and a period in the future are both accepted; a future one gives a valid file of zeros, and a period in progress counts only up to now with nothing in the file saying so. The file name depends on the type, and the page must set it, because `Content-Disposition` cannot be read across origins. The file, its permission (`order:report`) and its errors are otherwise as before.

The current code (`src/features/admin-revenue/`, scope #43, done, built without a spec and noted at the end of spec 0026) is made around `days`: `EXPORT_DAYS` (7, 30, 90, 365), a select of those four, `query: { days }`, a name `doanh-thu-<days>-ngay-<today>.xlsx`, and a failure sorter that treats a 400 as "the contract moved" and shows a red alert. Against the new contract it gets a 400 on the field `days` and shows that alert on every press.

The project has no month control and no year control. It has `DatePicker` (a day field whose calendar runs from January of last year to three years ahead, used by the range bar of the same page), the `Select` and `Field` pieces of shadcn, and `useCountdown`, `RateLimitNotice` and `getBlob` from the download that already works. The rules that shape the form: a field is a label, the control and its error, with no help text; the backend is the real validator and its `errors[].field` is mapped onto fields; controls are 44 px; "today" is the day in Vietnam, read when it is needed and never kept from mount; the money zone title ends with "(thanh toán thử)". The file has a period of its own and does not follow the range chosen at the top of the page, which still holds.

## Requirements

Seeded from scope item #43 and refined with the engineer on 2026-12-01. Contract: `api-for-frontend.md`, section 6.45 and the changelog entry of 2026-12-01.

**Out of scope** (settled with the engineer or by the contract): making the file follow the range of the page, a shortcut that copies that range into the day fields, CSV, a sheet by day or by month, revenue by landlord or against the previous period inside the file, any period computing in the browser beyond "has it begun", and a month picker popover (two selects are used instead).

**User stories**:
- As an admin, I want to download the revenue of one month, quarter or year without typing days, so that a monthly or yearly report is one choice.
- As an admin, I want to download any range of days, months or years, so that I can cover a period that is not a calendar unit.
- As an admin, I want a clear message next to the field when a period is wrong, so that I fix it without a failed download.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

The choice and the request:
- **AC-1**: The zone "Tải file Excel (thanh toán thử)" opens on the type "Khoảng ngày" with the last 30 days ending today in Vietnam already filled in ("Từ ngày" is today minus 29 days, "Đến ngày" is today). Pressing "Tải Excel" at once downloads that file with `type=dayRange&from=<from>&to=<to>`. No request carries `days`.
- **AC-2**: A select "Loại kỳ" offers exactly six items in this order: "Khoảng ngày", "Một tháng", "Một quý", "Khoảng tháng", "Một năm", "Khoảng năm". Choosing one shows only the fields of that type (table in Feature design) and the request carries `type` plus exactly that type's parameters, as strings in the contract's patterns (`YYYY-MM-DD`, `YYYY-MM` with a two digit month, `YYYY`, quarter `1` to `4`), and no parameter of another type.
- **AC-3**: The saved file is named by the page from the period that was sent, with no clock: `doanh-thu-<from>-den-<to>.xlsx`, `doanh-thu-thang-<YYYY-MM>.xlsx`, `doanh-thu-quy-<YYYY>-Q<q>.xlsx`, `doanh-thu-thang-<fromMonth>-den-<toMonth>.xlsx`, `doanh-thu-nam-<YYYY>.xlsx` and `doanh-thu-nam-<fromYear>-den-<toYear>.xlsx`. The toast says "Đã tải <name>".
- **AC-4**: The month fields are two selects, "Tháng" ("Tháng 1" to "Tháng 12") and "Năm"; the quarter field is "Quý" ("Quý 1" to "Quý 4") beside "Năm"; every year select lists this year and the four before it, newest first, with the year of Vietnam read at render. The first time a type is chosen it opens filled with its starting value (table in Feature design), worked out from today at that moment. Choosing another type and coming back shows what was left in the first one. Changing the type clears the last failure and the error messages.

The checks:
- **AC-5**: A period that cannot be sent is not sent. After the first press that finds a problem, and from then on live as the fields change, each problem is written under its field in words, with `aria-invalid` and `aria-describedby` on the control: a day not chosen ("Chọn ngày bắt đầu", "Chọn ngày kết thúc"), an end before its start (under the end field), an end day after today, a month or quarter that has not begun, an end month that has not begun. The month, quarter or year that is running now is allowed and downloads.
- **AC-6**: A day range has no length limit in the page (the 366 day limit of the range bar does not apply, because the export has none). A range of 400 days passes the check and is sent.
- **AC-7**: A 400 `VALIDATION_FAILED` whose `errors[].field` are all fields the chosen type shows puts each message under its field, and clears when the person changes any control. Any other 400 (a field the zone does not show, such as `type`, or no field) is the red alert "Không tải được file Excel" with the message of the answer.

The download:
- **AC-8**: While a file loads the button shows "Đang tải file" with `aria-busy`, and the type select and every period control are off. Three presses in the same tick send one request. Leaving the page cancels the request and nothing is saved afterwards. After a 429 the button stays off until the wait ends.
- **AC-9**: Every failure saves no file and says so: 429 shows the shared notice with its countdown, 403 `PERMISSION_DENIED` a warning with the sentence of the page (one call, no token renewal), 401 or `ACCOUNT_LOCKED` nothing of its own (the session layer ends the session), and a network error, a timeout, a 5xx (with the support code) and a 200 that is not the spreadsheet (`INVALID_RESPONSE`) the red alert. Pressing again after a failure works and the notice goes away.
- **AC-10**: The line at the top of the zone says the file follows the period chosen in the zone and not the range above: "File tính theo kỳ chọn ở đây, không theo khoảng ngày đang chọn ở trên." The title is unchanged.

The numbers and the frame:
- **AC-11**: For each of the six types, the two end days in cell `A3` of the file, passed as `from` and `to` to `GET /orders/revenue`, give a `paidCount` equal to cell `C5` and a `paidAmount` equal to the total row of the file.
- **AC-12**: At 320, 390, 768 and 1280 px nothing scrolls sideways, every control and the button is 44 px high, Tab goes from the type select through the period fields to the button in that order, and Enter on the button downloads. The zone is still drawn only inside the screen that needs `order:report`.

## Options considered

### Option 1: One "Loại kỳ" select, the fields change with the type

A select of six items, and below it the fields of the chosen type: two `DatePicker`s, selects for month, quarter and year. The state keeps a draft for each type.

**Pros**:
- One control for the type that fits at 320 px, like the select the zone already has, and the contract itself suggests it.
- Reuses `Select`, `Field` and `DatePicker`. One `YearSelect` serves four types, and the month fields need no new component.

**Cons**:
- The zone changes height with the type (it is the last block of the page, so nothing moves under it).
- A month range needs four selects, drawn as two groups.

### Option 2: A row of buttons or a radio group for the type

All six types visible at once, as buttons like the range bar or as radios.

**Pros**:
- Nothing hidden behind a click.

**Cons**:
- Two rows at a phone width, and easy to mistake for the 7, 30, 90, 365 day buttons just above it. A radio group is six lines tall and pushes the button down.

### Option 3: The inputs of the browser (`type="month"`, a number field for years)

**Pros**:
- The least code.

**Cons**:
- `type="month"` is not supported by Safari and Firefox on a computer, the month names follow the language of the browser, and a free number field lets a person type a year the API refuses. It breaks the "Vietnamese only" rule.

## Decision

**Chosen option**: Option 1: One "Loại kỳ" select, the fields change with the type.

The export zone keeps its place, title and button, and gains a type select and the fields of the six types, with the checks and the field errors of AC-5 to AC-7.

The smaller calls inside it:
- **Month fields: two selects**, month then year (runner up: a new `MonthPicker` popover like `DatePicker`; it is nicer for a month range but is one more component, with keyboard work, that only two types would use).
- **Years: this year and the four before it** (runner up: 2000 to now, which is the range the API allows; it is a 27 item list that grows every year). Days before January of last year cannot be picked in the calendar; a person who needs them uses a month or a year.
- **Periods that have not begun are refused**, the running one is allowed. For a day range the end day is not after today; for the others the first day of the period is not after today (runner up: allow everything as the API does, which makes a file of zeros easy to download by mistake).
- **Errors appear after the first press that finds one, then live** (the pattern of the custom range of the range bar). No item of a select is greyed out, because changing the year could turn a chosen month invalid and a grey item would not say why.
- **A 400 maps onto fields** as the forms rule says: a message at a field the zone shows goes under it; anything else stays the red alert.
- **A draft is kept for each type**, so a month range is not lost by a look at "Một năm".
- **Starts on the last 30 days** (runner up: the current month; it fits a report but changes the habit of one press for the file people already know).

**Implementation skills**: `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `tanstack-query-best-practices` (`deckardger/tanstack-agent-skills`, `.agents/skills/tanstack-query-best-practices/`)

## Rationale

The backend change leaves the page no other path: `days` is gone, so the only choice is how to let a person write six kinds of period. The forces in Context point at Option 1. The zone already holds one select and one button, a phone width of 320 px has room for a select and a pair of fields and not for six buttons, and the project has every piece except a year select, which is four lines of `Select`. Option 3 loses on the "Vietnamese only" rule and on browser support, and Option 2 spends the phone width on a choice made once.

Refusing a period that has not begun is a choice for the person and not for the contract: the API would give a valid file of zeros, which looks like "no sales" and hides a wrong click. The range bar of the same page already refuses an end day after today, so this keeps one rule on the page. The running month, quarter and year stay allowed because an admin often wants the month so far.

Errors under the field instead of greyed items follow what the project did for the custom range: every item is choosable, the reason is written, and a change of year cannot leave a hidden invalid state. Mapping a 400 onto fields is the standing form rule, and it costs one small function because the zone already has a slot for every field.

## Feature design

**Data model sketch**: none. Nothing is stored and no new API field is read. The state lives in `useRevenueExport` (the chosen type, a draft for each type, whether a press already found a problem, the last failure).

```ts
// The period as the API takes it. Every value is a string in the contract's pattern.
type RevenueExportPeriod =
  | { type: "dayRange"; from: string; to: string } // YYYY-MM-DD, "" while a day is not chosen
  | { type: "month"; month: string } // YYYY-MM
  | { type: "quarter"; year: string; quarter: "1" | "2" | "3" | "4" }
  | { type: "monthRange"; fromMonth: string; toMonth: string } // YYYY-MM
  | { type: "year"; year: string } // YYYY
  | { type: "yearRange"; fromYear: string; toYear: string }; // YYYY
```

**The six types** (the fields the zone shows, what is sent, the first value, and where an error is written):

| Type (label) | Fields shown | Sent | First value, from today | Error slots |
|---|---|---|---|---|
| `dayRange` ("Khoảng ngày") | "Từ ngày", "Đến ngày" (`DatePicker`) | `from`, `to` | today minus 29 days, today | `from`, `to` |
| `month` ("Một tháng") | "Tháng", "Năm" | `month` | the current month | `month` (under the pair) |
| `quarter` ("Một quý") | "Quý", "Năm" | `year`, `quarter` | the current quarter of this year | `quarter`, `year` |
| `monthRange` ("Khoảng tháng") | two groups "Từ tháng" and "Đến tháng", each "Tháng" and "Năm" | `fromMonth`, `toMonth` | January of this year to the current month | `fromMonth`, `toMonth` (under each group) |
| `year` ("Một năm") | "Năm" | `year` | this year | `year` |
| `yearRange` ("Khoảng năm") | "Từ năm", "Đến năm" | `fromYear`, `toYear` | last year to this year | `fromYear`, `toYear` |

**Pure functions** (in `revenue-export.ts`, no React, no network, no clock of their own; every one that needs the day takes `today` as `todayInVietnam` writes it):
- `EXPORT_TYPES`, `parseExportType(value)`: the six types in order, and a value of the select back to a type or `null`.
- `seedPeriod(type, today)`: the first value of the table.
- `periodQuery(period)`: the query for `getBlob`, `type` plus exactly that type's parameters.
- `revenueExportFileName(period)`: the name of AC-3.
- `exportYears(today)`: this year down to four years before, as strings.
- `checkPeriod(period, today)`: the errors by slot, an empty object when the period can be sent. It works out only the first day of a month, a quarter or a year to compare with `today`; it never works out an end date and never uses `validateRange`.
- `exportFailureFields(error, type)` in `export-failure.ts`: the `errors[].field` messages of a 400 that fall in the slots of the type, or `null` when any field is not one of them. `ExportFailure` gains `{ kind: "invalid"; fields }`.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/orders/revenue/export` | GET | `type` (required) plus the parameters of that type, all strings | `.xlsx` bytes with the xlsx `Content-Type` (read as a `Blob` by `getBlob`) | bearer, `order:report`, admin read again each call | 400 `VALIDATION_FAILED` (a JSON body with `errors[].field`), 401, 403 `PERMISSION_DENIED`, 403 `ACCOUNT_LOCKED`, 429 |

**Value sourcing** (every value each action produces, computes or displays names where it comes from):
| Action | Value produced / displayed | Source |
|---|---|---|
| Press "Tải Excel" | `type` and each parameter | the draft of the chosen type in the hook; days from `DatePicker` (`YYYY-MM-DD`), a month from the "Tháng" select (two digits) and the "Năm" select joined as `YYYY-MM`, a quarter as the select's `1` to `4`, a year as the select's value |
| Press "Tải Excel" | the file name | `revenueExportFileName` of the period that was sent (a copy taken at the press), not the state at save time and not the clock |
| Open a type for the first time | the first value | `seedPeriod(type, todayInVietnam(new Date()))` at that moment |
| Render the year selects | the years on offer | `exportYears(todayInVietnam(new Date()))` at render |
| Show errors, press | whether a period has begun | `checkPeriod(period, todayInVietnam(new Date()))` at render and at the press |
| 400 with fields | the messages under the fields | `fieldErrors(error)` from `src/lib/api/errors.ts` (`errors[].field`), kept only for the slots of the chosen type |
| Toast | the name in "Đã tải <name>" | the file name above |
| Show the zone | permission | `RevenueScreen`, which already shows `ForbiddenState` without `order:report` |

**Key invariants**:
- A request carries `type` and exactly that type's parameters in the contract's patterns. It never carries `days` or a parameter of another type.
- The browser never computes the end of a period or its length. It only compares the first day of a period with today to refuse one that has not begun.
- "Today" is the day in Vietnam, read at render and at each press, never kept from mount.
- Nothing is cached: every press makes a new file, and a failed press saves nothing. A ref guards a fast second press. Leaving the page cancels a running request.
- The period of the file is never the range of the page.

**Security model**: unchanged. The API checks `order:report` and reads the admin again on every call. The token lives only in the session and reaches the request through `getBlob`. The zone hides itself with the screen when the permission is missing, and the backend decides.

**Configuration required**: none. No env variable, no error code (`VALIDATION_FAILED` is already in `ERROR_CODES`), no new library.

**Critical test scenarios** (each maps to an acceptance criterion in `## Requirements`):
- Happy path: open the zone, press at once, get `doanh-thu-<from>-den-<to>.xlsx` for the last 30 days; then one file for each other type with the name of its row, verifies **AC-1**, **AC-2**, **AC-3**.
- Numbers: for each type, `A3`'s two days into `GET /orders/revenue` give the same count and amount as the file, verifies **AC-11**.
- Fields: type, year and month lists as listed; switch type and come back with the draft kept, verifies **AC-4**.
- Checks: an end before its start, an end day after today, next quarter of this year, an end month in the future, a day left empty; none sends a request; the running month and quarter do, a 400 day range does, verifies **AC-5**, **AC-6**.
- Server 400: a forced 400 with `errors[].field` `toMonth` shows under that field; one with `type` shows the red alert, verifies **AC-7**.
- Failure and busy: forced 500, 429, 403, 401, a network error and a JSON body behind a 200 save no file; three presses in one tick send one request; leaving during a slow load cancels, verifies **AC-8**, **AC-9**.
- Frame: 320 to 1280 px, keyboard order, the zone absent without `order:report`, verifies **AC-10**, **AC-12**.

## Build plan

Build approach: Tracer Bullet (from `AGENTS.md`). The first slice fixes the broken button on one type, end to end, and the next ones thicken it.

1. [x] **Thin thread, one type, real file.** Rewrite `revenue-export.ts` around `RevenueExportPeriod` with `periodQuery`, `revenueExportFileName` and `seedPeriod` (all six types, small functions); change `api/revenue-export.ts` to take a period and send `periodQuery(period)`; change `use-revenue-export.ts` to hold a period (starts on the 30 day range) and name the file from the period that was sent; in the zone, replace the days select with the two day fields. A press now downloads a real file against the new backend. Satisfies **AC-1**, **AC-3** (day range), **AC-8**, **AC-9**.
2. [x] **The six types.** Add the words to `revenue-text.ts`, the "Loại kỳ" select and one component that draws the fields of each type (`ExportPeriodFields`), with the small `YearSelect`, `MonthSelect` and `QuarterSelect` in the feature folder; keep a draft for each type in the hook, seeded on first use; clear the failure on a change. Satisfies **AC-2**, **AC-3**, **AC-4**.
3. [x] **The checks.** Add `exportYears` and `checkPeriod`; the hook keeps whether a press found a problem and passes the errors to each field with `aria-invalid` and `aria-describedby`; a press with errors sends nothing. Satisfies **AC-5**, **AC-6**.
4. [x] **Server field errors.** Add the `invalid` kind to `export-failure.ts` with `exportFailureFields`, and draw those messages in the same slots; keep the red alert for any other 400. Satisfies **AC-7**.
5. [x] **Frame and words.** The new lead line, every control off while a file loads, the layout at 320, 390, 768 and 1280 px, 44 px controls, Tab order. Satisfies **AC-8**, **AC-10**, **AC-12**.
6. [x] **Run it.** `npm run check` and `npm run build`; then against the demo backend with a login only: each of the six types for its file name, its `A3` days and the matching numbers of `GET /orders/revenue` (AC-11), the forced failures through a fetch wrapper as for the first build (500, 429, 403, 400 with a field and with `type`, a JSON body behind a 200, a network error, a slow load for the cancel). Satisfies **AC-9**, **AC-11**, **AC-12**.

## Consequences

**Positive**:
- The export works again, and a monthly, quarterly or yearly report is one choice.
- Almost all of it reuses what #43 built (the download, the failure sorter, the toast, the countdown), and the new year select is shared by four types.
- The page refuses a file of zeros that a person would not have meant.

**Negative / tradeoffs**:
- More state in the hook (a draft for each type and a "pressed with a problem" flag) and about thirty more strings.
- The rules the contract already states (patterns, file names, "end not before start") are written a second time in `revenue-export.ts`, so a later backend change needs a second edit here.
- Days before January of last year cannot be picked in the calendar, and the year selects stop four years back. An older period needs a change to `DatePicker` (year bounds as props) or to the year window.
- A month, quarter or year in progress downloads partial numbers and the file does not say so, so two downloads on one day can differ.
- The zone changes height with the type.

**Neutral**:
- No new library, env variable or error code. A rollback is a revert, but the old code is already refused by the backend, so a revert would not help.
- No test runner exists; the gate is `npm run check`, `npm run build` and the run of step 6.

## Follow-up

- [x] Scope row #43 said `days` and "bốn giá trị 7, 30, 90 và 365 ngày". On 2026-12-01 it was linked to this spec, moved from `done` to `in-progress`, and its description, "Done when" line and file name rule now name the six types. The first build (by `days`) stays on the row as history.
- [x] The note at the end of spec 0026 (added by `/develop`) described the zone with four periods and said a free `from` and `to` for the file is not in the API. Both were out of date after this change. On 2026-12-01 a line was added under that note, pointing to this spec.
- [ ] `/sync` should rewrite the two lines in `src/features/admin-revenue/AGENTS.md` that say 7, 30, 90 or 365 and `doanh-thu-<days>-ngay-<today>.xlsx`, and the file list at the top of that note (`revenue-export.ts` now exports the period functions).
- [ ] If admins need days before January of last year, give `DatePicker` optional year bounds, and widen `exportYears` with it. Enrolled in the Deferred list of the scope (`docs/scope/index.md`).
- [ ] A shortcut that copies the range of the page into the day fields is not in this spec. Ask again if people want the file for exactly the days they are looking at. Enrolled in the same Deferred item.
