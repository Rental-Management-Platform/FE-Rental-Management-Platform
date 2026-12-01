// What the report queue reads from its address, and how it writes one back (scope #42). Pure: no
// React, no router.

import type {
  ListingReportReason,
  ListingReportStatus,
  Uuid,
} from "@/lib/api/types";
import { isUuid } from "@/lib/is-uuid";
import { ADMIN_REPORTS_PATH } from "./admin-reports-path";

/** `all` sends no `status`. The other three are the values of `GET /moderation/listing-reports`. */
export type StatusFilter = ListingReportStatus | "all";

/** `all` sends no `reason`. The other five are the codes of a report. */
export type ReasonFilter = ListingReportReason | "all";

/**
 * Every filter of `GET /moderation/listing-reports` (api-for-frontend.md, 6.44). `all` and `null`
 * mean "not sent". The address is the only owner of this state. `listingId` and `reporterId` have
 * no field of their own (an id is not something a person types): a link on a row sets them.
 */
export interface ReportFilters {
  status: StatusFilter;
  reason: ReasonFilter;
  /** The id of the LISTING (not of a report). */
  listingId: Uuid | null;
  reporterId: Uuid | null;
}

/** What the page shows with a clean address: every report, newest first, as the API answers. */
export const NO_REPORT_FILTERS: ReportFilters = {
  status: "all",
  reason: "all",
  listingId: null,
  reporterId: null,
};

export const REPORT_STATUSES: readonly ListingReportStatus[] = [
  "open",
  "resolved",
  "dismissed",
];

export const REPORT_REASONS: readonly ListingReportReason[] = [
  "false_info",
  "scam",
  "unavailable",
  "inappropriate",
  "other",
];

/**
 * The filters an address asks for. A value the API would refuse (an unknown status or reason, an
 * id that is not a UUID) is treated as if it were not there, so it is never sent. An id with the
 * right shape that belongs to nobody is kept: the API answers it with an empty list.
 */
export function parseReportFilters(
  read: (name: string) => string | null,
): ReportFilters {
  const status = REPORT_STATUSES.find((value) => value === read("status"));
  const reason = REPORT_REASONS.find((value) => value === read("reason"));
  const listingId = read("listingId");
  const reporterId = read("reporterId");
  return {
    status: status ?? "all",
    reason: reason ?? "all",
    listingId: listingId !== null && isUuid(listingId) ? listingId : null,
    reporterId: reporterId !== null && isUuid(reporterId) ? reporterId : null,
  };
}

export const sameFilters = (a: ReportFilters, b: ReportFilters): boolean =>
  a.status === b.status &&
  a.reason === b.reason &&
  a.listingId === b.listingId &&
  a.reporterId === b.reporterId;

/** True when anything is filtered. */
export const hasFilters = (filters: ReportFilters): boolean =>
  !sameFilters(filters, NO_REPORT_FILTERS);

/**
 * The address of one page of one set of filters. Only what is set is written, and page 1 leaves
 * its parameter out, so the clean address is the one a person shares.
 */
export function adminReportsHref(filters: ReportFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.reason !== "all") params.set("reason", filters.reason);
  if (filters.listingId !== null) params.set("listingId", filters.listingId);
  if (filters.reporterId !== null) params.set("reporterId", filters.reporterId);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query === "" ? ADMIN_REPORTS_PATH : `${ADMIN_REPORTS_PATH}?${query}`;
}
