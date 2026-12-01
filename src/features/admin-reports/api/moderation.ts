import { queryOptions } from "@tanstack/react-query";
import type { ApiClient } from "@/lib/api/client";
import type { AdminListingReport, Page, Uuid } from "@/lib/api/types";
import { sameFilters, type ReportFilters } from "../report-filter";
import { adminReportKey, adminReportsListKey } from "./admin-reports-keys";

/** Twenty rows a page: the API default (it allows 50 at most). */
export const ADMIN_REPORTS_PAGE_SIZE = 20;

/** Which page of which filters the address asks for. */
export interface AdminReportsParams extends ReportFilters {
  page: number;
}

/**
 * `GET /moderation/listing-reports` (`report:moderate`, api-for-frontend.md 6.44): the reports of
 * every person in every state, those of a hidden or deleted listing and of a locked reporter
 * included, newest first. Only a filter that is set is sent: the API refuses a value outside its
 * list and any other parameter. The rows keep the order the API gave.
 */
export const fetchReports = (
  api: ApiClient,
  params: AdminReportsParams,
  signal?: AbortSignal,
) =>
  api.get<Page<AdminListingReport>>("/moderation/listing-reports", {
    query: {
      page: params.page,
      pageSize: ADMIN_REPORTS_PAGE_SIZE,
      ...(params.status === "all" ? {} : { status: params.status }),
      ...(params.reason === "all" ? {} : { reason: params.reason }),
      ...(params.listingId === null ? {} : { listingId: params.listingId }),
      ...(params.reporterId === null ? {} : { reporterId: params.reporterId }),
    },
    signal,
  });

/**
 * One page of the list. The previous page stays on screen while the next one loads, but only when
 * the filters are the same: rows of other filters under a changed filter would be a lie. The
 * default `staleTime` of 0 is on purpose: a report sent since shows up when the page opens or the
 * window gets focus, because nobody is told when one arrives (api 6.44).
 */
export const adminReportsListQuery = (
  api: ApiClient,
  params: AdminReportsParams,
) =>
  queryOptions({
    queryKey: adminReportsListKey({
      ...params,
      pageSize: ADMIN_REPORTS_PAGE_SIZE,
    }),
    queryFn: ({ signal }) => fetchReports(api, params, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery !== undefined &&
      sameFilters(previousQuery.queryKey[3], params)
        ? previous
        : undefined,
  });

/**
 * `GET /moderation/listing-reports/:id` (`report:moderate`, 6.44): one report, with the description
 * of its listing, which the list leaves out. `:id` is the id of the REPORT. A 404
 * `LISTING_REPORT_NOT_FOUND` is a state of the page, not a failure to retry.
 */
export const fetchReport = (api: ApiClient, id: Uuid, signal?: AbortSignal) =>
  api.get<AdminListingReport>(
    `/moderation/listing-reports/${encodeURIComponent(id)}`,
    { signal },
  );

export const adminReportQuery = (api: ApiClient, id: Uuid) =>
  queryOptions({
    queryKey: adminReportKey(id),
    queryFn: ({ signal }) => fetchReport(api, id, signal),
  });

/**
 * `POST /moderation/listing-reports/:id/resolve` (`report:moderate`, 6.44): an `open` report becomes
 * `resolved`. The body is only the reason (1 to 500 characters, required). The answer is the whole
 * report after the close, with the description. It changes nothing about the listing.
 */
export const resolveReport = (api: ApiClient, id: Uuid, reason: string) =>
  api.post<AdminListingReport>(
    `/moderation/listing-reports/${encodeURIComponent(id)}/resolve`,
    { reason },
  );

/** `POST .../dismiss` (6.44): the same body and the same answer, the report becomes `dismissed`. */
export const dismissReport = (api: ApiClient, id: Uuid, reason: string) =>
  api.post<AdminListingReport>(
    `/moderation/listing-reports/${encodeURIComponent(id)}/dismiss`,
    { reason },
  );
