import { CheckIcon, ClockIcon, Trash2Icon, XIcon } from "lucide-react";
import { ModerationStatus } from "@/features/admin-listings/components/moderation-status";
import { Badge } from "@/components/ui/badge";
import type { AdminListingReport } from "@/lib/api/types";
import { LISTING_DELETED, STATUS_LABELS } from "../admin-reports-text";

/**
 * The state of a report: words with an icon, never color alone. "Đang chờ" is the one that needs
 * an admin, so it is the warm one; the two closed states are final and quiet. `labels` replaces the
 * words and keeps the icons and the colors: "Báo cáo của tôi" (spec 0028) shows the same badge in
 * the words of the person who sent the report.
 */
export function ReportStatus({
  status,
  labels = STATUS_LABELS,
}: {
  status: AdminListingReport["status"];
  labels?: Record<AdminListingReport["status"], string>;
}) {
  if (status === "open") {
    return (
      <Badge variant="warning">
        <ClockIcon data-icon="inline-start" aria-hidden="true" />
        {labels.open}
      </Badge>
    );
  }
  if (status === "resolved") {
    return (
      <Badge variant="success">
        <CheckIcon data-icon="inline-start" aria-hidden="true" />
        {labels.resolved}
      </Badge>
    );
  }
  return (
    <Badge variant="secondary">
      <XIcon data-icon="inline-start" aria-hidden="true" />
      {labels.dismissed}
    </Badge>
  );
}

/**
 * The state of the reported listing, drawn on the row because a report never hides it (api 6.44):
 * an admin has to see at a glance whether the listing is still showing before closing the report.
 * A deleted listing still shows in the queue and has no status worth showing, so it says so alone.
 * The three statuses are the badges of "Kiểm duyệt tin", so the words are the same on both pages.
 */
export function ReportListingState({
  listing,
}: {
  listing: Pick<AdminListingReport["listing"], "status" | "isDeleted">;
}) {
  if (listing.isDeleted) {
    return (
      <Badge variant="outline">
        <Trash2Icon data-icon="inline-start" aria-hidden="true" />
        {LISTING_DELETED}
      </Badge>
    );
  }
  return <ModerationStatus listing={listing} />;
}
