# 0029. Notifications: rationale

The decision record of [spec 0029](index.md). The build does not read this file.

## Context

The backend now writes an in app notification for six events: an admin hides a listing, a landlord buys a plan, someone follows a landlord, someone reviews a landlord or a room, and someone reports a listing (contract section 6.46, live since 2026-12-01). Each one is written in the same transaction as the event, so none is lost and none is doubled. Today nothing in the frontend reads them. A landlord whose listing was hidden, and an admin with a new report to close, only find out by opening the right screen.

The contract fixes the shape of the answer: a count to ask for again (the contract itself suggests every 30 seconds), a paged list with an `unread` filter, one call to mark a notification read, one to mark all read, and a switch per type. There is no push, no email and no delete. Only a landlord and an admin have notifications. A renter gets 403 on all six calls.

Three facts shape the design. The frontend already has a header indicator that asks again (the chat indicator, with shared rules for a hidden tab and a 429). The notification points at things with only an id: a listing, a landlord, a report and an order, and the destination pages exist for the first three but not for one order (admin has no page for one order and the API does not let an admin read another person's order). And the engineer's standing rules apply: no guidance text on pages, Vietnamese only, phone first at 320 px, and the server HTML never holds anything private.

The prerequisites exist: the report queue and the report page of #42 (the destination of `listing_report`), the admin order list of #25, and `retryAfterRefresh` of #41 for a token older than the permission.

## Options considered

### Option 1: A bell that is a link, and one private page with three tabs

The bell shows the count and links to `/account/notifications`, a page in the account group with the tabs all, unread and settings. A click on a row marks it read and opens its destination.

**Pros**:
- Matches `ChatIndicator`, so the bell, its polling and its place in both headers are mostly reuse.
- Works the same on a phone, with no popover to keep focus and a screen reader right inside a header.
- One page for both account types, and the switches live next to the list they control.

**Cons**:
- No quick look: reading a notification means leaving the page you are on.
- A person who only wants to glance has to load a full page.

### Option 2: A dropdown from the bell plus the full page

The bell opens a box with the ten newest notifications and a link "Xem tất cả" to the same page as Option 1.

**Pros**:
- The usual shape of a bell: read in place, without leaving the page.
- The common case (look, click one) is one fewer navigation.

**Cons**:
- A second list UI to build, with its own focus, escape and outside click rules, and a live count that changes under the person's hands.
- At 320 px a box that holds ten rows of free text is a sheet in disguise, so it needs its own phone design.
- The count, the box and the page all need to stay in step after a mark.

### Option 3: Two pages, one in each work area frame

`/landlord/notifications` and `/admin/notifications`, each inside the side menu frame of its area.

**Pros**:
- Keeps the person inside the frame they were in, with the side menu.

**Cons**:
- Two routes, two menu entries and two gates to keep the same, for a page that is identical for both.
- A landlord on the public pages would still need a way into it, so it does not remove the need for a public entrance.

## Rationale

Option 1 is the smallest thing that does the whole job. The polled count, the stop rules and the place beside the chat icon already exist as a pattern in spec 0012, so the bell is mostly assembly, and the unread number is the thing a person actually wants from a bell. A dropdown (Option 2) adds a whole second list with its own rules for focus and phone width, to save one navigation, and the engineer chose the page only. Option 3 duplicates a page that has no reason to differ between a landlord and an admin, and the account group already holds a private page for every signed in type (it is where `/account/reports` lives).

The three tabs in one row (all, unread, settings) keep the page one zone and one row of links on a phone, and the switches sit with the list they change. The settings save at once because there are at most four switches for a landlord and two for an admin, so a save button and a leave warning would cost more than they protect. The consequence of turning one off ("only new ones stop") is shown as the result of the action, in a toast, because the engineer's rule forbids standing explanation text on a page but keeps the consequence of an action.

Opening a row marks it read and navigates at once, without waiting for the write. The read call is safe to repeat and its failure costs only a number, so it must not hold up a click. The destination page already says "not found" for a listing, a profile or a report that was deleted, so the row does not check first (a check would need three different reads and spend the read limit for a case that is rare). The `order` notification opens the whole order list because there is nothing better to point at: admin cannot read one order and has no page for it.

For the poll, the shared chat rules already do what the engineer picked: a hidden tab does not ask, a 429 waits the named time, and other errors keep the rhythm (the doubling is capped at 30 seconds, which is the base rhythm here). Only the second 403 is new: it stops the poll and removes the bell, because a person without the permission should not keep asking every 30 seconds.

The engineer's choices are all the recommended ones: the bell beside the chat icon in both frames, a page and not a dropdown, `/account/notifications` as one shared address, `/admin/orders` for an order, switches as a tab of the page, the whole body on the row, the destination page telling "not found" itself, no confirmation for "mark all read", three tabs in one row, a save on every flip, pause on error, and a quiet reread of the list when the number goes up.
