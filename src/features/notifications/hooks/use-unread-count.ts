"use client";

import { useQuery } from "@tanstack/react-query";
import { usePollRules } from "@/features/chat/hooks/use-poll-rules";
import { useApi, useSessionActions } from "@/lib/session/auth-provider";
import { unreadCountQuery } from "../api/notification-queries";

/** How often the number on the bell is asked for again (spec 0029, AC-2; contract 6.46). */
export const NOTIFICATION_POLL_MS = 30_000;

/**
 * The unread count behind the bell, asked for again under the rules of `usePollRules` (spec 0012):
 * a hidden tab does not ask and asks at once when shown, a 429 waits the time the server named, and
 * a failure keeps the old number. Only someone who may use notifications mounts this (the bell
 * checks `mayUseNotifications` first), so no other account ever makes the request.
 */
export function useUnreadCount() {
  const api = useApi();
  const { refreshToken } = useSessionActions();
  const { track, options } = usePollRules(NOTIFICATION_POLL_MS);
  return useQuery({
    ...unreadCountQuery(api, refreshToken, track),
    ...options,
  });
}
