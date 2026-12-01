import type { AdminListingReport, Page } from "@/lib/api/types";

// A pure edit of one cached page of the report list. It never changes its input, and it leaves a
// page alone when it does not hold the row. A page edited here is read again right after, so this
// only makes the screen right in the meantime, and right if that read fails (scope #42).

/**
 * The page after the server answered for one report: the row is replaced by the answer, which is
 * the whole report after the close (`status` and `resolution` come from the server, nothing is
 * worked out here). A row that no longer fits a status tab leaves the page when the list is read
 * again, because that read is the truth for the filter.
 */
export function withAnswer(
  page: Page<AdminListingReport>,
  answer: AdminListingReport,
): Page<AdminListingReport> {
  if (!page.items.some((item) => item.id === answer.id)) return page;
  return {
    ...page,
    items: page.items.map((item) => (item.id === answer.id ? answer : item)),
  };
}
