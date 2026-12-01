import { queryOptions } from "@tanstack/react-query";
import type { ApiClient } from "@/lib/api/client";
import type { MyReportsStatus } from "../report-filter";
import { MY_REPORTS_PAGE_SIZE, getMyReports } from "./report-api";
import { myReportsListKey } from "./report-keys";

/** Which page of which status the address asks for. */
export interface MyReportsParams {
  status: MyReportsStatus;
  page: number;
}

/**
 * One page of "Báo cáo của tôi" (`GET /me/reports`, spec 0028, AC-13): the reports this person
 * sent, newest first, in the order the API gives. Only a status that is set is sent, because the
 * API refuses any value outside its list. The first 403 renews the token once (AC-11).
 *
 * The previous page stays on screen while the next one loads, but only for the same status: rows of
 * another status under a changed tab would be a lie, so a tab change shows the skeleton. The default
 * `staleTime` of 0 is on purpose: an admin may close a report at any time, and nobody is told, so
 * the page reads again when it opens or the window gets focus.
 */
export const myReportsListQuery = (
  api: ApiClient,
  refreshToken: () => Promise<void>,
  { status, page }: MyReportsParams,
) =>
  queryOptions({
    queryKey: [
      ...myReportsListKey,
      { status, page, pageSize: MY_REPORTS_PAGE_SIZE },
    ] as const,
    queryFn: ({ signal }) =>
      getMyReports(
        api,
        refreshToken,
        {
          page,
          pageSize: MY_REPORTS_PAGE_SIZE,
          ...(status === "all" ? {} : { status }),
        },
        signal,
      ),
    placeholderData: (previous, previousQuery) =>
      previousQuery !== undefined && previousQuery.queryKey[2].status === status
        ? previous
        : undefined,
  });
