import { ReportStatus } from "@/features/admin-reports/components/report-status";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ListingReport } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import {
  COLUMN_ACTIONS,
  COLUMN_LISTING,
  COLUMN_REASON,
  COLUMN_SENT,
  COLUMN_STATUS,
  REASON_LABELS,
  STATUS_LABELS,
  TABLE_CAPTION,
} from "../texts";
import { MyReportDetail } from "./my-report-detail";
import { ReportListingLink } from "./report-listing-link";

/**
 * The table of the person's own reports from `md` up (spec 0028, AC-14). It runs edge to edge in
 * its zone. Every value is the report's own field, in the order the API gave (newest first): the
 * front end sorts nothing. The note is not here: it is text a person typed, so it is read in "Xem
 * chi tiết", and no row grows taller than the others.
 */
export function MyReportsTable({ rows }: { rows: readonly ListingReport[] }) {
  return (
    <Table>
      <TableCaption className="sr-only">{TABLE_CAPTION}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{COLUMN_LISTING}</TableHead>
          <TableHead>{COLUMN_REASON}</TableHead>
          <TableHead>{COLUMN_SENT}</TableHead>
          <TableHead>{COLUMN_STATUS}</TableHead>
          <TableHead>{COLUMN_ACTIONS}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((report) => (
          <TableRow key={report.id}>
            <TableCell className="max-w-80">
              <ReportListingLink listing={report.listing} />
            </TableCell>
            <TableCell className="max-w-56">
              {REASON_LABELS[report.reason]}
            </TableCell>
            <TableCell className="whitespace-nowrap">
              {formatDateTime(report.createdAt)}
            </TableCell>
            <TableCell>
              <ReportStatus status={report.status} labels={STATUS_LABELS} />
            </TableCell>
            <TableCell>
              <MyReportDetail report={report} size="sm" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
