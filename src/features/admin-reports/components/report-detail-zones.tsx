import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { DetailItem, DetailList } from "@/components/detail/row-detail";
import { StatsZone } from "@/components/stats/stats-zone";
import { Button } from "@/components/ui/button";
import type { AdminListingReport } from "@/lib/api/types";
import { FOCUS_RING } from "@/lib/focus-ring";
import { formatDateTime } from "@/lib/format";
import { listingPath } from "@/lib/listing-path";
import { cn } from "@/lib/utils";
import { DETAIL_HEADING_ID } from "../admin-reports-path";
import {
  ACTIONS_ZONE_TITLE,
  ALL_REPORTS_OF_LISTING,
  CLOSED_AT_LABEL,
  CLOSE_REMINDER,
  CREATED_LABEL,
  DESCRIPTION_LABEL,
  DISMISS_BUTTON,
  EMAIL_LABEL,
  LANDLORD_LABEL,
  LISTING_LABEL,
  LISTING_STATE_LABEL,
  LISTING_ZONE_TITLE,
  MODERATION_REASON_LABEL,
  NOTE_LABEL,
  NO_DESCRIPTION,
  NO_NAME,
  NO_NOTE,
  NO_OPEN_REPORTS,
  NO_PUBLIC_PAGE,
  NO_REASON,
  OPEN_COUNT_LABEL,
  OPEN_MODERATION,
  OPEN_PUBLIC_PAGE,
  REASON_LABEL,
  REASON_LABELS,
  REPORTER_LABEL,
  REPORT_ZONE_TITLE,
  RESOLUTION_REASON_LABEL,
  RESOLVED_BY_LABEL,
  RESOLVE_BUTTON,
  RESULT_ZONE_TITLE,
  UPDATED_LABEL,
  openCountLine,
  onlyListingLabel,
} from "../admin-reports-text";
import { listingModerationHref } from "../moderation-link";
import { adminReportsHref, NO_REPORT_FILTERS } from "../report-filter";
import { canClose, hasPublicPage, type CloseAction } from "../report-rule";
import { ReportListingState, ReportStatus } from "./report-status";

// The text of a link inside a zone: the same look as the links of the rows.
const LINK = cn(FOCUS_RING, "w-fit rounded-sm font-medium hover:underline");

/**
 * The first zone of the page of a report: what was reported and by whom. The status sits first and
 * is the place focus returns to when a close takes the buttons away, so a screen reader hears the
 * new status. The note and the reporter's name are text a person typed: they are drawn as text with
 * their line breaks, never as HTML (`DetailItem` wraps long words). The email is only in the admin
 * answer (api 6.44).
 */
export function ReportZone({ report }: { report: AdminListingReport }) {
  const name = report.reporter.name?.trim() || NO_NAME;
  return (
    <StatsZone title={REPORT_ZONE_TITLE}>
      <div
        id={DETAIL_HEADING_ID}
        tabIndex={-1}
        aria-live="polite"
        className="flex w-fit items-center gap-2 outline-hidden"
      >
        <ReportStatus status={report.status} />
      </div>
      <DetailList>
        <DetailItem label={REASON_LABEL}>
          {REASON_LABELS[report.reason]}
        </DetailItem>
        <DetailItem label={NOTE_LABEL}>{report.note ?? NO_NOTE}</DetailItem>
        <DetailItem label={REPORTER_LABEL}>
          <Link
            href={adminReportsHref(
              { ...NO_REPORT_FILTERS, reporterId: report.reporter.id },
              1,
            )}
            className={LINK}
          >
            {name}
          </Link>
        </DetailItem>
        <DetailItem label={EMAIL_LABEL}>{report.reporter.email}</DetailItem>
        <DetailItem label={CREATED_LABEL}>
          {formatDateTime(report.createdAt)}
        </DetailItem>
      </DetailList>
    </StatsZone>
  );
}

/**
 * What an admin decided, once the report is closed (`resolution` is `null` while it is open): the
 * reason they typed, who closed it and when. The reason is text a person typed, so it is drawn as
 * text. A closed report is final, so there is nothing to change here.
 */
