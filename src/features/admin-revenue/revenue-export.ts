// The Excel file of the revenue page (scope #43, spec 0027, api-for-frontend.md 6.45). Pure: no
// React, no network, no clock of its own. Every function that needs the day takes `today` as
// `todayInVietnam` writes it (`2026-12-01`). The file has a period of its own, chosen by type, and
// never follows the range of the page. The server works out the first and last day of a period, so
// nothing here computes an end date.
import type { DateOnly } from "@/lib/api/types";
import { defaultRange } from "@/lib/date-range";

/** The media type of an ok answer. Anything else behind a 200 is not the file. */
export const XLSX_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** The six ways the API takes a period, in the order the select lists them. */
export const EXPORT_TYPES = [
  "dayRange",
  "month",
  "quarter",
  "monthRange",
  "year",
  "yearRange",
] as const;
export type RevenueExportType = (typeof EXPORT_TYPES)[number];

/** The type the zone opens on: the last 30 days, as the file was before `type` existed. */
export const DEFAULT_EXPORT_TYPE: RevenueExportType = "dayRange";

const QUARTERS = ["1", "2", "3", "4"] as const;
export type ExportQuarter = (typeof QUARTERS)[number];

/**
 * A period as the API takes it. Every value is a string in the contract's pattern (`YYYY-MM-DD`,
 * `YYYY-MM`, `YYYY`, a quarter `1` to `4`), and a type carries only its own parameters. A day of a
 * day range is `""` while it is not chosen; such a period is never sent.
 */
export type RevenueExportPeriod =
  | { type: "dayRange"; from: string; to: string }
  | { type: "month"; month: string }
  | { type: "quarter"; year: string; quarter: ExportQuarter }
  | { type: "monthRange"; fromMonth: string; toMonth: string }
  | { type: "year"; year: string }
  | { type: "yearRange"; fromYear: string; toYear: string };

/**
 * The value a type opens with the first time it is chosen, from the day it is then: the last 30
 * days, this month, this quarter, January to this month, this year, last year to this year.
 */
export function seedPeriod(
  type: RevenueExportType,
  today: DateOnly,
): RevenueExportPeriod {
  const year = today.slice(0, 4);
  const month = today.slice(0, 7);
  switch (type) {
    case "dayRange":
      return { type, ...defaultRange(today) };
    case "month":
      return { type, month };
    case "quarter":
      return {
        type,
        year,
        quarter: QUARTERS[Math.floor((Number(today.slice(5, 7)) - 1) / 3)],
      };
    case "monthRange":
      return { type, fromMonth: `${year}-01`, toMonth: month };
    case "year":
      return { type, year };
    case "yearRange":
      return { type, fromYear: String(Number(year) - 1), toYear: year };
  }
}

/** The query of the request: `type` and exactly that type's parameters, all strings. */
export const periodQuery = (
  period: RevenueExportPeriod,
): Record<string, string> => ({ ...period });

/**
 * The name the browser saves the file under. `Content-Disposition` cannot be read across origins
 * (the backend does not expose it), so the page names the file from the period it sent, with the
 * table of contract 6.45 and no clock.
 */
export function revenueExportFileName(period: RevenueExportPeriod): string {
  switch (period.type) {
    case "dayRange":
      return `doanh-thu-${period.from}-den-${period.to}.xlsx`;
    case "month":
      return `doanh-thu-thang-${period.month}.xlsx`;
    case "quarter":
      return `doanh-thu-quy-${period.year}-Q${period.quarter}.xlsx`;
    case "monthRange":
      return `doanh-thu-thang-${period.fromMonth}-den-${period.toMonth}.xlsx`;
    case "year":
      return `doanh-thu-nam-${period.year}.xlsx`;
    case "yearRange":
      return `doanh-thu-nam-${period.fromYear}-den-${period.toYear}.xlsx`;
  }
}
