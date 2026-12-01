// What an admin may do with a report (scope #42). Pure: no React, no network.

import type { AdminListingReport } from "@/lib/api/types";

/** The two ways to close a report: "Đã xử lý" and "Bác bỏ". */
export type CloseAction = "resolve" | "dismiss";

/**
 * Only an `open` report can be closed. `resolved` and `dismissed` are final: the API never opens
 * them again and never edits them, so a closed row offers no button for it.
 */
export const canClose = (report: Pick<AdminListingReport, "status">): boolean =>
  report.status === "open";

/**
 * A listing that opens in the public page: shown and not deleted. A hidden listing answers 404
 * there, and a deleted one is gone, so neither gets a link.
 */
export const hasPublicPage = (
  listing: Pick<AdminListingReport["listing"], "status" | "isDeleted">,
): boolean => listing.status === "visible" && !listing.isDeleted;
