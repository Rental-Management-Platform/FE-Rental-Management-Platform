# 0029. Notifications

**Date**: 2026-12-02
**Status**: In Progress

## Summary

A landlord or an admin sees a bell next to the chat icon, in the public header and in the top bar of the work area. The number on it is the count of unread notifications, asked for again every 30 seconds, and it pauses on a hidden tab and when the server asks us to wait. The bell is a link to a new private page, `/account/notifications`, with three tabs (all, unread, settings). Clicking a notification marks it read and opens the page it points to, "Đánh dấu tất cả đã đọc" clears the number, and each type of notification can be switched on or off. No new package, table or environment variable is needed.

## Requirements

Seeded from scope item #44 and refined with the engineer. Contract with the backend: `docs/guild/api-for-frontend.md` section 6.46 (the six `/me/notifications` calls), section 3 (rate limits), and the permission rows for `notification:read` and `notification:update`. Patterns to follow: `ChatIndicator` and `usePollRules` of spec 0012 (an indicator in both headers that asks again), spec 0028 (`retryAfterRefresh`, an account page behind the gate, link tabs, the forbidden state), and the report queue of `src/features/admin-reports/` (the destination of a `listing_report` notification).

**User stories**:
- As a landlord, I want a number on a bell so that I see at once that an admin hid my listing, someone followed me or someone reviewed me or my room.
- As an admin, I want the same bell so that I see a new report on a listing or a landlord who bought a plan.
- As a landlord or an admin, I want one click on a notification to open the thing it is about and to count it as read.
- As a landlord or an admin, I want to turn each type off, knowing that it only stops new ones.
- As a renter, I do not want a bell that has nothing behind it.

