"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/session/auth-provider";
import { mayChangeNotifications } from "../access";
import { useMarkAllRead } from "../hooks/use-mark-all-read";
import {
  MARK_ALL_LABEL,
  MARK_ALL_NONE_UNREAD,
  MARK_ALL_RUNNING_LABEL,
} from "../texts";

const REASON_ID = "mark-all-read-reason";

/**
 * "Đánh dấu tất cả đã đọc" (spec 0029, AC-10). It asks no confirmation. It is off while it runs, and
 * while the known count is 0, with a hidden sentence for the reason (a reason a control is off is
 * kept). An unknown count (the bell has no answer yet) leaves it on. A person without
 * `notification:update` does not get the button.
 */
export function MarkAllReadButton({
  unreadCount,
}: {
  /** What the bell last read, or `undefined` before it has an answer. */
  unreadCount: number | undefined;
}) {
  const session = useSession();
  const markAll = useMarkAllRead();
  if (!mayChangeNotifications(session)) return null;

  const nothingUnread = unreadCount === 0;
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={markAll.isPending || nothingUnread}
        aria-describedby={nothingUnread ? REASON_ID : undefined}
        onClick={() => markAll.mutate()}
      >
        {markAll.isPending && <Spinner size="sm" />}
        {markAll.isPending ? MARK_ALL_RUNNING_LABEL : MARK_ALL_LABEL}
      </Button>
      {nothingUnread && (
        <span id={REASON_ID} className="sr-only">
          {MARK_ALL_NONE_UNREAD}
        </span>
      )}
    </>
  );
}
