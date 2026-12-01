"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi, useSessionActions } from "@/lib/session/auth-provider";
import { unreadCountQuery } from "../api/notification-queries";

/**
 * The unread count the bell last read, for a screen that needs the number but does not ask for it
 * (spec 0029, AC-10 and AC-11). `enabled: false` makes this a watcher of the cache entry only: the
 * bell in the page header polls the same key, so there is still one request and one entry. It is
 * `undefined` until the bell has an answer.
 */
export function useWatchedCount(): number | undefined {
  const api = useApi();
  const { refreshToken } = useSessionActions();
  const { data } = useQuery({
    ...unreadCountQuery(api, refreshToken),
    enabled: false,
  });
  return data?.count;
}
