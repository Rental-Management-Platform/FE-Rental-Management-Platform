import Link from "next/link";
import {
  notificationsHref,
  type NotificationsTab,
} from "../notification-filter";
import { TABS_LABEL, TAB_ALL, TAB_SETTINGS, TAB_UNREAD } from "../texts";

const TABS: readonly { value: NotificationsTab; label: string }[] = [
  { value: "all", label: TAB_ALL },
  { value: "unread", label: TAB_UNREAD },
  { value: "settings", label: TAB_SETTINGS },
];

/**
 * The three links above the zone: "Tất cả", "Chưa đọc" and "Cài đặt" (spec 0029, AC-5). Each is a
 * real link that starts on page 1, so the tab is in the address and can be shared. The current one
 * carries `aria-current` and the underline of the line tabs. A row that is wider than the window
 * scrolls inside itself. It is built like `MyReportStatusTabs` of the reporter's list.
 */
export function NotificationTabs({ tab }: { tab: NotificationsTab }) {
  return (
    <nav aria-label={TABS_LABEL} className="border-b px-(--card-spacing)">
      <ul className="flex gap-1 overflow-x-auto">
        {TABS.map(({ value, label }) => (
          <li key={value} className="flex">
            {/* The ring sits inside, so the scrolling row never clips it. */}
            <Link
              href={notificationsHref(value, 1)}
              aria-current={value === tab ? "page" : undefined}
              className="relative inline-flex h-11 items-center px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-hidden transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary after:opacity-0 after:transition-opacity hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:text-foreground aria-[current=page]:after:opacity-100"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
