import { CheckIcon, InfoIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { AdminListingReport } from "@/lib/api/types";
import { adminReportPath } from "../admin-reports-path";
import {
  DETAIL_BUTTON,
  DISMISS_BUTTON,
  RESOLVE_BUTTON,
  detailButtonName,
  dismissButtonName,
  resolveButtonName,
} from "../admin-reports-text";
import { canClose, type CloseAction } from "../report-rule";

/**
 * The buttons of one row, as `canClose` decided them: "Đã xử lý" and "Bác bỏ" for a report that is
 * still open, and for every report "Xem chi tiết", a link to the page of the report where the full
 * note, the reporter's email and the description of the listing are read. A closed report is final,
 * so it keeps only the link. The names carry the title of the row, so a screen reader that lists
 * the buttons of the page can tell them apart. `data-report-actions` is how a dialog finds a
 * control of the same row to give focus back to when the button that opened it is gone.
 */
export function ReportRowActions({
  report,
  size,
  onClose,
}: {
  report: AdminListingReport;
  /** 32 px in the table, 44 px in the blocks. */
  size: "sm" | "lg";
  onClose: (report: AdminListingReport, action: CloseAction) => void;
}) {
  const title = report.listing.title;
  return (
    <div
      data-report-actions={report.id}
      className="flex flex-wrap items-center gap-2"
    >
      {canClose(report) && (
        <>
          <Button
            type="button"
            variant="outline"
            size={size}
            aria-label={resolveButtonName(title)}
            onClick={() => onClose(report, "resolve")}
          >
            <CheckIcon data-icon="inline-start" aria-hidden="true" />
            {RESOLVE_BUTTON}
          </Button>
          <Button
            type="button"
            variant="outline"
            size={size}
            aria-label={dismissButtonName(title)}
            onClick={() => onClose(report, "dismiss")}
          >
            <XIcon data-icon="inline-start" aria-hidden="true" />
            {DISMISS_BUTTON}
          </Button>
        </>
      )}
      {size === "sm" ? (
        // The dense desktop row keeps its buttons on one line, so this one is an icon.
        <Button asChild variant="ghost" size="icon-sm">
          <Link
            href={adminReportPath(report.id)}
            aria-label={detailButtonName(title)}
            title={DETAIL_BUTTON}
          >
            <InfoIcon aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <Button asChild variant="outline" size={size}>
          <Link
            href={adminReportPath(report.id)}
            aria-label={detailButtonName(title)}
          >
            <InfoIcon data-icon="inline-start" aria-hidden="true" />
            {DETAIL_BUTTON}
          </Link>
        </Button>
      )}
    </div>
  );
}
