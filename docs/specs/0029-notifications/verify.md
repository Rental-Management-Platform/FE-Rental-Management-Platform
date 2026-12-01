# Verify: notifications · spec 0029 · updated 2026-12-02

_Steps derived from spec 0029 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [ ] As a guest, open `/` and `/account/notifications` → no bell in the header, no request to `/me/notifications`, and the second address goes to `/login?next=%2Faccount%2Fnotifications` → AC-1, AC-5
- [ ] As a renter, open `/` and `/account/notifications` → no bell, no request to `/me/notifications`, and the page shows the forbidden state → AC-1, AC-5
- [ ] As a landlord with unread notifications, open `/landlord` and then `/` → the bell sits between the chat icon and the account menu in both headers, its name reads "Thông báo, N chưa đọc", nothing is drawn at 0, and "99+" shows above 99 → AC-1, AC-2
- [ ] Compare the number on the bell with `total` of `GET /me/notifications?unread=true` (value source: `count` of `unread-count`) → the two are equal at the same moment → AC-2
- [ ] Leave the page open for 90 seconds, then hide the tab for 60 seconds and show it again → one count request about every 30 seconds, none while hidden, one at once when shown → AC-2
- [ ] Open `/account/notifications?unread=true`, `?tab=settings`, `?unread=abc`, `?tab=other` and `?page=999` → the first two pick their tab, the next two act as not set and send no `unread`, and the last goes to the last page with `router.replace` (value source: `lastPageOf(total, 20)`) → AC-5, AC-6
- [ ] Switch between the three tabs → each is a real link, the current one has `aria-current`, `page` is dropped, and a tab change shows the skeleton and never the old rows → AC-5, AC-6
- [ ] Click an unread `listing_hidden` row → the edit page of that listing opens at once, the bell is one lower, and the row is read when you come back → AC-8, AC-9
- [ ] Click a read row → no `PATCH` is sent and the bell does not drop (value source: the cached count minus 1 only when the cached row was unread) → AC-9
- [ ] Open an unread row with Ctrl or Command and with a middle click → the `PATCH` is sent each time → AC-9
- [ ] Click an unread `new_follower` row (no target) → you stay on the page and the row turns read → AC-8, AC-9
- [ ] Force the `PATCH` to fail (route abort) and click an unread row → the row stays unread and the toast "Chưa đánh dấu được đã đọc" shows, with no retry → AC-9
- [ ] Press "Đánh dấu tất cả đã đọc" → it is off while it runs, the toast number equals `updated` of the answer, every row reads as read, and the bell is empty; with 0 unread the button is off with a hidden reason → AC-10
- [ ] Open the page, then make a new notification for the same person (hide one of their listings as an admin) → within 30 seconds the list reads again by itself, with no toast and no scroll jump → AC-11
- [ ] Open the settings tab → one switch per item of `GET /me/notification-preferences`, named by the server `label`, in the server order (four for a landlord, two for an admin) → AC-12
- [ ] Turn one switch off → `PATCH` body is exactly `{ "items": [{ "type": "<type>", "enabled": false }] }`, the toast says only new ones are turned off, and turning it on shows "Đã bật “{label}”" → AC-12
- [ ] Force the `PATCH` of a switch to fail → the switch goes back and the toast "Chưa lưu được, hãy thử lại" shows → AC-12
- [ ] Force a 500, a 429 and a 400 on `GET /me/notifications` → the error state with "Thử lại", the countdown with the button off until it ends, and the message with "Xem tất cả" → AC-13
- [ ] Open the empty tabs of a person with no notifications and of one with none unread → "Chưa có thông báo nào" and "Không có thông báo chưa đọc", with no sentence under them → AC-13
- [ ] Hide a listing with a title or reason that holds `<b>x</b>` and a line break, then open the page → the tags show as plain text and the line break is kept → AC-14
- [ ] As an admin, open a `listing_reported` row and an `order_paid` row → they go to `/admin/reports/<id>` and `/admin/orders` → AC-8
- [ ] Open a notification whose listing or report was deleted → the destination page says it is gone and the row counts as read → AC-8
- [ ] Force a 429 with `Retry-After` on the count request → the bell keeps its number, shows no error, and asks again only after the named time → AC-3
- [ ] Force a 403 `PERMISSION_DENIED` on every count request → the first 403 renews the token once, the second removes the bell, and no more count requests follow in the visit → AC-3, AC-4
- [ ] Use a token from before 2026-12-01 (or force only the first 403) on the list and the preferences → each call renews once and succeeds with no message → AC-4
- [ ] Open the account menu as a landlord and as an admin, in the dropdown and in the phone sheet → "Thông báo" is there and opens the page; as a renter it is not → AC-15
- [ ] Set the window to 320, 390 and 1280 px wide on the public header (brand, chat icon, bell, menu button) and on the page → everything fits and `scrollWidth` equals `clientWidth` → AC-16
- [ ] Open `/`, a listing page, `/landlord`, `/admin` and `/account/notifications` as a guest, a renter, a landlord and an admin → no hydration warning and no console error → AC-16

## Commands

- [ ] `npm run check` → passes → AC-16
- [ ] `npm run build` (with `NODE_ENV`, `NEXT_RUNTIME` and `NEXT_PRIVATE_START_TIME` unset) → passes, and `/account/notifications` is listed → AC-16
- [ ] Search `src/features/notifications` for Vietnamese letters outside `texts.ts` → no sentence is found → AC-17
- [ ] Search `src/features/notifications` for `dangerouslySetInnerHTML` and `any` → none → AC-14, AC-16

## Acceptance criteria coverage

- AC-1 … covered by the guest, renter and landlord bell steps · AC-2 … the number, the compare and the 90 second step · AC-3 … the 429 and second 403 steps · AC-4 … the stale token step · AC-5 … the address and tab steps · AC-6 … the address, tab and empty steps · AC-7 … the row steps and the time shown in `Asia/Ho_Chi_Minh` · AC-8 … the open row, admin target and deleted target steps · AC-9 … the mark one steps · AC-10 … the mark all step · AC-11 … the new notification step · AC-12 … the three settings steps · AC-13 … the forced failure and empty steps · AC-14 … the `<b>` step and the search · AC-15 … the account menu step · AC-16 … the width, hydration and command steps · AC-17 … the search outside `texts.ts`
