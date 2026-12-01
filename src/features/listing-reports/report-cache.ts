// What a send writes into the cache (spec 0028, AC-6 and AC-7). Pure: no React, no query client.

import type { ListingReport, Page } from "@/lib/api/types";
import { MY_REPORTS_PAGE_SIZE } from "./api/report-api";

/**
 * The answer of the open read (`GET /me/reports?listingId=...&status=open`) as it would be just
 * after the send: one open report. A send that succeeded passes the report it got back. A 409
 * `LISTING_REPORT_ALREADY_OPEN` passes nothing, because the backend names no report: the list is
 * empty but `total` says 1, and `total` is all the control reads. The next real read replaces it.
 */
export const openFlagAfterSend = (
  report?: ListingReport,
): Page<ListingReport> => ({
  items: report === undefined ? [] : [report],
  total: 1,
  page: 1,
  pageSize: MY_REPORTS_PAGE_SIZE,
});
