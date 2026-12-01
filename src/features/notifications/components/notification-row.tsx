"use client";

import Link from "next/link";
import type { AppNotification } from "@/lib/api/types";
import { FOCUS_RING } from "@/lib/focus-ring";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toNotificationHref } from "../notification-href";
import { UNREAD_MARK } from "../texts";

// The row is one control that runs edge to edge in its zone, so its ring sits inside (the same as a
// row of the chat inbox).
const ROW_CONTROL = cn(
  FOCUS_RING,
  "flex w-full px-(--card-spacing) py-4 text-left transition-colors hover:bg-accent focus-visible:ring-offset-0 focus-visible:ring-inset",
);

interface NotificationRowProps {
  notification: AppNotification;
  /** Marks the notification read. It does not wait, and the page it opens does not wait for it. */
  onOpen: (notification: AppNotification) => void;
}

/**
 * One notification as one control (spec 0029, AC-7 to AC-9): a link to the page it points to
 * (`toNotificationHref`), or a button when there is no page (`target` is `null`, a kind this build
 * does not know, or an id that is not a UUID), which only marks it read.
 *
 * Opening it marks it read: a plain click, a Ctrl or Command click (still a click) and a middle
 * click (an `auxclick` with button 1) all call `onOpen`, and none of them stops the link from
 * opening. The keyboard Enter on a link is a click too.
 */
export function NotificationRow({
  notification,
  onOpen,
}: NotificationRowProps) {
  const href = toNotificationHref(notification.target);
  return (
    <li>
      {href === null ? (
        <button
          type="button"
          className={ROW_CONTROL}
          onClick={() => onOpen(notification)}
        >
          <NotificationContent notification={notification} />
        </button>
      ) : (
        <Link
          href={href}
          className={ROW_CONTROL}
          onClick={() => onOpen(notification)}
          onAuxClick={(event) => {
            if (event.button === 1) onOpen(notification);
          }}
        >
          <NotificationContent notification={notification} />
        </Link>
      )}
    </li>
  );
}

/**
 * What one notification shows, in this order (spec 0029, AC-7): a mark for unread (a dot with a
 * hidden word, never colour alone), the `title`, the full `body`, and the time. A read row is
 * quieter. The body is not cut and has no "Xem chi tiết": it is the message itself.
 *
 * `title` and `body` are text the backend built from raw user text (a listing title, an admin's
 * reason). They are drawn as text, with their line breaks and wrapped long words, and never as HTML
 * (AC-14).
 */
export function NotificationContent({
  notification,
}: {
  notification: AppNotification;
}) {
  const unread = !notification.isRead;
  return (
    <span className="flex min-w-0 flex-1 items-start gap-3">
      {/* The dot holds its place on a read row too, so titles stay in one column. */}
      <span className="mt-2 flex size-2.5 shrink-0 items-center justify-center">
        {unread && (
          <>
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-primary"
            />
            <span className="sr-only">{UNREAD_MARK}</span>
          </>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={cn(
            "text-base break-words",
            unread ? "font-semibold" : "text-muted-foreground",
          )}
        >
          {notification.title}
        </span>
        <span
          className={cn(
            "text-sm break-words whitespace-pre-line",
            unread ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {notification.body}
        </span>
        <time
          dateTime={notification.createdAt}
          className="text-sm text-muted-foreground"
        >
          {formatDateTime(notification.createdAt)}
        </time>
      </span>
    </span>
  );
}
