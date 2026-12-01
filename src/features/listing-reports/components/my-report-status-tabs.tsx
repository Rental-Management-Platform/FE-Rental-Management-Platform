import Link from "next/link";
import {
  MY_REPORT_STATUSES,
  myReportsHref,
  type MyReportsStatus,
} from "../report-filter";
import { STATUS_LABELS, STATUS_NAV_LABEL, TAB_ALL } from "../texts";

const TABS: readonly { value: MyReportsStatus; label: string }[] = [
  { value: "all", label: TAB_ALL },
  ...MY_REPORT_STATUSES.map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
  })),
];

/**
 * The four links above the list: "Tất cả", "Đang chờ xử lý", "Đã xử lý" and "Đã bác bỏ" (spec 0028,
 * AC-13). Each is a real link to `?status=` that starts on page 1, so the tab is in the address and
 * can be shared. The current one carries `aria-current` and the underline of the line tabs. A row
 * that is wider than the window scrolls inside itself. It is built like `ReportStatusTabs` of the
 * admin queue, with the words of the person who sent the reports.
 */
export function MyReportStatusTabs({ status }: { status: MyReportsStatus }) {
  return (
    <nav aria-label={STATUS_NAV_LABEL} className="border-b px-(--card-spacing)">
      <ul className="flex gap-1 overflow-x-auto">
        {TABS.map(({ value, label }) => (
          <li key={value} className="flex">
            {/* The ring sits inside, so the scrolling row never clips it. */}
            <Link
              href={myReportsHref(value, 1)}
              aria-current={value === status ? "page" : undefined}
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
