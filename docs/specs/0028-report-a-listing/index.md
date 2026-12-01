# 0028. Report a listing

**Date**: 2026-12-02
**Status**: Accepted

## Summary

A renter or a landlord who sees a listing that is wrong, a scam or already rented can report it, then check later what happened to the report. The listing page gets a quiet "Báo cáo tin" button under the contact card that opens a small dialog (one of five reasons plus an optional note). Once a report is open the button turns into a line, "Đã báo cáo, đang chờ xử lý". A new page, `/account/reports` ("Báo cáo của tôi"), lists the person's own reports with their status. Nothing is added to the server render of the listing, and no new package, table or environment variable is needed.

## Requirements

Seeded from scope item #41 and refined with the engineer. Contract with the backend: `docs/guild/api-for-frontend.md` section 6.44 (the two reporter APIs), section 3 (rate limits), section 4.1 (token in memory) and the permission rows for `report:create` and `report:read`. Patterns to follow: spec 0010 (the listing page, the contact card, the server and browser split), spec 0014 (a block that reads in the browser and asks the server to refresh when the listing is gone), spec 0024 (`refreshToken`, the forbidden state after a second 403), spec 0023 and `ReasonDialog` (a dialog with a form and a failure inside it), and the report queue of `src/features/admin-reports/` (tabs, table and cards, status badge).

**User stories**:
- As a renter, I want to report a listing that looks fake or is already rented, so that an admin looks at it.
- As a landlord, I want to report another landlord's listing in the same way.
- As a person who already reported a listing, I want the page to say so, so that I do not report it twice.
- As a reporter, I want one place to see my reports and whether an admin has dealt with them.
- As a guest, I want the button to take me to sign in and bring me back to the listing.

**Acceptance criteria** (the contract; each is checkable on its own):
- **AC-1**: Who sees the control, and where. `ReportControl` (client) sits in the contact column of the listing page, under the contact card, in its own wrapper that keeps the contact `aside` and its label `Liên hệ chủ trọ` as they are. One pure function, `toReportView(session, landlordId, query)`, picks one view in this order:
  1. Session `loading`: a 44 px skeleton box with `aria-busy` (the server HTML holds only this box).
  2. A guest, including a failed session restore (`endedReason: "unavailable"`): a link "Báo cáo tin" to `authHref("/login", path)`, where `path` is the canonical path from the listing answer.
  3. A signed in person who is an admin, or whose `user.id` equals `landlord.id`, or who lacks `report:create`: nothing is drawn.
  4. Anyone else: the button (AC-3) or the line (AC-2).
  The server HTML has no report state of any person. A guest, an admin, the owner and a person without the permission make no report request.
- **AC-2**: "Already reported". For the viewer of AC-1 rule 4 who also has `report:read` (the read needs that key, the send needs `report:create`; without `report:read` the button shows and no read is made), the browser reads `GET /me/reports?listingId=<listing.id>&status=open` once per page open (key `["my-reports", "open", listingId]`, `staleTime` 60 seconds, no refetch on window focus, no automatic retry). While it is pending the view is the skeleton. `total` above 0 draws the line "Đã báo cáo, đang chờ xử lý" followed by a link "Xem báo cáo" to `/account/reports?status=open`, in place of the button. `total` of 0 draws the button. Any other failure (a 5xx, a 429, no network, a second 403) draws the button and no error: the 409 of AC-7 is the safety net. After sign out the cache is cleared by `AuthProvider` and the control returns to the guest link.
- **AC-3**: The dialog. The button "Báo cáo tin" (flag icon, `size="lg"`, an existing variant, no new colour) opens `ReportDialog`. It holds, in this order:
  - the title "Báo cáo tin này" and one sentence in the header (the consequence: "Quản trị viên sẽ xem xét. Chủ trọ không biết bạn là người báo.");
  - a radio group "Lý do" with the five reasons in this order: `false_info`, `scam`, `unavailable`, `inappropriate`, `other`, each a 44 px row with its label from `texts.ts` (AC-17);
  - a textarea whose label is "Ghi chú (không bắt buộc)" and becomes "Ghi chú" while `other` is chosen, a placeholder with an example, and a live count "n/500" (the only text near the box);
  - the buttons "Gửi báo cáo" and "Hủy".
  Every opening starts empty. No help text sits under a field.
