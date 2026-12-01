import { queryOptions } from "@tanstack/react-query";
import type { ApiClient } from "@/lib/api/client";
import { isPermissionDenied } from "@/lib/api/retry-after-refresh";
import { tracked, type Track } from "@/features/chat/api/chat-queries";
import {
  NOTIFICATIONS_PAGE_SIZE,
  getNotifications,
  getPreferences,
  getUnreadCount,
} from "./notification-api";
import { notificationKeys } from "./notification-keys";

/** How long an unread count counts as fresh. */
export const COUNT_STALE_MS = 10_000;

// A named function with a typed parameter, so TypeScript does not have to wait for the callback
// to know the type of the data.
const notDenied = (query: { state: { error: unknown } }): boolean =>
  !isPermissionDenied(query.state.error);

/**
 * The number on the bell (spec 0029, AC-2). The bell polls it, and a mark of one or all notifications
 * writes it. It never retries by itself: the next poll is the retry, and TanStack's own failure
 * count restarts at each fetch.
 *
 * A second 403 (the first one already renewed the token) stops the asking for the rest of the visit
 * (AC-3): `enabled` is false while the query holds a `PERMISSION_DENIED`, so neither the interval,
 * a window focus nor a new mount asks again. The cache is emptied when the session changes, so the
 * next person starts clean.
 */
export const unreadCountQuery = (
  api: ApiClient,
  refreshToken: () => Promise<void>,
  track?: Track,
) =>
  queryOptions({
    queryKey: notificationKeys.count(),
    queryFn: tracked(track, ({ signal }) =>
      getUnreadCount(api, refreshToken, signal),
    ),
    staleTime: COUNT_STALE_MS,
    retry: false,
    enabled: notDenied,
  });

/**
 * The switches of the settings tab (`GET /me/notification-preferences`, spec 0029, AC-12). The save
 * of one switch writes its answer (the whole set) here, and reads this again afterwards. Another
 * device may change a switch at any time, so the default `staleTime` of 0 reads it again whenever
 * the tab opens.
 */
export const preferencesQuery = (
  api: ApiClient,
  refreshToken: () => Promise<void>,
) =>
  queryOptions({
    queryKey: notificationKeys.preferences(),
    queryFn: ({ signal }) => getPreferences(api, refreshToken, signal),
  });

/** Which tab and which page the address asks for. */
export interface NotificationsParams {
  unread: boolean;
  page: number;
}

/**
 * One page of the list (`GET /me/notifications`, spec 0029, AC-6), newest first in the order the API
 * gives. `unread=true` is sent only on the unread tab, because the API refuses any other value.
 *
 * The page before stays on screen while the next one loads, but only on the same tab: rows of
 * another tab under a changed tab would be a lie, so a tab change shows the skeleton. The default
 * `staleTime` of 0 is on purpose: new notifications arrive while the page is open.
 */
export const notificationsListQuery = (
  api: ApiClient,
  refreshToken: () => Promise<void>,
  { unread, page }: NotificationsParams,
) =>
  queryOptions({
    queryKey: notificationKeys.list({
      unread,
      page,
      pageSize: NOTIFICATIONS_PAGE_SIZE,
    }),
    queryFn: ({ signal }) =>
      getNotifications(
        api,
        refreshToken,
        {
          page,
          pageSize: NOTIFICATIONS_PAGE_SIZE,
          ...(unread ? { unread: true as const } : {}),
        },
        signal,
      ),
    placeholderData: (previous, previousQuery) =>
      previousQuery !== undefined && previousQuery.queryKey[2].unread === unread
        ? previous
        : undefined,
  });
