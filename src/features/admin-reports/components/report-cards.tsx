import type { ReactNode } from "react";
import { REASON_LABELS } from "@/features/listing-reports/texts";
import type { AdminListingReport } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import {
  COLUMN_CREATED,
  COLUMN_LISTING,
  COLUMN_LISTING_STATE,
  COLUMN_REPORTER,
} from "../admin-reports-text";
import { ReportListingCell } from "./report-listing-cell";
import { ReportListingState, ReportStatus } from "./report-status";
import { ReporterCell } from "./reporter-cell";

/**
 * The list below `md` (scope #42): each report is a block that stacks. The blocks sit inside the
 * zone and are told apart by a hairline, never by a card of their own, because a card never sits
 * inside another card. It shows the same values as the table.
 */
export function ReportCards({
  rows,
  actions,
}: {
  rows: readonly AdminListingReport[];
  /** The buttons of one row. */
  actions: (report: AdminListingReport) => ReactNode;
}) {
  return (
    <ul className="flex flex-col">
      {rows.map((report) => (
        <li
          key={report.id}
          className="flex flex-col gap-3 border-t px-(--card-spacing) py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{REASON_LABELS[report.reason]}</span>
            <ReportStatus status={report.status} />
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">{COLUMN_LISTING}</dt>
            <dd className="min-w-0">
              <ReportListingCell
                listing={report.listing}
                openReportCount={report.openReportCount}
              />
            </dd>
            <dt className="text-muted-foreground">{COLUMN_LISTING_STATE}</dt>
            <dd>
              <ReportListingState listing={report.listing} />
            </dd>
            <dt className="text-muted-foreground">{COLUMN_REPORTER}</dt>
            <dd className="min-w-0">
              <ReporterCell reporter={report.reporter} />
            </dd>
            <dt className="text-muted-foreground">{COLUMN_CREATED}</dt>
            <dd>{formatDateTime(report.createdAt)}</dd>
          </dl>
          <div className="empty:hidden">{actions(report)}</div>
        </li>
      ))}
    </ul>
  );
}
