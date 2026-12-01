// The way from a report to the page that can hide its listing (scope #42). Pure: no React.

import {
  adminListingsHref,
  cleanQuery,
} from "@/features/admin-listings/moderation-filter";
import type { AdminListingReport } from "@/lib/api/types";

/**
 * The address of "Kiểm duyệt tin" (#21) narrowed to the listing of a report. That page filters by
 * landlord and by a search text, not by listing id, so the link carries the landlord of the listing
 * and its title as the search text. The API reads only the first 6 words of the text, and every
 * one of them is in this title, so the listing is always in the answer, next to the few others of
 * the same landlord whose titles begin the same way. A report only records: it never hides the
 * listing, and hiding is a separate call made on that page.
 */
export function listingModerationHref(
  listing: Pick<AdminListingReport["listing"], "title" | "landlord">,
): string {
  return adminListingsHref(
    {
      status: "all",
      landlordId: listing.landlord.id,
      q: cleanQuery(listing.title),
    },
    1,
  );
}
