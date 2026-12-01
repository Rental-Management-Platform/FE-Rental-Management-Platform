// What "Báo cáo của tôi" reads from its address, and how it writes one back (spec 0028, AC-13).
// Pure: no React, no router.

import type { ListingReportStatus } from "@/lib/api/types";
import { MY_REPORTS_PATH } from "./access";

/** `all` sends no `status`. The other three are the values of `GET /me/reports`. */
export type MyReportsStatus = ListingReportStatus | "all";

/** The statuses the API accepts, in the order of the tabs after "Tất cả". */
export const MY_REPORT_STATUSES: readonly ListingReportStatus[] = [
  "open",
  "resolved",
  "dismissed",
];

/**
 * The status an address asks for. A value the API would refuse (an unknown word, a second value,
 * nothing) acts as not set, so it is never sent: the page shows every report instead of a 400.
 */
export const parseMyReportsStatus = (raw: string | null): MyReportsStatus =>
  MY_REPORT_STATUSES.find((status) => status === raw) ?? "all";

/**
 * The address of one page of one status. Only what is set is written, and page 1 leaves its
 * parameter out, so the clean address is the one a person shares. A tab change passes page 1, which
 * is how it drops `page`.
 */
export function myReportsHref(status: MyReportsStatus, page: number): string {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query === "" ? MY_REPORTS_PATH : `${MY_REPORTS_PATH}?${query}`;
}
