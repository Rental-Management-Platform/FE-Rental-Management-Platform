import type { ReactNode } from "react";
import { REASON_LABELS } from "@/features/listing-reports/texts";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminListingReport } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import {
  COLUMN_ACTIONS,
  COLUMN_LISTING,
  COLUMN_LISTING_STATE,
  COLUMN_REPORT,
  COLUMN_REPORTER,
  COLUMN_STATUS,
  TABLE_CAPTION,
} from "../admin-reports-text";
import { ReportListingCell } from "./report-listing-cell";
import { ReportListingState, ReportStatus } from "./report-status";
import { ReporterCell } from "./reporter-cell";

/**
 * The table of reports from `md` up (scope #42). It runs edge to edge in its zone. Every value is
 * the report's own field, in the order the API gave (newest first): the front end sorts nothing.
 * The note of the reporter is not here: it is a comment a person typed, so it is read on the page of
 * the report ("Xem chi tiết"), and no row grows taller than the others.
 */
export function ReportTable({
  rows,
  actions,
}: {
  rows: readonly AdminListingReport[];
  /** The buttons of one row. */
  actions: (report: AdminListingReport) => ReactNode;
}) {
  return (
    <Table>
      <TableCaption className="sr-only">{TABLE_CAPTION}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{COLUMN_REPORT}</TableHead>
          <TableHead>{COLUMN_LISTING}</TableHead>
          <TableHead>{COLUMN_LISTING_STATE}</TableHead>
          <TableHead>{COLUMN_REPORTER}</TableHead>
          <TableHead>{COLUMN_STATUS}</TableHead>
          <TableHead>{COLUMN_ACTIONS}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((report) => (
          <TableRow key={report.id}>
            <TableCell className="max-w-56">
              <div className="flex min-w-0 flex-col">
                <span className="font-medium">
                  {REASON_LABELS[report.reason]}
                </span>
                <span className="text-sm text-muted-foreground">
                  {formatDateTime(report.createdAt)}
                </span>
              </div>
            </TableCell>
            <TableCell className="max-w-72">
              <ReportListingCell
                listing={report.listing}
                openReportCount={report.openReportCount}
              />
            </TableCell>
            <TableCell>
              <ReportListingState listing={report.listing} />
            </TableCell>
            <TableCell className="max-w-56">
              <ReporterCell reporter={report.reporter} />
            </TableCell>
            <TableCell>
              <ReportStatus status={report.status} />
            </TableCell>
            <TableCell>{actions(report)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
