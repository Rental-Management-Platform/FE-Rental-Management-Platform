# src/features/admin-reports

The report moderation screens of the admin area ([scope #42](../../../docs/scope/admin.md), contract `api-for-frontend.md` section 6.44): the queue on `/admin/reports` and the page of one report on `/admin/reports/[id]`. There is no spec of its own: every value has a named source in the contract, and the list follows `src/features/admin-listings/` (#21) and the status tabs of `src/features/admin-orders/` (#25). The reason dialog is the shared `ReasonDialog` (spec 0023).

## Where things live

- `admin-reports-path.ts`: `ADMIN_REPORTS_PATH`, `adminReportPath(id)` (the address of one report, by the id of the REPORT) and the two ids focus goes to after a close.
- `report-filter.ts`: the filters the address holds (`status`, `reason`, `listingId`, `reporterId`, `page`), how they are read (`parseReportFilters`) and written back (`adminReportsHref`), and the lists of statuses and reasons. `report-rule.ts` (`canClose`, `hasPublicPage`), `report-failure.ts` (`classifyReportError`), `report-cache.ts` (`withAnswer`), `moderation-link.ts` (`listingModerationHref`), `row-focus.ts` and `admin-reports-text.ts` (every word of the admin screens) are pure or read the page only from a handler.
- `api/`: `admin-reports-keys.ts` (the prefix `["admin", "reports"]`, with `list` and `detail` under it) and `moderation.ts` (the list, one report, `resolveReport`, `dismissReport`; twenty rows a page).
- `hooks/use-close-report-flow.ts`: the one reason dialog of "Đã xử lý" and "Bác bỏ", used by the rows of the queue and by the page of one report.
- `components/`: `AdminReportsPage` (the queue), `ReportFilterBar`, `ReportStatusTabs`, `ReportTable` and `ReportCards` (the same rows from `md` and below it), `ReportRowActions`, the small cells (`ReporterCell`, `ReportListingCell`, `ReportStatus`, which takes an optional `labels` so `src/features/listing-reports/` draws the same badge in the reporter's words) and `ReportDetail` with its zones (`report-detail-zones.tsx`). The routes are `src/app/(admin)/admin/reports/page.tsx` and `[id]/page.tsx`.

## Rules

- `:id` of the three admin calls is the id of the REPORT, and the id of the listing is `listing.id`. The page `/admin/reports/[id]` takes the id of the report, so the bell of the notifications (#44) can open a report from the `target.id` of a `listing_report`. An address that is not a UUID is "not found" with no call, and a 404 `LISTING_REPORT_NOT_FOUND` replaces the answer on screen.
- A report only records. Closing it never hides the listing, and the reason dialog says so (the page itself carries no reminder: no guidance text). There is no hide button here: the way to hide is a link to #21 (`listingModerationHref`: the landlord of the listing plus its title as the search text, because #21 has no filter by listing id and the API reads the first 6 words of `q`).
- Only an `open` report can be closed. `resolved` and `dismissed` are final, so a closed row keeps only "Xem chi tiết". The status of the listing itself (`listing.status`, or "Tin đã xóa") is on every row, because an admin must see whether the listing still shows before closing.
- The filters live in the address, and a value the API would refuse acts as not set and is never sent. `listingId` and `reporterId` have no field, because an id is not typed: a link on a row sets them and they show as chips that remove themselves, named from the first row only when that row is the same listing or person.
- A close takes the answer into every cached list page (only under the `list` key, never under the whole prefix, because that also holds one report by id), then reads everything under `adminReportsKey` again before the dialog closes. A 409 `LISTING_REPORT_STATE_INVALID` or a 404 closes the dialog with a toast and reads again. Any other failure stays inside `ReasonDialog` with what was typed kept.
- The note of the reporter and the reason of an admin are text people typed. They are drawn as text (`DetailItem`, with line breaks) and never as HTML, and they are not on a row: a row shows no note (use "Xem chi tiết"). The email of the reporter is only in the admin answer.
- The five reason labels and their order are shared with the person who reports (#41): they live in `src/features/listing-reports/texts.ts` (`REASON_LABELS`, `REASON_ORDER`), and this folder imports them. `admin-reports-text.ts` keeps the admin words for the status ("Đang chờ", "Đã xử lý", "Bác bỏ"), which differ from the reporter's.

_Drafted by /sync from the introducing change, worth a quick human pass._
