import type { Uuid } from "@/lib/api/types";

/**
 * The prefix of every cached read of the reports a person sent (spec 0028). The whole cache is
 * emptied when the session ends, so no key carries the viewer.
 */
export const myReportsKey = ["my-reports"] as const;

/**
 * The flag "this person has an open report about this listing": a read of the list with
 * `listingId` and `status=open`, where `total` above 0 means yes (AC-2).
 */
export const openReportKey = (listingId: Uuid) =>
  [...myReportsKey, "open", listingId] as const;

/**
 * The prefix of every list entry of "Báo cáo của tôi" (AC-13). A send marks all of them out of
 * date by this key, so the page reads again the next time it opens.
 */
export const myReportsListKey = [...myReportsKey, "list"] as const;
