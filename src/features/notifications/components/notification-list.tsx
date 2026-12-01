import type { AppNotification } from "@/lib/api/types";
import { NotificationRow } from "./notification-row";

/**
 * The rows of one page, in the order the API gives (newest first). The rows run edge to edge in the
 * zone and are told apart by a line, so there is no card inside the card.
 */
export function NotificationList({
  rows,
  onOpen,
}: {
  rows: readonly AppNotification[];
  onOpen: (notification: AppNotification) => void;
}) {
  return (
    <ul className="flex flex-col divide-y border-t">
      {rows.map((notification) => (
        <NotificationRow
          key={notification.id}
          notification={notification}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}
