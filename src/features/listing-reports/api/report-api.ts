import type { ApiClient } from "@/lib/api/client";
import type { ListingReport, SendReportInput, Uuid } from "@/lib/api/types";

/**
 * `POST /listings/:id/reports` (api-for-frontend.md, 6.44). `listingId` is the `id` (a UUID) of the
 * listing from the server read, never the `slug-code` or the `code`: those answer 400 `INVALID_ID`,
 * and every call counts toward the limit of 10 an hour. The answer is the report as its sender sees
 * it, with `status: "open"`.
 *
 * Nothing retries a send by itself: a second call that reaches the rate limiter would count again.
 */
export function sendReport(
  api: ApiClient,
  listingId: Uuid,
  input: SendReportInput,
): Promise<ListingReport> {
  return api.post<ListingReport>(`/listings/${listingId}/reports`, input);
}
