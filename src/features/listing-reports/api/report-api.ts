import type { ApiClient } from "@/lib/api/client";
import { retryAfterRefresh } from "@/lib/api/retry-after-refresh";
import type {
  ListingReport,
  ListingReportStatus,
  Page,
  SendReportInput,
  Uuid,
} from "@/lib/api/types";

/** How many rows "Báo cáo của tôi" asks for in one page. */
export const MY_REPORTS_PAGE_SIZE = 20;

/**
 * `POST /listings/:id/reports` (api-for-frontend.md, 6.44). `listingId` is the `id` (a UUID) of the
 * listing from the server read, never the `slug-code` or the `code`: those answer 400 `INVALID_ID`,
 * and every call counts toward the limit of 10 an hour. The answer is the report as its sender sees
 * it, with `status: "open"`.
 *
 * Nothing retries a send by itself, with one exception (spec 0028, AC-11). A token issued before
 * 2026-11-30 has no `report:*` key, so the first call answers 403 `PERMISSION_DENIED` although the
 * session shows the permission. That first 403 renews the token and calls once more. It is safe:
 * the backend answers that 403 before the rate limiter and before any write, so the second call
 * cannot make a duplicate and the first one never counted.
 */
export function sendReport(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  listingId: Uuid,
  input: SendReportInput,
): Promise<ListingReport> {
  return retryAfterRefresh(
    () => api.post<ListingReport>(`/listings/${listingId}/reports`, input),
    refreshToken,
  );
}

/** What `GET /me/reports` takes. Any other parameter is a 400, and nothing here is required. */
export interface MyReportsQuery {
  page?: number;
  pageSize?: number;
  status?: ListingReportStatus;
  listingId?: Uuid;
}

/**
 * `GET /me/reports` (api-for-frontend.md, 6.44): the reports the caller sent, newest first. With
 * `listingId` and `status: "open"` it is the flag "already reported" of one listing, and `total`
 * above 0 means yes. The read needs `report:read`, and a token that predates the key answers 403
 * until it is renewed, so the first 403 renews it and reads once more (spec 0028, AC-11).
 *
 * Inside a `queryFn`, pass the `signal` TanStack gives you.
 */
export function getMyReports(
  api: ApiClient,
  refreshToken: () => Promise<void>,
  query: MyReportsQuery,
  signal?: AbortSignal,
): Promise<Page<ListingReport>> {
  return retryAfterRefresh(
    () =>
      api.get<Page<ListingReport>>("/me/reports", {
        query: { ...query },
        signal,
      }),
    refreshToken,
    signal,
  );
}
