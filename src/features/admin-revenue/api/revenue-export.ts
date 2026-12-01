import type { ApiClient } from "@/lib/api/client";
import { XLSX_TYPE, type RevenueExportDays } from "../revenue-export";

/**
 * `GET /orders/revenue/export?days=N` (api-for-frontend.md, 6.45): the Excel file of the revenue by
 * plan for the last `days` days ending today in Vietnam, as a `Blob`. It is not a query: it is read
 * on a press, never cached, and a second press makes a new file. The API checks `order:report` and
 * rereads the admin on every call, and an error is JSON, never a file. A 200 whose type is not the
 * spreadsheet is refused by the client as `INVALID_RESPONSE`.
 */
export const downloadRevenueExport = (
  api: ApiClient,
  days: RevenueExportDays,
  signal?: AbortSignal,
): Promise<Blob> =>
  api.getBlob("/orders/revenue/export", XLSX_TYPE, {
    query: { days },
    signal,
  });
