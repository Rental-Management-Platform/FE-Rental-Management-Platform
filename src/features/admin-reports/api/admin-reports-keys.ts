import type { Uuid } from "@/lib/api/types";
import type { ReportFilters } from "../report-filter";

/**
 * The cache keys of the report screens (scope #42). The session clears the cache when it changes,
 * so no key needs a user id. Everything starts with `adminReportsKey`, so one call can mark every
 * list page and every open report out of date together after a close.
 */
export const adminReportsKey = ["admin", "reports"] as const;

/** Every page of every filter. A cached page is edited under this prefix, never under the one above, because it also holds reports of one id. */
export const adminReportsListsKey = [...adminReportsKey, "list"] as const;

/** One page of one set of filters. */
export const adminReportsListKey = (
  params: ReportFilters & { page: number; pageSize: number },
) => [...adminReportsListsKey, params] as const;

/** One report, by the id of the REPORT. */
export const adminReportKey = (id: Uuid) =>
  [...adminReportsKey, "detail", id] as const;
