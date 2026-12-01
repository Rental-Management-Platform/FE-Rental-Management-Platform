import { ReportStatus } from "@/features/admin-reports/components/report-status";
import type { ListingReport } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import {
  COLUMN_REASON,
  COLUMN_SENT,
  COLUMN_STATUS,
  REASON_LABELS,
  STATUS_LABELS,
} from "../texts";
import { MyReportDetail } from "./my-report-detail";
import { ReportListingLink } from "./report-listing-link";

/**
 * The list below `md` (spec 0028, AC-14): each report is a block that stacks, told apart from the
 * next by a hairline and never by a card of its own, because a card never sits inside another card.
 * It shows the same values as the table.
 */
export function MyReportCards({ rows }: { rows: readonly ListingReport[] }) {
  return (
    <ul className="flex flex-col">
      {rows.map((report) => (
        <li
          key={report.id}
          className="flex flex-col gap-3 border-t px-(--card-spacing) py-4"
        >
          {/* The title has the whole width of the block: the status is a row of the list below it,
              so a long title is not squeezed beside a badge on a phone. */}
          <ReportListingLink listing={report.listing} />
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">{COLUMN_REASON}</dt>
            <dd className="min-w-0">{REASON_LABELS[report.reason]}</dd>
            <dt className="text-muted-foreground">{COLUMN_SENT}</dt>
            <dd>{formatDateTime(report.createdAt)}</dd>
            <dt className="text-muted-foreground">{COLUMN_STATUS}</dt>
            <dd>
              <ReportStatus status={report.status} labels={STATUS_LABELS} />
            </dd>
          </dl>
          <div>
            <MyReportDetail report={report} size="lg" />
          </div>
        </li>
      ))}
    </ul>
  );
}
