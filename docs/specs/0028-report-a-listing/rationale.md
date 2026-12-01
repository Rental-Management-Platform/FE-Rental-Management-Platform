# 0028. Report a listing: rationale

The reasoning behind [index.md](index.md). The build does not read this file.

## Context

Backend section 6.44 gives a person two calls to deal with a bad listing: one to send a report and one to read their own reports. The admin side (scope #42, `/admin/reports`) is already built, so reports can be closed once they exist, but no screen can create one. Until this feature ships, the queue stays empty.

The listing page is read on the server as a guest, with no token, and every visitor gets the same HTML (spec 0010). Whether to show the button, and whether this person already reported this listing, depends on who is looking, so both must be found out in the browser, where the access token lives in memory only. The page must not get slower or jump when that answer arrives, and a guest must still be able to press the button.

The send is expensive in one way: every call counts toward 10 an hour, even a call the backend rejects, and a person who already has an open report for a listing gets a 409. A report can not be withdrawn, so a wrong click has a lasting cost. Admins never report, and the owner of a listing can not report their own.

Two more facts shape the work. Permissions in the session come from `GET /auth/me`, but the access token carries its own copy, and a token issued before 2026-11-30 has no `report:*` keys, so a person can look entitled and still get a 403 on the first call (the same problem spec 0024 solved for statistics). The reporter sees a very small slice of what happens afterwards: a status and nothing about the admin or the reason for the decision.

## Options considered

### Option 1: A client control with one browser read, a dialog, and a private page

The listing page gets a small client leaf under the contact card. For a signed in renter or landlord who is not the owner it reads `GET /me/reports` for this listing (open only), shows the button or the line "Đã báo cáo, đang chờ xử lý", and opens a dialog to send. The person's reports live on `/account/reports`.

**Pros**:
- The server HTML stays the same for everyone, so the page is unchanged for search engines and for the shared server read budget.
- The line is there when the page opens, so the person does not press a button that will only answer 409.
- It follows the contract's own advice (section 6.44, "Dựng màn hình báo cáo") and the done when of #41.
- The dialog keeps the person on the listing they are reporting.

**Cons**:
- One extra authenticated read per page open for each eligible signed in viewer, most of whom never report.
- The control starts as a skeleton and appears after the browser knows who is looking.

### Option 2: The same control with no read, relying on the 409

The button always shows to an eligible viewer. A second report answers 409 `LISTING_REPORT_ALREADY_OPEN`, and only then does the control turn into the line.

**Pros**:
- No extra read on any page open. The simplest build.
- No skeleton and no flag that can be out of date.

**Cons**:
- A person who already reported sees an active button and spends a call (and a use of the 10 an hour) to learn it.
- The line appears only after a click, so the page does not say what the person did last week. This misses the done when of #41.

### Option 3: A full page form at its own address

"Báo cáo tin" links to a page such as `/bao-cao/<code>` that holds the form, with the same read to find an open report.

**Pros**:
- A form on a page is easy to link to and to test, and it has more room on a phone.
- No dialog to manage (focus, scroll, no close while sending).

**Cons**:
- The person leaves the listing they are looking at, and has to go back.
- It adds a route that needs its own gate, metadata and not found handling, for a form of two fields.
- The listing page still needs the same read for the line, so it saves nothing on the read.

## Rationale

Option 1 is the only one that meets the contract and the done when without touching the static listing page. Option 2 saves a read but turns the line into something a person finds out by wasting a counted call, which is worse in a limit of 10 an hour that counts every call. Option 3 moves the same work to a new route and takes the person away from the listing.

The extra read is cheap for what it buys. `GET /me/reports` has its own bucket (300 a minute per IP, not shared with the listing reads), the read runs only for a viewer who may report, and a guest, an admin and an owner make none. The skeleton is a fixed 44 px box, so a guest and a renter see no jump. Only an admin and an owner see the box vanish, at the bottom of the contact column where little sits below it on a large screen.

The engineer's choices in the interview, with the runner up each time:
- **Under the contact card** (not the title row, not the page end). The long status line has room at every width, and the title row stays uncrowded at 320 px next to the heart. Runner up: the title row.
- **One page `/account/reports`** (not two pages, not a section of `/account`). One component serves both account types in the public frame the `(account)` group already provides. Runner up: two routes sharing a component.
- **The note only in "Xem chi tiết"** (not on the row). It follows the rule of 2026-11-20 and keeps rows one height. Runner up: the note cut to two lines on the row.
- **Check first on click** for a listing that may be gone (not a plain link). It gives the exact words of the done when and keeps the person on the page. It costs one read per click, and a view of the listing is counted once per viewer in 30 minutes anyway, so the real open does not count twice. Runner up: a plain link to the listing's not found page.
- **A radio group** for the five reasons (not a select). Five fixed choices fit in view, one tap each. Runner up: a select.
- **Close, toast, line replaces the button.** Fewer steps and a clear result. Runner up: a thank you state inside the dialog.
- **A line with a link "Xem báo cáo"**, so the person reaches their report in one tap. Runner up: a plain line.
- **Reporter status words** "Đang chờ xử lý", "Đã xử lý", "Đã bác bỏ", the wording the contract suggests, written for the person who reported. They differ a little from the admin queue, which is fine because the audience differs. Runner up: the admin words.
- **Fail open** when the open read fails: the button shows and the 409 is the safety net. A side read must not block a real report, and an outage must not put an error on every listing page. Runner up: an inline error with "Thử lại".
- **A 404 on send closes the dialog and refreshes the page once**, as the room reviews block does, so a dead listing does not stay on screen. Runner up: stay in the dialog.
- **Refresh once and retry on the first 403**, as #39 does. The people who tested before the deploy are exactly the ones who would hit it. Runner up: no special handling.

The calls made here on the engineer's behalf, with a one line why and the runner up:
- **`ReportDialog` is built like `ReasonDialog`** (React Hook Form, Zod, `useFormFailure`, `FailureNotice`, no close while sending), because that dialog already solved field errors, the 429 countdown and the kept text. Runner up: reuse `ReasonDialog` itself, which does not fit because it holds one required text and no choice.
- **The reason labels move to `src/features/listing-reports/texts.ts`**, because `src/features/admin-reports/AGENTS.md` already asks for a shared place when #41 is built. Runner up: a copy in each feature, which drifts.
- **A small `retryAfterRefresh(call, refreshToken)` helper in `src/lib/api/`**, because three calls need the same retry and the `getLandlordStats` copy is inline. Runner up: write the `try` and `catch` three times.
- **The open read has `retry: false` and `staleTime` 60 seconds with no refetch on focus.** The read fails open, so a quick answer beats a long skeleton while retries run, and 60 seconds lets a closed report free the button soon. Runner up: the project default retry, which keeps the skeleton for seconds during an outage.
- **The send is a `useMutation` with no automatic retry**, because every call counts toward the limit. The only second call is the refresh retry of AC-11, which the backend answers before it counts.
- **The open read sends only `listingId` and `status`**, with no `pageSize`, because only `total` matters and the default is safe. Runner up: `pageSize=1`.
- **The wrapper of the contact column becomes a `div` holding the contact `aside` and the control**, so the landmark labelled "Liên hệ chủ trọ" does not also hold a report button. Runner up: put the control inside the existing `aside`.
- **`status` and `page` live in the address** and a value the API would refuse acts as not set, the same rule as the admin queue, so a link can be shared and the back button works. A filter change shows the skeleton so no old rows sit under a new tab.
- **A table from `md` and cards below it**, the pattern of the admin report queue, so the same rows work on a phone. Runner up: cards only.
- **The gone check reads with the token as optional**, so a signed in person is counted by account and a guest by address, the same way the listing page counts them. Runner up: no token.
- **No paragraph on the new page.** The title, the tabs and the rows only, as the no guidance text rule asks. The one sentence in the dialog header states a consequence (who sees the report), which the rule keeps.
- **The report data is never in the server HTML**, and the `/account/reports` path is already closed by the `/account` rule of `robots.ts`, so no change to `robots.ts` is needed.
