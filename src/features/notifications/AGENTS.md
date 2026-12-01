# src/features/notifications

In app notifications ([scope #44](../../../docs/scope/account.md), [spec 0029](../../../docs/specs/0029-notifications/index.md), contract `api-for-frontend.md` section 6.46, six calls under `/me/`). A landlord or an admin sees a bell with the unread count in both headers, and reads, opens, marks and switches their notifications on `/account/notifications`. A renter has none: all six calls answer 403.

## Where things live

- `access.ts`: `NOTIFICATIONS_PATH`, `mayUseNotifications(session)` (signed in, not a renter, with `notification:read`) and `mayChangeNotifications(session)` (also needs `notification:update`).
- `texts.ts`: every Vietnamese sentence of the feature. The `title` and `body` of a notification and the `label` of a switch come from the backend and are not here.
- `api/`: `notification-api.ts` (the six calls, all through `retryAfterRefresh`, and `NOTIFICATIONS_PAGE_SIZE`), `notification-keys.ts` (every key starts with `notifications`: `count`, `lists`, `list`, `preferences`) and `notification-queries.ts` (`unreadCountQuery`, `notificationsListQuery`, `preferencesQuery`).
- `notification-filter.ts` (`parseNotificationsTab`, `notificationsHref`), `notification-href.ts` (`toNotificationHref`), `notification-cache.ts` (the cache edits of one mark and of mark all) and `notification-failure.ts` (`writeFailureMessage`) are pure.
- `hooks/`: `use-unread-count.ts` (the poll of the bell, `NOTIFICATION_POLL_MS`), `use-watched-count.ts` (the bell's cached count, read without asking), `use-refresh-on-new.ts`, `use-mark-notification-read.ts`, `use-mark-all-read.ts` and `use-save-preference.ts`.
- `components/`: `NotificationBell` with `NotificationBellView`, `NotificationsScreen`, `NotificationTabs`, `NotificationList`, `NotificationRow` with `NotificationContent`, `MarkAllReadButton`, `PreferencesPanel` and the skeletons. The route is `src/app/(account)/account/notifications/page.tsx`. The bell sits in `PublicShell` and `WorkspaceShell` (`src/components/shells/`), and "Thông báo" is an item of `ACCOUNT_LINKS` in `nav-config.ts`, for a landlord and an admin.

## Rules

- The server HTML holds nothing of any notification. `NotificationBell` is a client leaf that draws nothing for a guest, a renter, a person without `notification:read`, and while the session is loading, and it makes no request then. The page sits behind the account gate and every read runs in the browser.
- The bell polls every 30 seconds under `usePollRules` and `poll.ts` of `src/features/chat/` (and `tracked` of its `chat-queries.ts`): a hidden tab does not ask, a 429 waits the `Retry-After` it named, and a failure keeps the old number. A second 403 `PERMISSION_DENIED` makes the `enabled` function of `unreadCountQuery` false, so the bell goes and nothing asks again for the rest of the visit.
- All six calls go through `retryAfterRefresh`, because a token from before 2026-12-01 has no `notification:*` keys. It is safe for the three writes: the backend answers that 403 before it writes anything.
- The page does not poll. It reads the bell's count with `useWatchedCount` (`enabled: false`, so one request and one cache entry serve both), and when that count goes up `useRefreshOnNew` marks the cached lists out of date once.
- `unread` is only ever `true` or left out of the request, because the API answers 400 to any other value. The address is parsed to a safe value: `tab` counts only when it is exactly `settings`, `unread` only when it is exactly `true`, and `tab=settings` wins.
- Opening a row opens the page at once and does not wait for the write. A plain click, a Ctrl or Command click and a middle click all mark it read. A read row, and a person without `notification:update`, send nothing and still open the page. The write is not tied to the screen: it reads the cache when the answer arrives, so it still lands after the list unmounts. The cached count drops by one only when the cached row was unread.
- `toNotificationHref` is the one place an address is built from a `target`, and only after `isUuid`: `listing` opens the landlord edit page, `landlord` the public profile, `listing_report` the admin report, `order` the admin order list (an admin has no page for one order). `null`, a kind this build does not know and an id that is not a UUID make the row a button that only marks it read.
- Read is final: nothing offers to mark a notification unread. Mark all read updates the cached lists and count, then reads them again in the background, so the unread tab ends on its empty state.
- `title`, `body` and `label` are raw text. They are drawn as text with `whitespace-pre-line` and wrapped long words, never as HTML.
- A write that fails with a 429 says so in its toast (`writeFailureMessage`). Nothing retries by itself except the one renewal above and the poll of the bell.
- A switch saves at once with one item per `PATCH`, one mutation per switch (`useSavePreference`), so two switches can save together. While it saves it shows the value being saved, and a failure leaves the cached value, so it goes back. Only the types the server returned get a switch. Turning one off says that only new notifications stop.
- A new error code of this feature goes to `ERROR_CODES` in `src/lib/api/types.ts` first, or the client turns it into `HTTP_ERROR`.

_Drafted by /sync from the introducing change, worth a quick human pass._