**Acceptance criteria** (the contract; each is checkable on its own):
- **AC-1**: Who sees the bell, and where. `NotificationBell` (client) sits in the right hand group of the public header and of the top bar of the work area, between the chat icon and the account menu, so the two icons stay together. One pure function, `mayUseNotifications(session)`, is true for a signed in person whose `accountType` is not `tenant` and who has `notification:read`. For a guest, a renter, a person without the key, and while the session is `loading`, the bell draws nothing and makes no request, so the server HTML holds no bell.
- **AC-2**: The number. One read of `GET /me/notifications/unread-count` (`count`) when the bell mounts, then again every 30 seconds (`NOTIFICATION_POLL_MS`), under the shared rules of `usePollRules` (spec 0012): a hidden tab does not ask and asks at once when shown. Key `["notifications", "count"]`. The bell is a link to `/account/notifications` (a 44 px icon button on the public header, 40 px in the work area bar). Nothing is drawn on it at 0, the count otherwise, "99+" above 99. Its accessible name is "Thông báo" at 0 and "Thông báo, N chưa đọc" above 0. There is no live region, because the number changes by itself.
- **AC-3**: When asking stops. A 429 waits the `Retry-After` the server named and then asks again, with the old number kept and no error shown. A 5xx or no network keeps the old number and the 30 second rhythm. A second 403 `PERMISSION_DENIED` (after the one renewal of AC-4) stops asking for the rest of the visit and removes the bell. A 401 and a 403 `ACCOUNT_LOCKED` belong to the session layer.
- **AC-4**: A token from before 2026-12-01 has no `notification:*` keys, so the first call answers 403 `PERMISSION_DENIED` although the session already shows the permission. All six calls go through `retryAfterRefresh` (spec 0028): the first 403 renews the token once and calls again, at most once per call. It is safe for the three writes, because the 403 is answered before anything is written and each write is safe to repeat. A failed renewal throws its own `ApiError`, so the matching state shows.
- **AC-5**: The page. `src/app/(account)/account/notifications/page.tsx` serves `/account/notifications` inside the account group and the public frame. Title "Thông báo", `robots` `noindex` (the path is under the `/account` rule of `robots.ts`, and it is not in the sitemap). It exports `instant = false` and keeps its client screen inside `<Suspense>` (it reads `useSearchParams`). `PageHeader` has the title only. A renter, or a person without `notification:read`, sees `ForbiddenState` and no request is made. One row of three real links above the zone: "Tất cả" (`/account/notifications`), "Chưa đọc" (`?unread=true`) and "Cài đặt" (`?tab=settings`). `tab` counts only when it is exactly `settings`, `unread` only when it is exactly `true`, anything else acts as not set and is never sent, and `tab=settings` wins over `unread`. A tab change drops `page`.
- **AC-6**: The list. `GET /me/notifications?page=&pageSize=20&unread=true` in the order the API gives (newest first). The heading of the zone shows the count ("n thông báo", read again by a screen reader when it changes). `ListPagination` (size `lg`) keeps the tab in its links. A page past the last one (total above 0, page above `lastPageOf`) goes to the last page with `router.replace`. A tab or filter change shows the loading skeleton, never the old rows. Keys: `["notifications", "list", { unread, page, pageSize }]`.
- **AC-7**: A row shows, in this order: a mark for unread (a dot with a hidden "Chưa đọc" text, never colour alone), the `title`, the full `body`, and the time (`formatDateTime`, `Asia/Ho_Chi_Minh`). A read row is quieter. The row is one control: a link when it has a page (AC-8), a button when `target` is `null`. The body is not cut and has no "Xem chi tiết": it is the message itself.
- **AC-8**: Where a row goes. From `toNotificationHref(target)`: `listing` opens `/landlord/listings/<id>/edit`, `landlord` opens `/chu-tro/<id>`, `listing_report` opens `/admin/reports/<id>`, `order` opens `/admin/orders` (admin has no page for one order and the API does not let an admin read a landlord's order). `null`, a kind this build does not know, and an `id` that is not a UUID give no address. The page opens at once and does not wait for the write of AC-9. A listing, report or profile that was deleted is told by its own page ("Không tìm thấy tin" and so on), and the row still counts as read.
- **AC-9**: Marking one read. Opening an unread row sends `PATCH /me/notifications/:id/read` (a read row sends nothing, and a person without `notification:update` sends nothing and still opens the page). A plain click, a Ctrl or Command click and a middle click all send it. On the 200, the row in every cached list takes the answer (`isRead`, `readAt`), the cached count drops by 1 once (only when the cached row was unread), and the count is read again in the background. A `null` target row stays on the page. A failure keeps the row unread and shows the toast "Chưa đánh dấu được đã đọc". Nothing retries by itself.
- **AC-10**: Marking all read. The button "Đánh dấu tất cả đã đọc" sits in the heading row of the list zone (not on the settings tab) and asks no confirmation. It sends `POST /me/notifications/read-all` (the answer is 200). While it runs it is off, and it is also off while the known count is 0 (with a hidden sentence for the reason). On the answer `{ updated }`: every cached list marks all its rows read, the cached count becomes 0, and a toast says "Đã đánh dấu {updated} thông báo là đã đọc" (or "Không có thông báo chưa đọc" for 0). A person without `notification:update` does not get the button.
- **AC-11**: A new notification while the page is open. When the polled count goes up, the cached lists are marked out of date once, so the visible list reads again by itself: no toast, no sound, no jump of the scroll position. A hidden tab asks for nothing.
- **AC-12**: The settings tab. `GET /me/notification-preferences` gives `items` of `{ type, label, enabled }` in the server's order. One switch per item, named by the server `label`, and only the types that came back get a switch. A switch saves at once: `PATCH /me/notification-preferences` with the one flipped item, `{ items: [{ type, enabled }] }`. That switch is off while it saves, the answer (the whole set) replaces the cache and the preferences are read again afterwards, and a failure puts the switch back and shows the toast "Chưa lưu được, hãy thử lại". Turning one off shows the toast "Đã tắt “{label}”. Chỉ thông báo mới bị tắt, những thông báo đã có vẫn còn." and turning one on shows "Đã bật “{label}”". `items: []` shows an `EmptyState` titled "Không có loại thông báo nào". A person without `notification:update` sees the switches off, each with a hidden reason. Key `["notifications", "preferences"]`.
- **AC-13**: States, for the list and for the settings. Loading: a skeleton of rows with the same box height. Empty: `EmptyState` titled "Chưa có thông báo nào" (all) or "Không có thông báo chưa đọc" (unread tab), with no sentence under it. A network error or a 5xx: `ErrorState` with "Thử lại" (the support code for a 5xx only). A 429: `RateLimitNotice` with the countdown and "Thử lại" off until it ends. A 400 (the contract moved): the message and a button "Xem tất cả" that clears the filters. A second 403: `ForbiddenState`. A write that fails with a 429 says so in its toast and does not retry.
- **AC-14**: Text safety. `title`, `body` and `label` are raw text from the backend (a listing title or an admin's reason can hold `<b>` or `<script>`). They are drawn as text in React, never with `dangerouslySetInnerHTML`, with `whitespace-pre-line` and wrapped long words. `target.id` is used to build an address only after `isUuid`.
- **AC-15**: Other entrances. The account menu (the dropdown and the phone sheet) gets the item "Thông báo" (bell icon) for a landlord and for an admin, shown with `notification:read`, never for a renter.
- **AC-16**: Phone first and a clean build. Fine at 320 px with no sideways scroll, including the public header with the brand, the chat icon, the bell and the menu button. Controls are `size="lg"` on the public frame, focus rings come from `FOCUS_RING`, only semantic tokens are used, and any new text or control colour pair is added to `PAIRS` in `scripts/check-contrast.mjs` in the same change. `npm run check` and `npm run build` pass, with no hydration warning and no console error on `/`, a listing page, `/landlord`, `/admin` and `/account/notifications` opened as a guest, a renter, a landlord and an admin. No `any`.
- **AC-17**: One set of words. `src/features/notifications/texts.ts` holds every Vietnamese sentence of this feature (tab names, states, toasts, names of controls).

## Decision

**Chosen option**: Option 1: a bell that is a link with a polled number, one private page with three tabs, and one small feature folder

The bell shows the count and nothing else, and everything a person does with notifications happens on one page in the account group. The page is the same for a landlord and an admin, because the server already decides which notifications and which switches each of them has.

**Design source**: the existing `design.md` and the current UI (the engineer's standing rule, no Figma and no new section in `/dev/ui`). Lift the pattern of `ChatIndicator` for the bell, the link tabs and the zone of `src/features/listing-reports/` (spec 0028) for the page, and the read state rules of `src/features/admin-reports/`.

**Implementation skills**: `tanstack-query-best-practices` (`deckardger/tanstack-agent-skills`, `.agents/skills/tanstack-query-best-practices/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `tailwind-design-system` (`wshobson/agents`, `.agents/skills/tailwind-design-system/`) · `next-dev-loop` (`vercel/next.js`, `.agents/skills/next-dev-loop/`)

The Next.js docs in `node_modules/next/dist/docs/` win over these skills where they disagree (project rule in `AGENTS.md`). Read the pages on `useSearchParams` (its Suspense need), `router.replace` and `instant` before writing code. No new skill or MCP server was searched for, because no new tool is chosen.

**Component inventory**: existing and reused: `Button` (icon sizes), `Link`, `Switch`, `Card`, `PageHeader`, `ListPagination`, `EmptyState`, `ErrorState`, `ForbiddenState`, `RateLimitNotice`, `LoadingState`, `Skeleton`, `Spinner`, the `sonner` toast, `ListFailure` of `src/features/admin-catalog/`, `usePollRules` and `poll.ts` of `src/features/chat/` (imported where they are), `retryAfterRefresh` and `isUuid`. No shadcn component is added (`switch` is installed). Net new: `NotificationBell` with `NotificationBellView`, `NotificationsScreen`, `NotificationTabs`, `NotificationList`, `NotificationRow`, `MarkAllReadButton`, `PreferencesPanel`. The icon is the lucide `BellIcon`.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).

## Feature design

**Data model sketch**: the backend owns the data. The frontend holds these shapes, added to `src/lib/api/types.ts` (the contract appendix B), plus the two error codes `NOTIFICATION_NOT_FOUND` and `NOTIFICATION_TYPE_NOT_APPLICABLE` in `ERROR_CODES`:

| Type | Fields |
|---|---|
| `NotificationType` | `listing_hidden` · `new_follower` · `new_review` · `new_listing_review` · `listing_reported` · `order_paid` |
| `NotificationTargetKind` | `listing` · `landlord` · `listing_report` · `order` |
| `AppNotification` (an item of the list, and the answer of the read call) | `id: Uuid`, `type`, `title: string`, `body: string` (raw text), `target: { kind, id: Uuid } \| null`, `isRead: boolean`, `readAt: IsoDateTime \| null`, `createdAt: IsoDateTime` |
| `Page<AppNotification>` | the existing `Page<T>` |
| `UnreadCount` | `count: number` |
| `MarkAllReadResult` | `updated: number` |
| `NotificationPreference` | `type`, `label: string`, `enabled: boolean` |
| `NotificationPreferences` (the answer of `GET` and `PATCH`) | `items: NotificationPreference[]` |
| `NotificationPreferencesPatch` | `items: { type, enabled }[]` (1 to 6 items) |

There is no `data`, `recipientId`, follower, reporter or email field. The only frontend state is the tab, `unread` and `page` in the address, the cached count, the cached lists and the cached switches.

**State transitions**:
- A notification: `unread` becomes `read` (final, there is no way back). The frontend only displays and triggers this.
- The poll of the bell: `running` becomes `paused` while the tab is hidden (back to `running` when shown, at once) and while a 429 wait runs (back to `running` when it ends). A second 403 makes it `stopped` for the visit and removes the bell.
- A switch: `idle` becomes `saving` on a flip, then `idle` again with the answer, or `idle` with the old value after a failure.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/me/notifications/unread-count` | GET | none | `{ count }` | bearer, `notification:read` | 401, 403 `PERMISSION_DENIED`, 429 (120 a minute) |
| `/me/notifications` | GET | `page`, `pageSize` (1 to 50), `unread` (only `true`) | `Page<AppNotification>`, newest first | bearer, `notification:read` | 400 `VALIDATION_FAILED` (any other value or parameter), 401, 403, 429 (120 a minute, its own bucket) |
| `/me/notifications/:id/read` | PATCH | `:id` UUID | `AppNotification` with `isRead: true` (200, a repeat keeps `readAt`) | bearer, `notification:update` | 400 `INVALID_ID`, 404 `NOTIFICATION_NOT_FOUND` (also for another person's), 401, 403 `PERMISSION_DENIED` or `ACCOUNT_LOCKED`, 429 (60 a minute) |
| `/me/notifications/read-all` | POST | none | `{ updated }` (200, not 201) | bearer, `notification:update` | 401, 403, 429 (60 a minute) |
| `/me/notification-preferences` | GET | none | `{ items }` in the server's order | bearer, `notification:read` | 401, 403, 429 (120 a minute) |
| `/me/notification-preferences` | PATCH | `items: [{ type, enabled }]` (1 to 6, no repeated type, `enabled` a real boolean) | `{ items }` (200) | bearer, `notification:update` | 400 `NOTIFICATION_TYPE_NOT_APPLICABLE` or `VALIDATION_FAILED` (nothing changes), 401, 403, 429 (60 a minute) |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Show the bell | whether it shows | `session.user.accountType` is not `tenant`, and `can(session, "notification:read")` |
| Bell | the number | `count` of `GET /me/notifications/unread-count` |
| Bell | "99+" | the constant `MAX_SHOWN` of 99, the same rule as `ChatIndicator` |
| Bell | the rhythm | `NOTIFICATION_POLL_MS` of 30 000, from the contract (section 6.46), under `usePollRules` |
| Bell | a 429 wait | `retryAfterSeconds` of the `ApiError`, through `nextPollDelay` of `poll.ts` |
| Page | the tab and the page number | the address (`unread`, `tab`, `page`), parsed to a safe value |
| List | rows, `total`, `page`, `pageSize` | the answer of `GET /me/notifications` |
| List | the last page | `lastPageOf(total, 20)` from `src/lib/pagination.ts` |
| Row | unread or read | `isRead` of the notification |
| Row | the time | `formatDateTime(createdAt)` (`Asia/Ho_Chi_Minh`, `src/lib/format.ts`) |
| Row | where it goes | `toNotificationHref(target)`: the table of AC-8 |
| Mark one read | the new state | the answer (`isRead`, `readAt`) |
| Mark one read | the number after | the cached count minus 1, only when the cached row was unread |
| Mark all read | the toast number | `updated` of the answer |
| Mark all read | whether the button is off | the cached count is 0, or a request runs |
| Settings | the switches, their names and order | `items` of `GET /me/notification-preferences` (`label` is shown as it is) |
| Settings | what a flip sends | `{ type, enabled: !current }` of the flipped switch |
| New notification | when to read the list again | the polled count is higher than the one the page last saw |
| Stale token | the new token | `useSessionActions().refreshToken` through `retryAfterRefresh` |
| Account menu | the item | `ACCOUNT_LINKS` of `nav-config.ts` with `permission: "notification:read"`, in the landlord list and the admin list |

**Key invariants**:
- Notifications are the person's own. The backend answers every call from the token, and the frontend never sends a person id. A renter has no bell and no page content, because every call would answer 403.
- The server HTML holds nothing of any notification: the bell draws nothing until the session is known, the page is behind the gate, and every read runs in the browser.
- The count and the list are two reads and may differ for up to 30 seconds. The contract says the count equals the `total` of the unread list at the moment of the read.
- Read is final. The frontend never offers to mark a notification unread.
- Nothing retries by itself except the single renewal of AC-4 and the polling of the bell.
- Asking again for the count costs 2 reads a minute of 120 for that API per tab, and every API counts apart.

**Security model**:
- Who may read and change: a signed in landlord or admin with the keys, only their own notifications. A renter gets 403 on all six calls. An admin keeps no special reach: there is no call that reads another person's notification.
- `title` and `body` hold text that people typed (a listing title, a name, an admin's reason). They are drawn as text and never as HTML. No report data of anyone is revealed: the backend already leaves out who reported and who followed.
- A destination is only a link. Opening it does not widen access: the destination page and the backend decide, and a landlord who somehow met an `order` notification would reach the admin forbidden state.
- No compliance scope applies (no payment, health or identity data is created here).

**Configuration required**: none (no environment variable, no secret, no package).

**Critical test scenarios**:
- Happy path: a landlord with unread notifications sees the number on the bell, opens `/account/notifications`, clicks one about a hidden listing, lands on the edit page of that listing, and the number is one lower; "Đánh dấu tất cả đã đọc" brings it to nothing. Verifies **AC-1**, **AC-2**, **AC-6**, **AC-8**, **AC-9**, **AC-10**.
- Poll rules: the number changes within 30 seconds of a new event, does not ask on a hidden tab, waits the named time after a forced 429, and the bell disappears after a forced second 403. Verifies **AC-2**, **AC-3**, **AC-11**.
- Settings: a switch turned off saves at once, shows the toast with the consequence, and a forced failure puts the switch back. Verifies **AC-12**.
- Failure and edge cases: a forced 500, 429 and 400 on the list, a notification whose listing was deleted, a `target: null` notification, a body with `<b>` and a line break. Verifies **AC-7**, **AC-8**, **AC-13**, **AC-14**.
- Stale token: a token with no `notification:read` key answers 403 once, the call renews and succeeds without any message. Verifies **AC-4**.
- Auth and permission: a renter and a guest have no bell and make no request, and a renter who opens the page sees the forbidden state. Verifies **AC-1**, **AC-5**, **AC-15**.
- Phone: the header with chat, bell and menu fits at 320 px and the page has no sideways scroll. Verifies **AC-16**.

## Build plan

Order follows the project's Tracer Bullet approach (`AGENTS.md`): the first milestone is one thin, real thread from the bell through the number to a page that lists the first page of notifications, then each piece is thickened. Each milestone runs end to end with the demo backend (the seed gives each demo landlord and the first admin up to 10 notifications, 3 unread). No migration (no schema is touched).

**M1: the thin thread**
1. [x] Add the types and the two error codes, `src/features/notifications/` with `access.ts` (`NOTIFICATIONS_PATH`, `mayUseNotifications`), a first `texts.ts`, `api/notification-api.ts` (`getUnreadCount`, `getNotifications`, both through `retryAfterRefresh`) and `api/notification-keys.ts`, satisfies **AC-4**, **AC-17**.
2. [x] Add `NotificationBell` (the count under `usePollRules` at 30 seconds, the link, the badge, the name) and place it beside `ChatIndicator` in `PublicShell` and `WorkspaceShell`, satisfies **AC-1**, **AC-2**.
3. [ ] Add the route `/account/notifications` with the gate, `instant = false`, the first page of the list as plain rows and the loading and failure states, and try it as a landlord against the demo backend: the number shows and the page lists the rows, satisfies **AC-5**, **AC-6**, **AC-7**.

**M2: the list in full**
4. [x] Add `NotificationTabs` (all, unread, settings as real links), the address parsing, the pagination with the past the end redirect, the heading count and every state of the list (empty per tab, error, 429, 400, 403), satisfies **AC-5**, **AC-6**, **AC-13**.
5. [x] Add opening a row: `toNotificationHref`, `markRead` with the pure cache edits (`notification-cache.ts`), the immediate drop of the bell number and the background read, the `null` target button, the failure toast, satisfies **AC-8**, **AC-9**, **AC-14**.
6. [x] Add `MarkAllReadButton` with its cache edit and toast, and the read again of the lists when the polled count goes up, satisfies **AC-10**, **AC-11**.

**M3: settings**
7. [x] Add `getPreferences` and `savePreference`, the `PreferencesPanel` with one switch per item that saves at once, the toasts with the consequence, the rollback on failure, the empty and failure states and the reason for a switch that is off, satisfies **AC-12**, **AC-13**.

**M4: finish**
8. [ ] Add the stop rules of the bell (the second 403 removes it, a 429 waits), the account menu item for a landlord and an admin, check the header at 320, 390 and 1280 px, add any new colour pair to `scripts/check-contrast.mjs`, run `npm run check` and `npm run build`, and open the five pages as a guest, a renter, a landlord and an admin for hydration warnings, satisfies **AC-3**, **AC-15**, **AC-16**.

## Consequences

**Positive**:
- A landlord or an admin learns about a hidden listing, a new follower or review, a report or a plan purchase without opening a screen to look.
- The bell is built from parts that already exist (the indicator pattern, the poll rules, the link tabs, `retryAfterRefresh`), so little new machinery is added.
- One page serves both account types and leaves the work area frames untouched.

**Negative / tradeoffs**:
- There is no quick look: a person has to leave the current page to read a notification. A dropdown was left out to keep the phone version simple and the focus rules small.
- The number can be up to 30 seconds late, and it lags more while a tab is hidden. There is no push, no email and no sound.
- An `order_paid` notification opens the whole order list, not the order, because admin has no page for one order and cannot read another landlord's order.
- Every open tab of a landlord or an admin asks for the count twice a minute (of 120 for that API). Several tabs share the limit of the person, each API counting apart.
- Notifications cannot be deleted or filtered by type, so the list only grows and relies on pagination.
- The cached count and the cached list can disagree for a moment after a mark, because the count drops at once and is read again later.

**Neutral**:
- A new folder `src/features/notifications/` (`api`, `components`, `hooks`, plus pure files), one new route, one new menu item for two account types, and edits to `PublicShell`, `WorkspaceShell`, `nav-config.ts`, `src/lib/api/types.ts` and the `ERROR_CODES` list.
- The seed has notifications of four types for each demo landlord and `order_paid` for the first admin, but none of `listing_reported`: that one appears after a listing is reported through the API (spec 0028).
- `src/components/AGENTS.md` (the shells) and a new `src/features/notifications/AGENTS.md` get a short note after this ships (the job of `/sync`).

## Follow-up

- [ ] `/scope` should move the row of #44 to the ready to build shape and link this spec (done in the final step of this run).
- [ ] After the build, `/sync` should add `src/features/notifications/AGENTS.md`, mention the bell in `src/components/AGENTS.md` under the shells, and note that the bell imports `usePollRules` and `poll.ts` from `src/features/chat/`.
- [ ] Optional cleanup: move `usePollRules` and `poll.ts` from `src/features/chat/` into `src/lib/` now that two features use them, and replace the copies of the link tabs (admin orders, admin reports, my reports, notifications) with one shared component.
- [ ] A single order page for admin needs a backend change (an admin cannot read `GET /orders/:id` of another person's order). Until then `order` opens the list.
- [ ] Not verified at design time and left for `/check verify`: the 320 px public header with the chat icon, the bell and the menu button, a token from before 2026-12-01 against the real backend (AC-4 needs an old token or a wrapper that forces the first 403), and a screen reader pass of the page.