- **AC-4**: Checks before sending (one pure Zod schema in `schemas/report-schema.ts`). `reason` must be chosen ("Hãy chọn một lý do"). `note` is trimmed and may be empty, except for `other` ("Hãy ghi rõ lý do"). It is at most 500 characters counted as Unicode characters (an emoji is one), and holds no NUL character. Nothing is sent while a check fails, because every call counts toward the limit of 10 an hour, even a rejected one. An empty note is left out of the body, so the body has only `reason` and, when there is text, `note`.
- **AC-5**: The send. `POST /listings/<listing.id>/reports` takes the `id` (UUID) of the listing from the server read, never the slug or the code. While it runs, the submit button shows the spinner and "Đang gửi", every input and button is off, the dialog cannot be closed (not by Escape, not by a click outside, not by "Hủy"), and a second press sends nothing.
- **AC-6**: Success (201). The dialog closes, a toast says "Đã gửi báo cáo", the control becomes the line of AC-2 (the open flag is written from the answer with `setQueryData`), focus moves to the line (`tabIndex={-1}`, because the button it came from is gone), and every list entry under `["my-reports", "list"]` is marked out of date. Cancelling returns focus to the button.
- **AC-7**: A duplicate. A 409 `LISTING_REPORT_ALREADY_OPEN` is treated as success: the same result as AC-6 with the toast "Bạn đã báo cáo tin này, đang chờ xử lý". It covers a double press, a second tab and a flag that had not loaded yet.
- **AC-8**: Field errors. A 400 `VALIDATION_FAILED` puts each `errors[].field` message under its field (`reason` or `note`), keeps what was typed, and moves focus to the first one. A message for any other field becomes the form message. A 400 `INVALID_ID` is a bug and shows the form message.
- **AC-9**: The listing is gone, or is the person's own. A 404 `LISTING_NOT_FOUND` closes the dialog, shows the toast "Tin này vừa được ẩn hoặc xóa" and asks the server once (`router.refresh()`, guarded by a ref so it never asks twice), which turns the page into the listing's not found page. A 409 `CANNOT_REPORT_OWN_LISTING` closes the dialog, shows the toast "Bạn không thể báo cáo tin của chính mình" and removes the control for the rest of the visit.
- **AC-10**: Other failures, all inside the dialog with the typed text kept and the send ready again: a 429 shows `RateLimitNotice` with the countdown and keeps "Gửi báo cáo" off until it ends; a 5xx, a timeout or no network shows `FailureNotice` (the support code for a 5xx only); a second 403 `PERMISSION_DENIED` shows "Bạn không có quyền báo cáo tin". A 401 and a 403 `ACCOUNT_LOCKED` are handled by the session layer, as everywhere else.
- **AC-11**: A token from before 2026-11-30 has no `report:*` keys, so the first call answers 403 `PERMISSION_DENIED` although the session already shows the permission. The send, the open read of AC-2 and the list read of AC-13 each call `refreshToken()` (spec 0024, AC-17) after their first 403 `PERMISSION_DENIED` and call once more, unless the caller left meanwhile. At most once per call. A failed refresh throws its own `ApiError`, so the matching state shows (a 429 wait, a 5xx, no network). The first 403 is never shown to the person. The first 403 is answered before the rate limiter and before any write, so the second call can not make a duplicate.
- **AC-12**: The page. `src/app/(account)/account/reports/page.tsx` serves `/account/reports` inside the existing account group (the gate lets every signed in type through) and the public frame. Metadata: title "Báo cáo của tôi", `robots` `noindex` (the path is already under the `/account` rule of `robots.ts`, and it is not in the sitemap). The page exports `instant = false` like the other gated pages. `PageHeader` has the title only. An admin, or a person without `report:read`, sees `ForbiddenState` and no request is made. The account menu (the dropdown and the phone sheet) gets the item "Báo cáo của tôi" (flag icon) in the renter list and in the landlord list, shown with the permission `report:read`, never for an admin.
- **AC-13**: The list. `GET /me/reports?page=&pageSize=20&status=` in the order the API gives (newest first). Status tabs: "Tất cả", "Đang chờ xử lý", "Đã xử lý", "Đã bác bỏ". `status` and `page` live in the address (`?status=open&page=2`). A value the API would refuse acts as not set and is never sent. A tab change drops `page`. The heading shows the count ("n báo cáo", read again by a screen reader when it changes). `ListPagination` keeps the other filter in its links. A page past the last one (total above 0, page above `lastPageOf`) goes to the last page with `router.replace`. A filter change shows the loading skeleton, never the old rows.
- **AC-14**: Rows. From `md` a table, below it cards with the same content. A row shows: the title of the listing (AC-15), the reason label, the sent date (`formatDateTime`, `Asia/Ho_Chi_Minh`), the status badge (same variants as `ReportStatus` of the admin queue) and the button "Xem chi tiết". No note is on a row. `RowDetail` ("Chi tiết báo cáo") shows the reason, the note as text with its line breaks (left out when `note` is `null`), the sent date, the status, and for a closed report the closing date (`updatedAt`). Nothing about an admin is shown, because the API sends none.
- **AC-15**: A listing that is gone. The title is a real link to `listingPath(listing.slug, listing.code)` (the slug exactly as the answer has it). A plain click is caught: the page reads `GET /listings/<code>` (optional token) once for that row. A 200 opens the listing. A 404 `LISTING_NOT_FOUND` keeps the person on the page and the row says "Tin này không còn hiển thị" (`role="status"`, kept until the page reloads). Any other failure opens the listing anyway, so its own page shows its own failure. A click with Ctrl or Command, a middle click, and a browser with JavaScript off follow the link directly. A row never starts a second check while one runs.
- **AC-16**: List states. Loading: a skeleton of rows with the same box height. Empty with no filter: `EmptyState` titled "Bạn chưa báo cáo tin nào", no sentence under it. Empty with a status tab: "Không có báo cáo nào". A network error or a 5xx: `ErrorState` with "Thử lại" (support code for a 5xx only). A 429: `RateLimitNotice` with the countdown and "Thử lại" off until it ends. A 400 (the contract moved): the message and a button "Xem tất cả" that clears the filters. A second 403: `ForbiddenState`. A 401 and a 403 `ACCOUNT_LOCKED`: the session layer.
- **AC-17**: One set of words. `src/features/listing-reports/texts.ts` holds `REASON_LABELS` (the five labels the admin queue already uses: "Thông tin hoặc ảnh sai sự thật", "Nghi lừa đảo", "Phòng đã cho thuê mà tin vẫn hiện", "Nội dung không phù hợp", "Khác"), their display order, and the reporter's `STATUS_LABELS`: `open` "Đang chờ xử lý", `resolved` "Đã xử lý", `dismissed` "Đã bác bỏ". The admin queue imports the reason labels from there and its own copy is deleted. The admin status words ("Đang chờ", "Đã xử lý", "Bác bỏ") stay as they are.
- **AC-18**: Text safety. The note is drawn as text in React (never `dangerouslySetInnerHTML`), with `whitespace-pre-line` and wrapped long words. It appears only in the detail dialog of the reporter's own report. No report data of anyone is in the server HTML of the listing page, and nothing on the listing page shows who reported.
- **AC-19**: Phone first and a clean build. Fine at 320 px with no sideways scroll, and the dialog scrolls inside itself when it is taller than the screen. Controls are `size="lg"` on these public pages, focus rings come from `FOCUS_RING`, only semantic tokens are used, and any new text or control colour pair is added to `PAIRS` in `scripts/check-contrast.mjs` in the same change. `npm run check` and `npm run build` pass, with no hydration warning and no console error on a listing page opened as a guest, a renter, a landlord (own listing and another's) and an admin. No `any`.

## Decision

**Chosen option**: Option 1: a client control with one browser read, a dialog for the send, and a separate private page for "my reports"

The listing page stays one static HTML for everyone. A small client leaf reads who is looking, and only for a signed in renter or landlord who is not the owner does it make one read (`GET /me/reports` for this listing, open only). The report is sent from a dialog, and the person's own reports live on `/account/reports`.

**Design source**: the existing `design.md` and the current UI (the engineer's choice). Lift the patterns of `ReasonDialog` (form dialog with a failure inside it), the contact column of `ListingContact`, the report queue of `src/features/admin-reports/` (`ReportStatusTabs`, `ReportTable`, `ReportCards`, `ReportStatus`) and `RowDetail`. No Figma, and no new section in `/dev/ui` (the engineer's rule from 2026-11-12).

**Implementation skills**: `tanstack-query-best-practices` (`deckardger/tanstack-agent-skills`, `.agents/skills/tanstack-query-best-practices/`) · `react-hook-form` (`pproenca/dot-skills`, `.agents/skills/react-hook-form/`) · `zod` (`pproenca/dot-skills`, `.agents/skills/zod/`) · `tailwind-design-system` (`wshobson/agents`, `.agents/skills/tailwind-design-system/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `next-dev-loop` (`vercel/next.js`, `.agents/skills/next-dev-loop/`)

The Next.js docs in `node_modules/next/dist/docs/` win over these skills where they disagree (project rule in `AGENTS.md`). Read the pages on `useSearchParams` (its Suspense need), `router.refresh` and `router.replace`, and `instant` (the gated pages) before writing code. No new skill or MCP server was searched for, because no new tool is chosen.

**Component inventory**: existing and reused: `Button`, `Dialog`, `RadioGroup`, `Textarea`, `FormField` and `Field`, `FailureNotice`, `RateLimitNotice`, `EmptyState`, `ErrorState`, `ForbiddenState`, `Badge`, `Table`, `RowDetail` with `DetailList` and `DetailItem`, `ListPagination`, `PageHeader`, `Skeleton`, `Spinner`, the `sonner` toast, `useFormFailure`. No shadcn component is added (`radio-group`, `textarea`, `dialog` and `field` are installed). Net new: `ReportControl`, `ReportDialog`, `ReportedLine`, `MyReportsScreen`, `MyReportsTable`, `MyReportCards`, `MyReportStatusTabs` (or the admin `ReportStatusTabs` if it takes its words as props, decided at build), `ReportListingLink`. No image asset is needed; the flag is the lucide `FlagIcon`.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).

## Feature design

**Data model sketch**: the backend owns the data. The frontend holds one shape, the reporter's view of a report, added to `src/lib/api/types.ts` (`ListingReportReason` and `ListingReportStatus` already exist there):

| Type | Fields |
|---|---|
| `ListingReport` (answer of `POST` and each item of `GET /me/reports`) | `id: Uuid`, `reason: ListingReportReason`, `note: string \| null` (raw text), `status: ListingReportStatus`, `listing: { id: Uuid, code: string, slug: string, title: string }`, `createdAt`, `updatedAt` (ISO dates) |
| `Page<ListingReport>` | `items`, `total`, `page`, `pageSize` (the existing `Page<T>`) |
| `SendReportInput` | `reason: ListingReportReason`, `note?: string` (trimmed, 1 to 500 characters, required for `other`) |

There is no reporter, email, resolution or admin field in this view. The only frontend state is the status tab and the page number in the address, the open flag of one listing (a read of the same list with `listingId` and `status=open`, `total` above 0), and the gone rows of AC-15 (component state).

**State transitions**:
- A report as the reporter sees it: `open` becomes `resolved` or `dismissed` when an admin closes it. Both are final, and the reporter can neither withdraw nor edit a report. The frontend only displays this.
- The control on one listing page: `checking` (session loading, or the open read pending) leads to `guest`, `none` or, for a viewer who may report, `ready` or `reported`. `ready` becomes `reported` after a 201 or a 409 `LISTING_REPORT_ALREADY_OPEN`, and `none` after a 409 `CANNOT_REPORT_OWN_LISTING`. `reported` returns to `ready` only on a later page open, after an admin closed the report and the cached flag expired (60 seconds).

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/listings/:id/reports` | POST | `:id` UUID of the listing (req), `reason` (req), `note` (opt, req for `other`) | `ListingReport` (201, `status` `open`) | bearer, `report:create`, not an admin | 400 `INVALID_ID` or `VALIDATION_FAILED`, 401, 403 `PERMISSION_DENIED` or `ACCOUNT_LOCKED`, 404 `LISTING_NOT_FOUND`, 409 `CANNOT_REPORT_OWN_LISTING` or `LISTING_REPORT_ALREADY_OPEN`, 429 (10 an hour per user, every call counts) |
| `/me/reports` | GET | `page`, `pageSize`, `status`, `listingId` (all optional, any other parameter is a 400) | `Page<ListingReport>`, newest first | bearer, `report:read`, not an admin | 400 `VALIDATION_FAILED`, 401, 403 `PERMISSION_DENIED`, 429 (300 a minute per IP, its own bucket) |
| `/listings/:code` | GET | the 8 character code | the listing (only the status matters here) | optional token | 404 `LISTING_NOT_FOUND` (the gone check of AC-15) |
| `/auth/refresh` | POST | none (cookie) | a new access token | cookie | 401, 429 (through `refreshToken()`, AC-11) |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Send | `:id` of the call | `listing.id` of the server read, passed down as a prop (a UUID, checked with `isUuid`); never the slug or the code |
| Send | `reason` | the chosen radio, one of the five codes in `texts.ts` |
| Send | `note` | the textarea, trimmed, left out when empty |
| Show the control | is the viewer the owner | `session.user.id === landlord.id`, with `landlord.id` from the server read (a prop) |
| Show the control | is the viewer an admin | `session.user.accountType` |
| Show the control | may the viewer report | `can(session, "report:create")`, from `session.permissions` (`GET /auth/me`) |
| Show the line | "already reported" | `total` of `GET /me/reports?listingId=<listing.id>&status=open` |
| Guest link | where sign in returns to | the canonical path from the listing answer (prop `path`), through `authHref` |
| Line link | the list address | `MY_REPORTS_PATH` (`/account/reports`) plus `?status=open` |
| 429 wait | seconds to wait | `retryAfterSeconds` of the `ApiError` (`Retry-After`), through `useCountdown` |
| Stale token | the new token | `useSessionActions().refreshToken` |
| My reports | rows, `total`, `page`, `pageSize` | `GET /me/reports` answer |
| My reports | status tab and page | the address (`status`, `page`), parsed to a safe value |
| Row | link to the listing | `listingPath(listing.slug, listing.code)` of the answer |
| Row | "gone" | a 404 `LISTING_NOT_FOUND` from `GET /listings/<code>` on click |
| Row and detail | reason words | `REASON_LABELS` in `texts.ts` (decided in this spec) |
| Row and detail | status words | `STATUS_LABELS` in `texts.ts` (decided in this spec) |
| Row and detail | dates | `formatDateTime` of `createdAt` and `updatedAt` (`Asia/Ho_Chi_Minh`, `src/lib/format.ts`) |
| Page | last page | `lastPageOf(total, pageSize)` from `src/lib/pagination.ts` |

**Key invariants**:
- A person has at most one open report per listing. The backend guarantees it, and the frontend treats a 409 `LISTING_REPORT_ALREADY_OPEN` as the same state, never as an error.
- Nothing about a report is in the server HTML of the listing page. The page reads no cookie, header or token (spec 0010, AC-1).
- The control is a convenience. Hiding it protects nothing: the backend answers 403 to an admin and 409 to the owner whatever the frontend shows.
- Every call to `POST /listings/:id/reports` counts toward 10 an hour, so the form checks first (AC-4) and nothing retries a send by itself except the single refresh retry of AC-11, which the backend answers before it counts.
- `listing.slug` in a report is read from the answer every time and never built by hand.
- The reporter sees no admin field. The page says only what the status says.

**Security model**:
- Who may report: a signed in renter or landlord with `report:create`, who is not the owner of the listing. An admin never reports (403 even with the permission): admins hide a listing directly and read reports in `/admin/reports`.
- Who may read "my reports": the person who sent them, with `report:read`, never an admin. The API returns only the caller's own reports, also for a landlord asking about their own listing (`total` 0).
- The reporter is anonymous to the landlord: no API shows the landlord a report or a count, and the listing page shows no report data.
- The note is raw text typed by a person. It is drawn as text, never as HTML, and shown only to its author. No compliance scope applies (no payment, health or identity data).

**Configuration required**: none (no environment variable, no secret, no package).

**Critical test scenarios**:
- Happy path: a renter opens another landlord's listing, sees the button, picks "Nghi lừa đảo", adds a note, sends, sees the toast and the line, opens `/account/reports` and finds the report with "Đang chờ xử lý", verifies **AC-1**, **AC-3**, **AC-5**, **AC-6**, **AC-13**, **AC-14**.
- Already reported: reload the listing page and the line shows at once (one read, no flash of the button); send again from a second tab and the 409 gives the same line, verifies **AC-2**, **AC-7**.
- Failure case: a note of 501 characters, a missing reason, "Khác" with no note stop before any request; a forced 400 puts the message under the field; a forced 429 shows the countdown with the text kept; a forced 500 keeps the dialog open, verifies **AC-4**, **AC-8**, **AC-10**.
- Listing gone: the listing is hidden by an admin while the dialog is open and the send answers 404, so the page becomes the not found page; in "Báo cáo của tôi" the click on that title says "Tin này không còn hiển thị" and stays, verifies **AC-9**, **AC-15**.
- Stale token: a token with no `report:create` key answers 403 once, the call refreshes and succeeds, the person sees no error; a second 403 shows the permission message or the forbidden page, verifies **AC-11**.
- Auth and permission: a guest sees a link that returns to the listing after sign in; an admin and the owner see nothing and make no report request; an admin who opens `/account/reports` sees the forbidden state with no request, verifies **AC-1**, **AC-12**.
- Phone: the dialog and the list work at 320 px; the listing page has no layout jump for a guest or a renter, verifies **AC-19**.

## Build plan

Order follows the project's Tracer Bullet approach (`AGENTS.md`): the first milestone is one thin, real thread from the listing page through the dialog to a real `POST` and back to the line, then each piece is thickened. Each milestone runs end to end with the demo backend. No migration (no schema is touched).

**M1: the thin thread**
1. [x] Add the `ListingReport` and `SendReportInput` types, `src/features/listing-reports/texts.ts` (the reason labels and the reporter status words), `api/report-api.ts` with `sendReport`, and `access.ts` with `MY_REPORTS_PATH` and the pure `toReportView`, satisfies **AC-1**, **AC-17**.
2. [x] Add `ReportControl` and a first `ReportDialog` (the reason radio and the send, no note yet), wire them into the contact column of `listing-detail.tsx` (the wrapper becomes a `div` around the contact `aside` and the control), and try it as a renter against the demo backend: a real report is created and the control turns into a plain line, satisfies **AC-1**, **AC-3**, **AC-5**, **AC-6**.

**M2: the full send flow**
3. [x] Add `schemas/report-schema.ts` and the note field with its live count and its changing label, satisfies **AC-3**, **AC-4**.
4. [x] Add `retryAfterRefresh` (a small pure helper in `src/lib/api/`, taking the call and `refreshToken`), the open read (`api/report-keys.ts`, `hooks/use-open-report.ts`), the guest link and `ReportedLine` with "Xem báo cáo", satisfies **AC-1**, **AC-2**, **AC-11**.
5. [x] Add every failure path of the dialog (field errors, both 409 codes, 404 with the single `router.refresh`, 429, 5xx, the second 403), the success focus move and the toast, the lock while sending, satisfies **AC-5**, **AC-6**, **AC-7**, **AC-8**, **AC-9**, **AC-10**.

**M3: "Báo cáo của tôi"**
6. [x] Add `getMyReports`, the list key and the address parsing (`status`, `page`), the route `src/app/(account)/account/reports/page.tsx` with the forbidden gate, and the menu item in `ACCOUNT_LINKS` for renter and landlord, satisfies **AC-11**, **AC-12**, **AC-13**.
7. [x] Add the table, the cards, the status tabs, the pagination, the `RowDetail`, the loading, empty and failure states, satisfies **AC-13**, **AC-14**, **AC-16**, **AC-18**.
8. [x] Add `ReportListingLink` with the check on click and the row notice, satisfies **AC-15**.

**M4: finish**
9. [x] Make the admin queue import the reason labels from `texts.ts` and delete its copy, add any new colour pair to `scripts/check-contrast.mjs`, check 320 px, 390 px and 1280 px, run `npm run check` and `npm run build`, and open the listing page as a guest, a renter, a landlord and an admin for hydration warnings, satisfies **AC-17**, **AC-19**.

## Consequences

**Positive**:
- A reporter can raise a problem in two taps and later see what happened, and the "already reported" line stops duplicate reports before they cost a rate limit call.
- The listing page keeps one static HTML for everyone, so the shared 300 reads a minute of the server are untouched.
- The reason labels have one home, which ends the drift between the report dialog and the admin queue.
- The refresh and retry helper is reusable by any later screen that meets a token from before a permission was added.

**Negative / tradeoffs**:
- Every signed in renter and landlord who is not the owner makes one extra authenticated read each time a listing page opens (from the `GET /me/reports` bucket of 300 a minute per IP, a separate count), even though most never report.
- The control appears only after the browser knows who is looking, so it starts as a 44 px skeleton. An admin and an owner see that box vanish, a small layout jump at the bottom of the contact column.
- The "already reported" flag can be up to 60 seconds old. A report that an admin closed in that time still shows the line until it expires or the page reloads.
- A report can not be withdrawn or edited, and the reporter never learns the admin's reason, only the status. That is the contract, and the page can not do better.
- The "check first" click of AC-15 costs one read from the shared 300 a minute per IP (a read by the browser, so it counts against the person's own address, not the server's).
- The `refreshToken` retry is written once more for three calls, while `getLandlordStats` (spec 0024) keeps its own inline copy.

**Neutral**:
- A new folder `src/features/listing-reports/` (`api`, `components`, `hooks`, `schemas`, plus pure files), one new route, one new menu item for two account types, and one edit to `listing-detail.tsx` and to the admin reports text file.
- The demo seed has no reports, so testing creates them through the API. A reporter can not delete them, and only an admin can close them.
- Spec 0010 (the listing page) and `src/features/admin-reports/AGENTS.md` get a short note after this ships (the job of `/sync`).

## Follow-up

- [ ] `/scope` should move the row of #41 to the ready to build shape and link this spec (done in the final step of this run).
- [ ] After the build, `/sync` should add `src/features/listing-reports/AGENTS.md`, update the line in `src/features/admin-reports/AGENTS.md` about the shared reason labels, and note `retryAfterRefresh` in `src/lib/AGENTS.md`.
- [ ] Optional cleanup: move `getLandlordStats` (spec 0024) onto `retryAfterRefresh`. Not needed for #41.
- [ ] Decide at build whether `ReportStatusTabs` of the admin queue can take its tab words as props, so a second copy is not needed.
- [ ] Not verified at design time and left for `/check verify`: a token from before 2026-11-30 against the real backend (AC-11 needs an old token or a wrapper that forces the first 403), and a screen reader pass of the dialog.
