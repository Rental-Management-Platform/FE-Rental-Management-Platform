// The Excel file of the revenue page (scope #43, api-for-frontend.md 6.45). Pure: no React, no
// network, no clock. The file covers the last N days ending today in Vietnam, a choice of its own
// that has nothing to do with the range of the page.

/** The only periods the API accepts. Any other `days` (or a stray param) is a 400. */
export const EXPORT_DAYS = [7, 30, 90, 365] as const;
export type RevenueExportDays = (typeof EXPORT_DAYS)[number];

/** What the API assumes when `days` is left out, and what the choice starts on. */
export const DEFAULT_EXPORT_DAYS: RevenueExportDays = 30;

/** The media type of an ok answer. Anything else behind a 200 is not the file. */
export const XLSX_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** The value of the choice back to a period, or `null` for anything the API would refuse. */
export const parseExportDays = (value: string): RevenueExportDays | null =>
  EXPORT_DAYS.find((days) => String(days) === value) ?? null;

/**
 * The name the browser saves the file under. `Content-Disposition` cannot be read across origins
 * (the backend does not expose it), so the page names the file: `today` is the day in Vietnam, as
 * `todayInVietnam` writes it (`2026-11-30`).
 */
export const revenueExportFileName = (days: RevenueExportDays, today: string) =>
  `doanh-thu-${days}-ngay-${today}.xlsx`;
