# src/features/listing-reports

Report a listing ([scope #41](../../../docs/scope/public.md), [spec 0028](../../../docs/specs/0028-report-a-listing/index.md), contract `api-for-frontend.md` section 6.44, the two reporter calls). A renter or a landlord reports a listing from its page, then checks what happened on `/account/reports` ("Báo cáo của tôi"). The admin side of the same reports is `src/features/admin-reports/`.

## Where things live

- `access.ts`: `MY_REPORTS_PATH`, `MY_OPEN_REPORTS_HREF`, `mayReport(session, landlordId)`, `mayReadOpenReport`, `mayReadMyReports`, and the pure `toReportView(session, landlordId, query)` that picks `checking`, `guest`, `none`, `ready` or `reported`.
- `texts.ts`: every word, and the one home of `REASON_LABELS`, `REASON_ORDER` (a tuple, so the schema builds its enum from it) and the reporter's `STATUS_LABELS`. The admin queue imports the reason labels from here.
- `api/`: `report-api.ts` (`sendReport`, `getMyReports`, `MY_REPORTS_PAGE_SIZE`), `report-keys.ts` (the prefix `["my-reports"]`, the `open` flag key of one listing, the `list` prefix) and `my-reports-query.ts` (one page of the list).
- `report-cache.ts` (`openFlagAfterSend`), `report-failure.ts` (`classifySendError`, `withPermissionMessage`) and `report-filter.ts` (the `status` of the address, `myReportsHref`) are pure.
- `schemas/report-schema.ts`: the form (`reportSchema`, `toSendInput`, `noteLength`, `NOTE_MAX`). `hooks/use-open-report.ts`: the one browser read per page open.
- `components/`: `ReportControl` (the leaf under the contact card of the listing page), `ReportDialog` with `ReportReasonGroup`, `ReportedLine`; and for the list `MyReportsScreen`, `MyReportsTable`, `MyReportCards`, `MyReportStatusTabs`, `MyReportDetail` and `ReportListingLink`. The route is `src/app/(account)/account/reports/page.tsx`.

## Rules

- The listing page stays one static HTML for everyone. `ReportControl` is a client leaf that reads who is looking, so the server HTML holds only a 44 px box. A guest, an admin, the owner and a person without `report:create` make no report request, and a person without `report:read` makes no read of the open flag.
- `:id` of the send is `listing.id` (a UUID) from the server read, never the slug or the code, and it is checked with `isUuid`. Every call to `POST /listings/:id/reports` counts toward 10 an hour, even a refused one, so the form checks first and nothing retries a send by itself.
- The one retry is `retryAfterRefresh` (`src/lib/api/`): the first 403 `PERMISSION_DENIED` renews the token once and calls again, because a token from before 2026-11-30 has no `report:*` keys. The send and both reads use it. A second 403 shows "Bạn không có quyền báo cáo tin" in the dialog, or the forbidden state on the page.
- A 409 `LISTING_REPORT_ALREADY_OPEN` is the same as success. A 404 closes the dialog and asks the server once (`router.refresh()`, guarded by a ref). A 409 `CANNOT_REPORT_OWN_LISTING` removes the control for the rest of the visit.
- The flag "already reported" is the open read, kept 60 seconds with no retry and no read on a window focus, and a send writes it into the cache with `setQueryData`. A failed read draws the button, and the 409 above is the safety net.
- The dialog turns every input off while it sends, so a server message cannot take focus the moment it is set. `ReportForm` focuses the first field with a message once `pending` ends. A dialog that disables its inputs while sending needs the same.
- A row shows no note: it is read in `MyReportDetail` ("Xem chi tiết"). The note is text a person typed, drawn as text with its line breaks and never as HTML. Nothing about an admin is shown, because the API sends none.
- The title of a listing in a row is a link with a check on a plain click (`ReportListingLink`): a 404 `LISTING_NOT_FOUND` keeps the person on the page and the row says "Tin này không còn hiển thị". A click with Ctrl or Command, a middle click and a browser with scripts off follow the link directly.
- The rows draw the admin `ReportStatus` badge with the reporter's words (its optional `labels` prop), so both screens share the icons and colors.
- A new error code of this feature goes to `ERROR_CODES` in `src/lib/api/types.ts` first, or the client turns it into `HTTP_ERROR`.

_Drafted by /sync from the introducing change, worth a quick human pass._
