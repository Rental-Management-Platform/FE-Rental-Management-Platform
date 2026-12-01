"use client";

import type { ComponentProps } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { todayInVietnam } from "@/lib/date-range";
import {
  EXPORT_MONTHS,
  EXPORT_QUARTERS,
  exportYears,
  parseQuarter,
  type ExportQuarter,
} from "../revenue-export";
import { exportMonthOption, exportQuarterOption } from "../revenue-text";

// What every select of the zone takes besides its value: the id that its label points at, whether
// it is off, and the two attributes that tie an error to it. They land on the trigger.
type TriggerProps = Pick<
  ComponentProps<typeof SelectTrigger>,
  "id" | "disabled" | "aria-invalid" | "aria-describedby"
>;

/**
 * The year of a period: this year and the four before it, newest first, with the year of Vietnam
 * read at render (spec 0027). One select serves a year, a quarter, a year range and the year part
 * of a month.
 */
export function YearSelect({
  value,
  onChange,
  ...trigger
}: TriggerProps & { value: string; onChange: (year: string) => void }) {
  const years = exportYears(todayInVietnam(new Date()));
  return (
    <Select value={value} onValueChange={onChange} disabled={trigger.disabled}>
      <SelectTrigger size="lg" {...trigger}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {years.map((year) => (
          <SelectItem key={year} value={year}>
            {year}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** The month of a period, "Tháng 1" to "Tháng 12", as the two digits the API wants (`01`). */
export function MonthSelect({
  value,
  onChange,
  ...trigger
}: TriggerProps & { value: string; onChange: (month: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange} disabled={trigger.disabled}>
      <SelectTrigger size="lg" {...trigger}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {EXPORT_MONTHS.map((month) => (
          <SelectItem key={month} value={month}>
            {exportMonthOption(month)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** The quarter of a year, "Quý 1" to "Quý 4". */
export function QuarterSelect({
  value,
  onChange,
  ...trigger
}: TriggerProps & {
  value: ExportQuarter;
  onChange: (quarter: ExportQuarter) => void;
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        const quarter = parseQuarter(next);
        if (quarter !== null) onChange(quarter);
      }}
      disabled={trigger.disabled}
    >
      <SelectTrigger size="lg" {...trigger}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {EXPORT_QUARTERS.map((quarter) => (
          <SelectItem key={quarter} value={quarter}>
            {exportQuarterOption(quarter)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
