// What the page of notifications reads from its address, and how it writes one back (spec 0029,
// AC-5). Pure: no React, no router.

import { NOTIFICATIONS_PATH } from "./access";

/** The three tabs. `all` sends no `unread`, `unread` sends `unread=true`, `settings` sends no list. */
export type NotificationsTab = "all" | "unread" | "settings";

/**
 * The tab an address asks for. `tab` counts only when it is exactly `settings`, and `unread` only
 * when it is exactly `true`: anything else acts as not set and is never sent, because the API
 * answers 400 to any `unread` value but `true`. `tab=settings` wins over `unread=true`.
 */
export const parseNotificationsTab = (
  tab: string | null,
  unread: string | null,
): NotificationsTab =>
  tab === "settings" ? "settings" : unread === "true" ? "unread" : "all";

/**
 * The address of one tab, and of one page of the list tabs. Only what is set is written, and page
 * 1 leaves its parameter out, so the clean address is the one a person shares. A tab change passes
 * page 1, which is how it drops `page`. The settings tab has no pages.
 */
export function notificationsHref(tab: NotificationsTab, page: number): string {
  if (tab === "settings") return `${NOTIFICATIONS_PATH}?tab=settings`;
  const params = new URLSearchParams();
  if (tab === "unread") params.set("unread", "true");
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query === "" ? NOTIFICATIONS_PATH : `${NOTIFICATIONS_PATH}?${query}`;
}
