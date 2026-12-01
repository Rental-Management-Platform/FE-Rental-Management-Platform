import type { AppNotification } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { UNREAD_MARK } from "../texts";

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
