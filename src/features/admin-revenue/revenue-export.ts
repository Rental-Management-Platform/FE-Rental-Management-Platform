// The Excel file of the revenue page (scope #43, spec 0027, api-for-frontend.md 6.45). Pure: no
// React, no network, no clock of its own. Every function that needs the day takes `today` as
// `todayInVietnam` writes it (`2026-12-01`). The file has a period of its own, chosen by type, and
// never follows the range of the page. The server works out the first and last day of a period, so
// nothing here computes an end date.
import type { DateOnly } from "@/lib/api/types";
import { defaultRange } from "@/lib/date-range";
import {
  EXPORT_DAY_AFTER_TODAY,
  EXPORT_DAY_ORDER,
  EXPORT_MONTH_NOT_BEGUN,
  EXPORT_MONTH_ORDER,
  EXPORT_PICK_FROM_DAY,
  EXPORT_PICK_TO_DAY,
  EXPORT_QUARTER_NOT_BEGUN,
  EXPORT_TO_MONTH_NOT_BEGUN,
  EXPORT_YEAR_ORDER,
} from "./revenue-text";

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

/** The value of the type select back to a type, or `null` for anything the API would refuse. */
export const parseExportType = (value: string): RevenueExportType | null =>
  EXPORT_TYPES.find((type) => type === value) ?? null;

export const EXPORT_QUARTERS = ["1", "2", "3", "4"] as const;
export type ExportQuarter = (typeof EXPORT_QUARTERS)[number];

/** The value of the quarter select back to a quarter, or `null`. */
export const parseQuarter = (value: string): ExportQuarter | null =>
  EXPORT_QUARTERS.find((quarter) => quarter === value) ?? null;

/** The two digit months of the month select, `01` to `12`. */
export const EXPORT_MONTHS = Array.from({ length: 12 }, (_, index) =>
  String(index + 1).padStart(2, "0"),
);

/** How many years the year selects list: this year and the four before it. */
const EXPORT_YEAR_COUNT = 5;

/** The years on offer, this year first, as the year selects list them. `today` is `YYYY-MM-DD`. */
export const exportYears = (today: DateOnly): string[] =>
  Array.from({ length: EXPORT_YEAR_COUNT }, (_, index) =>
    String(Number(today.slice(0, 4)) - index),
  );

/** `2026-11` into its year (`2026`) and month (`11`). Text that is not a month gives `""` parts. */
export function splitMonth(value: string): { year: string; month: string } {
  const [year = "", month = ""] = value.split("-");
  return { year, month };
}

/** The year and the month of the two selects back to `YYYY-MM`. */
export const joinMonth = (year: string, month: string): string =>
  `${year}-${month}`;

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
        quarter:
          EXPORT_QUARTERS[Math.floor((Number(today.slice(5, 7)) - 1) / 3)],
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
 * The places an error can be written under: one for each parameter the zone shows. A month is one
 * slot (`month`, under the pair of selects), because the API takes it as one parameter.
 */
export type ExportSlot =
  | "from"
  | "to"
  | "month"
  | "quarter"
  | "year"
  | "fromMonth"
  | "toMonth"
  | "fromYear"
  | "toYear";

/** The error of each slot of the chosen type. An empty object means the period can be sent. */
export type ExportFieldErrors = Partial<Record<ExportSlot, string>>;

/** The slots a type shows, so an answer of the server can be put under the right field. */
export function exportSlots(type: RevenueExportType): readonly ExportSlot[] {
  switch (type) {
    case "dayRange":
      return ["from", "to"];
    case "month":
      return ["month"];
    case "quarter":
      return ["quarter", "year"];
    case "monthRange":
      return ["fromMonth", "toMonth"];
    case "year":
      return ["year"];
    case "yearRange":
      return ["fromYear", "toYear"];
  }
}

// The month a quarter starts in, as `YYYY-MM`.
const quarterStart = (year: string, quarter: ExportQuarter): string =>
  joinMonth(year, String((Number(quarter) - 1) * 3 + 1).padStart(2, "0"));

/**
 * Whether a period can be sent, as the errors by slot (spec 0027, AC-5 and AC-6): a day not chosen,
 * an end before its start, an end day after today, and a month or a quarter that has not begun. The
 * month, quarter or year that is running is allowed. It works out only the first day of a month or
 * a quarter to compare with `today`, never an end date, and it sets no limit on the length of a day
 * range, because the export has none (the 366 day limit of the range bar does not apply). Days and
 * months in the contract's pattern compare as text.
 */
export function checkPeriod(
  period: RevenueExportPeriod,
  today: DateOnly,
): ExportFieldErrors {
  const thisMonth = today.slice(0, 7);
  switch (period.type) {
    case "dayRange": {
      const { from, to } = period;
      if (from === "") {
        return {
          from: EXPORT_PICK_FROM_DAY,
          ...(to === "" ? { to: EXPORT_PICK_TO_DAY } : {}),
        };
      }
      if (to === "") return { to: EXPORT_PICK_TO_DAY };
      if (to < from) return { to: EXPORT_DAY_ORDER };
      if (to > today) return { to: EXPORT_DAY_AFTER_TODAY };
      return {};
    }
    case "month":
      return period.month > thisMonth ? { month: EXPORT_MONTH_NOT_BEGUN } : {};
    case "quarter":
      return quarterStart(period.year, period.quarter) > thisMonth
        ? { quarter: EXPORT_QUARTER_NOT_BEGUN }
        : {};
    case "monthRange":
      if (period.toMonth < period.fromMonth) {
        return { toMonth: EXPORT_MONTH_ORDER };
      }
      return period.toMonth > thisMonth
        ? { toMonth: EXPORT_TO_MONTH_NOT_BEGUN }
        : {};
    case "year":
      return {};
    case "yearRange":
      return period.toYear < period.fromYear
        ? { toYear: EXPORT_YEAR_ORDER }
        : {};
  }
}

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