export function ResultZone({
  resolution,
}: {
  resolution: NonNullable<AdminListingReport["resolution"]>;
}) {
  return (
    <StatsZone title={RESULT_ZONE_TITLE}>
      <DetailList>
        <DetailItem label={RESOLUTION_REASON_LABEL}>
          {resolution.reason}
        </DetailItem>
        <DetailItem label={RESOLVED_BY_LABEL}>
          {resolution.resolvedBy.name?.trim() || NO_NAME}
        </DetailItem>
        <DetailItem label={CLOSED_AT_LABEL}>
          {formatDateTime(resolution.resolvedAt)}
        </DetailItem>
      </DetailList>
    </StatsZone>
  );
}

/**
 * The listing the report is about, as it is now (the system keeps no copy of it from the moment it
 * was reported). The title opens the public page in a new tab only while the listing shows; a
 * hidden or deleted one has none. The description is the one thing the list leaves out. Under it,
 * two links: to "Kiểm duyệt tin", where the listing is hidden (a report never hides it), and to
 * every report about this listing. A deleted listing is not on the moderation page any more, so it
 * gets no link there.
 */
export function ListingZone({ report }: { report: AdminListingReport }) {
  const { listing } = report;
  return (
    <StatsZone title={LISTING_ZONE_TITLE}>
      <DetailList>
        <DetailItem label={LISTING_LABEL}>
          {hasPublicPage(listing) ? (
            <Link
              href={listingPath(listing.slug, listing.code)}
              target="_blank"
              rel="noreferrer"
              aria-label={`${listing.title} (${OPEN_PUBLIC_PAGE})`}
              className={cn(LINK, "inline-flex items-center gap-1")}
            >
              <span>{listing.title}</span>
              <ExternalLinkIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
            </Link>
          ) : (
            <>
              {listing.title}
              <span className="block text-muted-foreground">
                {NO_PUBLIC_PAGE}
              </span>
            </>
          )}
        </DetailItem>
        <DetailItem label={LANDLORD_LABEL}>
          {listing.landlord.name?.trim() || NO_NAME}
        </DetailItem>
        <DetailItem label={LISTING_STATE_LABEL}>
          <ReportListingState listing={listing} />
        </DetailItem>
        {listing.status === "hidden_by_admin" && (
          <DetailItem label={MODERATION_REASON_LABEL}>
            {listing.moderationReason ?? NO_REASON}
          </DetailItem>
        )}
        <DetailItem label={OPEN_COUNT_LABEL}>
          {report.openReportCount > 0 ? (
            <Link
              href={adminReportsHref(
                { ...NO_REPORT_FILTERS, listingId: listing.id, status: "open" },
                1,
              )}
              title={onlyListingLabel(listing.title)}
              className={LINK}
            >
              {openCountLine(report.openReportCount)}
            </Link>
          ) : (
            NO_OPEN_REPORTS
          )}
        </DetailItem>
        <DetailItem label={UPDATED_LABEL}>
          {formatDateTime(listing.updatedAt)}
        </DetailItem>
        <DetailItem label={DESCRIPTION_LABEL}>
          {listing.description ?? NO_DESCRIPTION}
        </DetailItem>
      </DetailList>
      <div className="flex flex-wrap gap-3">
        {!listing.isDeleted && (
          <Button asChild variant="outline" size="lg">
            <Link href={listingModerationHref(listing)}>{OPEN_MODERATION}</Link>
          </Button>
        )}
        <Button asChild variant="outline" size="lg">
          <Link
            href={adminReportsHref(
              { ...NO_REPORT_FILTERS, listingId: listing.id },
              1,
            )}
          >
            {ALL_REPORTS_OF_LISTING}
          </Link>
        </Button>
      </div>
    </StatsZone>
  );
}

/**
 * "Đã xử lý" and "Bác bỏ" for a report that is still open, with the one reminder that closing does
 * not hide the listing. A closed report is final, so the zone is not drawn for it. Both buttons
 * open the shared reason dialog of the page.
 */
export function ActionsZone({
  report,
  onClose,
}: {
  report: AdminListingReport;
  onClose: (report: AdminListingReport, action: CloseAction) => void;
}) {
  if (!canClose(report)) return null;
  return (
    <StatsZone title={ACTIONS_ZONE_TITLE}>
      <p className="text-sm text-muted-foreground">{CLOSE_REMINDER}</p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          size="lg"
          onClick={() => onClose(report, "resolve")}
        >
          {RESOLVE_BUTTON}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => onClose(report, "dismiss")}
        >
          {DISMISS_BUTTON}
        </Button>
      </div>
    </StatsZone>
  );
}
