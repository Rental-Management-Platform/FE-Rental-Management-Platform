"use client";

import { BellIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { isPermissionDenied } from "@/lib/api/retry-after-refresh";
import { formatCount } from "@/lib/format";
import { useSession } from "@/lib/session/auth-provider";
import { NOTIFICATIONS_PATH, mayUseNotifications } from "../access";
import { useUnreadCount } from "../hooks/use-unread-count";
import { bellLabel } from "../texts";

/** At most this many show; more is "99+" (the same rule as `ChatIndicator`). */
const MAX_SHOWN = 99;

interface NotificationBellProps {
  /** `lg` (44 px) in the public header, `default` (40 px) in the work area top bar. */
  size?: "default" | "lg";
}

/**
 * The bell with the number of unread notifications (spec 0029, AC-1 and AC-2). It is a link to the
 * page of notifications, and it sits between the chat icon and the account menu.
 *
 * It draws nothing for a guest, for a renter, for a person without `notification:read`, and while
 * the session is loading, so the server HTML and the first render in the browser are the same and
 * no request is made. The group it sits in is aligned to the right, so appearing once the session
 * is known grows the group to the left and never moves the account menu.
 *
 * The number changes by itself, so there is no live region: a screen reader finds it in the name of
 * the link, when it looks.
 */
export function NotificationBell({ size = "default" }: NotificationBellProps) {
  const session = useSession();
  if (!mayUseNotifications(session)) return null;
  return <Bell size={size} />;
}

// Apart from `NotificationBell` so the count is asked for only by someone who may use
// notifications.
function Bell({ size }: { size: "default" | "lg" }) {
  const { data, error } = useUnreadCount();
  // A second 403 (the first one already renewed the token): the account has no such key, so the
  // asking has stopped and the bell goes (AC-3).
  if (isPermissionDenied(error)) return null;
  return <NotificationBellView size={size} unread={data?.count ?? 0} />;
}

/** Draws the bell for a given count and reads nothing. */
export function NotificationBellView({
  size,
  unread,
}: {
  size: "default" | "lg";
  unread: number;
}) {
  return (
    <Button
      asChild
      variant="ghost"
      size={size === "lg" ? "icon-lg" : "icon"}
      className="relative"
    >
      <Link href={NOTIFICATIONS_PATH} aria-label={bellLabel(unread)}>
        <BellIcon aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-medium text-destructive-foreground"
          >
            {unread > MAX_SHOWN ? `${MAX_SHOWN}+` : formatCount(unread)}
          </span>
        )}
      </Link>
    </Button>
  );
}
