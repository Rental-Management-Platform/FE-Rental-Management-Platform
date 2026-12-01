import Link from "next/link";
import type { AdminListingReport } from "@/lib/api/types";
import { FOCUS_RING } from "@/lib/focus-ring";
import { cn } from "@/lib/utils";
import { NO_NAME, onlyReporterLabel } from "../admin-reports-text";
import { adminReportsHref, NO_REPORT_FILTERS } from "../report-filter";

/**
 * Who sent a report: the name (or "Người dùng" when there is none) with the email under it, which
 * only an admin sees (api 6.44). The name is a link to every report that person sent, so an admin
 * can follow one reporter without finding them first. Both lines carry the full text in `title`
 * when a long one is cut. The name and the email are text, never HTML.
 */
export function ReporterCell({
  reporter,
}: {
  reporter: AdminListingReport["reporter"];
}) {
  const name = reporter.name?.trim() ? reporter.name.trim() : NO_NAME;
  return (
    <div className="flex min-w-0 flex-col">
      <Link
        href={adminReportsHref(
          { ...NO_REPORT_FILTERS, reporterId: reporter.id },
          1,
        )}
        title={onlyReporterLabel(name)}
        className={cn(
          FOCUS_RING,
          "block truncate rounded-sm font-medium hover:underline",
        )}
      >
        {name}
      </Link>
      <span
        className="truncate text-sm text-muted-foreground"
        title={reporter.email}
      >
        {reporter.email}
      </span>
    </div>
  );
}
