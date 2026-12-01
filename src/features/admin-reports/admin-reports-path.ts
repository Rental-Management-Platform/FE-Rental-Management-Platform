// Where the reports on listings live, for an admin (scope #42). Pure: no React, no router.

/**
 * The queue of reports (`GET /moderation/listing-reports`, permission `report:moderate`). The admin
 * tool "Báo cáo tin" and every link back to the clean list use this one constant.
 */
export const ADMIN_REPORTS_PATH = "/admin/reports";

/**
 * The page of one report. The `id` is the id of the REPORT, never of the listing, so the bell of
 * the notifications (#44) can open a report from the `target.id` of a `listing_report`.
 */
export const adminReportPath = (id: string) =>
  `${ADMIN_REPORTS_PATH}/${encodeURIComponent(id)}`;

/**
 * The id of the heading above the rows. A write that makes the row leave the list (a status tab is
 * chosen and the row no longer matches) sends focus here, because the button that opened the dialog
 * is gone.
 */
export const RESULTS_HEADING_ID = "admin-reports-title";

/** The status heading of the report page, where focus goes when a close removes its buttons. */
export const DETAIL_HEADING_ID = "admin-report-status";
