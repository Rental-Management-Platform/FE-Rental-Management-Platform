"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { notificationKeys } from "../api/notification-keys";

/**
 * Reads the cached lists again when the polled count goes up (spec 0029, AC-11): a notification
 * arrived while the page is open. The list marks itself out of date once and the visible page reads
 * again by itself, with no toast, no sound and no change of the scroll position. A hidden tab asks
 * for nothing, because the bell does not poll there.
 *
 * `count` is what `useWatchedCount` gives. "Higher" means higher than the count this page saw last,
 * so the drop of a mark, or a count that went down for any reason, never reads the lists again, and
 * the first count the page sees is only remembered.
 */
export function useRefreshOnNew(count: number | undefined) {
  const queryClient = useQueryClient();
  const seen = useRef<number | null>(null);
  useEffect(() => {
    if (count === undefined) return;
    const before = seen.current;
    seen.current = count;
    if (before !== null && count > before) {
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.lists(),
      });
    }
  }, [count, queryClient]);
}
