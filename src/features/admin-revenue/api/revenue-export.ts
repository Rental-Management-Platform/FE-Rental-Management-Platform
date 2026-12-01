import type { ApiClient } from "@/lib/api/client";
import {
  periodQuery,
  XLSX_TYPE,
  type RevenueExportPeriod,
} from "../revenue-export";

/**
 * `GET /orders/revenue/export?type=...` (api-for-frontend.md, 6.45): the Excel file of the revenue
 * by plan for one period, as a `Blob`. The query is `type` and exactly that type's parameters
 * (`periodQuery`); `days` no longer exists. It is not a query: it is read on a press, never cached,
 * and a second press makes a new file. The API checks `order:report` and rereads the admin on every
 * call, and an error is JSON, never a file. A 200 whose type is not the spreadsheet is refused by
 * the client as `INVALID_RESPONSE`.
 */
export const downloadRevenueExport = (
  api: ApiClient,
  period: RevenueExportPeriod,
  signal?: AbortSignal,
): Promise<Blob> =>
  api.getBlob("/orders/revenue/export", XLSX_TYPE, {
    query: periodQuery(period),
    signal,
  });
