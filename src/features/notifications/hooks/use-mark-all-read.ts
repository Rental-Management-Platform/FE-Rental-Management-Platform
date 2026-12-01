"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { AppNotification, Page, UnreadCount } from "@/lib/api/types";
import { useApi, useSessionActions } from "@/lib/session/auth-provider";
import { markAllNotificationsRead } from "../api/notification-api";
import { notificationKeys } from "../api/notification-keys";
import { NO_UNREAD, withAllRead } from "../notification-cache";
import { writeFailureMessage } from "../notification-failure";
import { MARK_ALL_FAILED_TOAST, markAllDoneToast } from "../texts";

/**
 * "Đánh dấu tất cả đã đọc" (spec 0029, AC-10, `POST /me/notifications/read-all`). It asks no
 * confirmation, and `isPending` is what turns the button off while it runs.
 *
 * On the answer `{ updated }` every cached list marks all its rows read, the cached count becomes 0,
 * and a toast says how many changed (or that none was unread). The lists and the count are then read
 * again in the background, so a notification that arrived meanwhile still shows, and the unread tab
 * ends on its empty state. A failure shows a toast and changes nothing. Nothing retries by itself.
 */
export function useMarkAllRead() {
  const api = useApi();
  const { refreshToken } = useSessionActions();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllNotificationsRead(api, refreshToken),
    onSuccess: ({ updated }) => {
      const readAt = new Date().toISOString();
      queryClient.setQueriesData<Page<AppNotification>>(
        { queryKey: notificationKeys.lists() },
        (page) => page && withAllRead(page, readAt),
      );
      queryClient.setQueryData<UnreadCount>(
        notificationKeys.count(),
        NO_UNREAD,
      );
      toast.success(markAllDoneToast(updated));
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.count(),
      });
    },
    onError: (error) => {
      toast.error(writeFailureMessage(error, MARK_ALL_FAILED_TOAST));
    },
  });
}
