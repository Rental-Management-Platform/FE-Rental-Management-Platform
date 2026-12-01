import type { ApiClient } from "@/lib/api/client";
import { retryAfterRefresh } from "@/lib/api/retry-after-refresh";
import type {
  AppNotification,
  MarkAllReadResult,
  NotificationPreferences,
  NotificationPreferencesPatch,
  Page,
  UnreadCount,
  Uuid,
} from "@/lib/api/types";

/** How many rows one page of the list asks for (spec 0029, AC-6). The API allows 1 to 50. */
export const NOTIFICATIONS_PAGE_SIZE = 20;

/**
 * `GET /me/notifications/unread-count` (api-for-frontend.md, 6.46): the exact number the bell shows,
 * always equal to `total` of the unread list at the moment of the read.
 *
 * A token issued before 2026-12-01 has no `notification:*` key, so the first call answers 403
 * `PERMISSION_DENIED` although the session already shows the permission. That first 403 renews the
 * token and calls once more (spec 0029, AC-4). It is safe for every notification call: the backend
 * answers that 403 before it reads or writes anything.
 *
 * Inside a `queryFn`, pass the `signal` TanStack gives you.
 */
export function getUnreadCount(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  signal?: AbortSignal,
): Promise<UnreadCount> {
  return retryAfterRefresh(
    () => api.get<UnreadCount>("/me/notifications/unread-count", { signal }),
    refreshToken,
    signal,
  );
}

/**
 * `PATCH /me/notifications/:id/read` (api-for-frontend.md, 6.46): no body, answers 200 with the
 * notification as read. A repeat answers 200 with the same `readAt`, so it is safe to repeat. A 404
 * `NOTIFICATION_NOT_FOUND` is a missing id or the notification of another person (the same answer).
 * Needs `notification:update` and a login that is still current (403 `ACCOUNT_LOCKED`).
 */
export function markNotificationRead(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  id: Uuid,
): Promise<AppNotification> {
  return retryAfterRefresh(
    () => api.patch<AppNotification>(`/me/notifications/${id}/read`),
    refreshToken,
  );
}

/**
 * `POST /me/notifications/read-all` (api-for-frontend.md, 6.46): no body, answers **200** (not 201)
 * with `{ updated }`, the number of notifications that just changed. A repeat answers 0.
 */
export function markAllNotificationsRead(
  api: ApiClient,
  refreshToken: () => Promise<void>,
): Promise<MarkAllReadResult> {
  return retryAfterRefresh(
    () => api.post<MarkAllReadResult>("/me/notifications/read-all"),
    refreshToken,
  );
}

/**
 * `GET /me/notification-preferences` (api-for-frontend.md, 6.46): one item per type that applies to
 * the caller's account type (a landlord has four, an admin two, a renter that was granted the
 * permission none), in the server's order, each with a `label` built for display.
 */
export function getPreferences(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  signal?: AbortSignal,
): Promise<NotificationPreferences> {
  return retryAfterRefresh(
    () =>
      api.get<NotificationPreferences>("/me/notification-preferences", {
        signal,
      }),
    refreshToken,
    signal,
  );
}

/**
 * `PATCH /me/notification-preferences` (api-for-frontend.md, 6.46) with the one switch that was
 * flipped. It answers 200 with the whole set, as the `GET` does. The body is exactly `items` of
 * `{ type, enabled }` (a stray field is a 400), and a repeat of the same value is safe. A 400
 * `NOTIFICATION_TYPE_NOT_APPLICABLE` changes nothing.
 */
export function savePreference(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  change: NotificationPreferencesPatch["items"][number],
): Promise<NotificationPreferences> {
  const body: NotificationPreferencesPatch = { items: [change] };
  return retryAfterRefresh(
    () =>
      api.patch<NotificationPreferences>("/me/notification-preferences", body),
    refreshToken,
  );
}

/**
 * What `GET /me/notifications` takes. `unread` is only ever `true`: the API refuses `false`, `1` and
 * anything else with a 400, so "all" is a query without the parameter. Any other parameter is a 400.
 */
export interface NotificationsQuery {
  page?: number;
  pageSize?: number;
  unread?: true;
}

/**
 * `GET /me/notifications` (api-for-frontend.md, 6.46): the caller's own notifications, newest first.
 * Never a person id: the backend answers from the token.
 */
export function getNotifications(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  query: NotificationsQuery,
  signal?: AbortSignal,
): Promise<Page<AppNotification>> {
  return retryAfterRefresh(
    () =>
      api.get<Page<AppNotification>>("/me/notifications", {
        query: { ...query },
        signal,
      }),
    refreshToken,
    signal,
  );
}
