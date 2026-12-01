// What a mark of one or all notifications writes into the cache (spec 0029, AC-9 and AC-10). Pure:
// no React, no query client.

import type { AppNotification, Page, UnreadCount, Uuid } from "@/lib/api/types";

/** The number on the bell after "Đánh dấu tất cả đã đọc". */
export const NO_UNREAD: UnreadCount = { count: 0 };

type CachedPage = Page<AppNotification> | undefined;

/** The list with the row of `answer` replaced by it (`isRead` and `readAt` come from the server). */
export const withRowReplaced = (
  page: Page<AppNotification>,
  answer: AppNotification,
): Page<AppNotification> => ({
  ...page,
  items: page.items.map((row) => (row.id === answer.id ? answer : row)),
});

/**
 * The list with every unread row read. The server's own `readAt` is not known for rows that were
 * marked by one call, so the caller passes the moment of the answer.
 */
export const withAllRead = (
  page: Page<AppNotification>,
  readAt: string,
): Page<AppNotification> => ({
  ...page,
  items: page.items.map((row) =>
    row.isRead ? row : { ...row, isRead: true, readAt },
  ),
});

/** True when any cached list holds this notification as unread. */
export const isCachedUnread = (
  pages: readonly CachedPage[],
  id: Uuid,
): boolean =>
  pages.some((page) => page?.items.some((row) => row.id === id && !row.isRead));

/**
 * The cached count after one notification was marked read: one lower, but only when the cached row
 * was unread, so a mark of a row that another mark already counted never lowers it twice. Never
 * below 0. No cached count stays as it is (`undefined` leaves the cache alone).
 */
export const countAfterMarkOne = (
  count: UnreadCount | undefined,
  wasUnread: boolean,
): UnreadCount | undefined =>
  count === undefined || !wasUnread
    ? count
    : { count: Math.max(0, count.count - 1) };
