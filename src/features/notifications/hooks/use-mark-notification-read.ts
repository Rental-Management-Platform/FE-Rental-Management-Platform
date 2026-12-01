"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { toast } from "sonner";
import type { AppNotification, Page, UnreadCount, Uuid } from "@/lib/api/types";
import {
  useApi,
  useSession,
  useSessionActions,
} from "@/lib/session/auth-provider";
import { mayChangeNotifications } from "../access";
import { markNotificationRead } from "../api/notification-api";
import { notificationKeys } from "../api/notification-keys";
import {
  countAfterMarkOne,
  isCachedUnread,
  withRowReplaced,
} from "../notification-cache";
import { writeFailureMessage } from "../notification-failure";
import { MARK_READ_FAILED_TOAST } from "../texts";

/**
 * Marks a notification read when its row is opened (spec 0029, AC-9). Returns a function a row calls
 * from its click handlers; it does not wait for the answer and never stops the page from opening.
 *
 * It sends nothing for a row that is already read, for a person without `notification:update`
 * (the page still opens), and for a row whose write is already on its way. On the 200 the row in
 * every cached list takes the answer, the cached count drops by one only when the cached row was
 * unread, and the count is read again in the background. A failure keeps the row unread and shows
 * a toast. Nothing retries by itself.
 *
 * The write is not tied to the screen: a link to another page unmounts the list, and the answer
 * still lands in the cache, because it reads the cache as it is when the answer arrives.
 */
export function useMarkNotificationRead() {
  const api = useApi();
  const { refreshToken } = useSessionActions();
  const queryClient = useQueryClient();
  const mayChange = mayChangeNotifications(useSession());
  const inFlight = useRef(new Set<Uuid>());

  return useCallback(
    (notification: AppNotification): void => {
      const { id } = notification;
      if (!mayChange || notification.isRead || inFlight.current.has(id)) return;
      inFlight.current.add(id);

      void (async () => {
        try {
          const answer = await markNotificationRead(api, refreshToken, id);
          // Asked before the rows are replaced: the count drops only for a row that was unread in
          // the cache when the answer came, so a "read all" in between is not counted twice.
          const wasUnread = isCachedUnread(
            queryClient
              .getQueriesData<Page<AppNotification>>({
                queryKey: notificationKeys.lists(),
              })
              .map(([, page]) => page),
            id,
          );
          queryClient.setQueriesData<Page<AppNotification>>(
            { queryKey: notificationKeys.lists() },
            (page) => page && withRowReplaced(page, answer),
          );
          queryClient.setQueryData<UnreadCount>(
            notificationKeys.count(),
            (count) => countAfterMarkOne(count, wasUnread),
          );
          void queryClient.invalidateQueries({
            queryKey: notificationKeys.count(),
          });
        } catch (error) {
          toast.error(writeFailureMessage(error, MARK_READ_FAILED_TOAST));
        } finally {
          inFlight.current.delete(id);
        }
      })();
    },
    [api, refreshToken, queryClient, mayChange],
  );
}
