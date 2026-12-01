import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { AdminListingReport } from "@/lib/api/types";
import { FOCUS_RING } from "@/lib/focus-ring";
import { listingPath } from "@/lib/listing-path";
import { cn } from "@/lib/utils";
import {
  NO_NAME,
  onlyListingLabel,
  openCountLine,
} from "../admin-reports-text";
import { adminReportsHref, NO_REPORT_FILTERS } from "../report-filter";
import { hasPublicPage } from "../report-rule";

/**
 * Which listing a report is about: the title, the landlord under it, and how many reports about it
 * are still open, from every reporter (`openReportCount`). A listing that shows has a public page,
 * so its title opens it in a new tab, which is how an admin reads the photos and the text before
 * deciding. A hidden or deleted listing has none, so its title is plain text. The count links to
 * the open reports of this one listing, so one listing with many reports is closed from one place.
 * Every text here is the text a person typed, so it is drawn as text, never as HTML.
 */
export function ReportListingCell({
  listing,
  openReportCount,
}: {
  listing: AdminListingReport["listing"];
  openReportCount: number;
}) {
  const landlord = listing.landlord.name?.trim() || NO_NAME;
  return (
    <div className="flex min-w-0 flex-col">
      {hasPublicPage(listing) ? (
        <Link
          href={listingPath(listing.slug, listing.code)}
          target="_blank"
          rel="noreferrer"
          aria-label={`${listing.title} (mở trang công khai trong tab mới)`}
          title={listing.title}
          className={cn(
            FOCUS_RING,
            "inline-flex min-w-0 items-center gap-1 rounded-sm font-medium hover:underline",
          )}
        >
          <span className="truncate">{listing.title}</span>
          <ExternalLinkIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        </Link>
      ) : (
        <span className="truncate font-medium" title={listing.title}>
          {listing.title}
        </span>
      )}
      <span className="truncate text-sm text-muted-foreground" title={landlord}>
        {landlord}
      </span>
      {openReportCount > 0 && (
        <Link
          href={adminReportsHref(
            { ...NO_REPORT_FILTERS, listingId: listing.id, status: "open" },
            1,
          )}
          title={onlyListingLabel(listing.title)}
          className={cn(
            FOCUS_RING,
            "w-fit rounded-sm text-sm text-muted-foreground tabular-nums underline-offset-2 hover:underline",
          )}
        >
          {openCountLine(openReportCount)}
        </Link>
      )}
    </div>
  );
}
