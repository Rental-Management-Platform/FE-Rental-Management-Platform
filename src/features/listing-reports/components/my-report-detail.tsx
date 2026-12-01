import {
  DetailItem,
  DetailList,
  RowDetail,
} from "@/components/detail/row-detail";
import type { ListingReport } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import {
  DETAIL_CLOSED_LABEL,
  DETAIL_LISTING_LABEL,
  DETAIL_NOTE_LABEL,
  DETAIL_REASON_LABEL,
  DETAIL_SENT_LABEL,
  DETAIL_STATUS_LABEL,
  DETAIL_TITLE,
  REASON_LABELS,
  STATUS_LABELS,
} from "../texts";

/**
 * "Xem chi tiết" of one report (spec 0028, AC-14): everything the row leaves out. The note is text
 * the person typed, so it is drawn as text with its line breaks, never as HTML, and it is left out
 * when there is none. A closed report shows the day it was closed (`updatedAt`). Nothing about an
 * admin is here, because the API sends none.
 */
export function MyReportDetail({
  report,
  size,
}: {
  report: ListingReport;
  size: "sm" | "lg";
}) {
  return (
    <RowDetail name={report.listing.title} title={DETAIL_TITLE} size={size}>
      <DetailList>
        <DetailItem label={DETAIL_LISTING_LABEL}>
          {report.listing.title}
        </DetailItem>
        <DetailItem label={DETAIL_REASON_LABEL}>
          {REASON_LABELS[report.reason]}
        </DetailItem>
        {report.note !== null && (
          <DetailItem label={DETAIL_NOTE_LABEL}>{report.note}</DetailItem>
        )}
        <DetailItem label={DETAIL_SENT_LABEL}>
          {formatDateTime(report.createdAt)}
        </DetailItem>
        <DetailItem label={DETAIL_STATUS_LABEL}>
          {STATUS_LABELS[report.status]}
        </DetailItem>
        {report.status !== "open" && (
          <DetailItem label={DETAIL_CLOSED_LABEL}>
            {formatDateTime(report.updatedAt)}
          </DetailItem>
        )}
      </DetailList>
    </RowDetail>
  );
}
