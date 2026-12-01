"use client";

import { useId } from "react";
import { DatePicker } from "@/components/form/date-picker";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  joinMonth,
  splitMonth,
  type RevenueExportPeriod,
  type RevenueExportType,
} from "../revenue-export";
import {
  EXPORT_DAY_PLACEHOLDER,
  EXPORT_FROM_DAY_LABEL,
  EXPORT_FROM_MONTH_LABEL,
  EXPORT_FROM_YEAR_LABEL,
  EXPORT_MONTH_LABEL,
  EXPORT_QUARTER_LABEL,
  EXPORT_TO_DAY_LABEL,
  EXPORT_TO_MONTH_LABEL,
  EXPORT_TO_YEAR_LABEL,
  EXPORT_YEAR_LABEL,
} from "../revenue-text";
import { MonthSelect, QuarterSelect, YearSelect } from "./period-selects";

type PeriodOf<T extends RevenueExportType> = Extract<
  RevenueExportPeriod,
  { type: T }
>;

interface FieldsProps<T extends RevenueExportType> {
  period: PeriodOf<T>;
  onChange: (next: RevenueExportPeriod) => void;
  disabled: boolean;
}

/**
 * The fields of the chosen type of period (spec 0027): two days, a month, a quarter, two months, a
 * year or two years. Each type shows only its own fields, and a change gives the whole period back
 * with the parameters of that type only.
 */
export function ExportPeriodFields({
  period,
  onChange,
  disabled,
}: FieldsProps<RevenueExportType> & { period: RevenueExportPeriod }) {
  switch (period.type) {
    case "dayRange":
      return (
        <DayRangeFields
          period={period}
          onChange={onChange}
          disabled={disabled}
        />
      );
    case "month":
      return (
        <MonthFields period={period} onChange={onChange} disabled={disabled} />
      );
    case "quarter":
      return (
        <QuarterFields
          period={period}
          onChange={onChange}
          disabled={disabled}
        />
      );
    case "monthRange":
      return (
        <MonthRangeFields
          period={period}
          onChange={onChange}
          disabled={disabled}
        />
      );
    case "year":
      return (
        <YearFields period={period} onChange={onChange} disabled={disabled} />
      );
    case "yearRange":
      return (
        <YearRangeFields
          period={period}
          onChange={onChange}
          disabled={disabled}
        />
      );
  }
}

function DayRangeFields({
  period,
  onChange,
  disabled,
}: FieldsProps<"dayRange">) {
  const fromId = useId();
  const toId = useId();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
      <Field>
        <FieldLabel htmlFor={fromId}>{EXPORT_FROM_DAY_LABEL}</FieldLabel>
        <DatePicker
          id={fromId}
          placeholder={EXPORT_DAY_PLACEHOLDER}
          value={period.from}
          onChange={(from) => onChange({ ...period, from })}
          disabled={disabled}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={toId}>{EXPORT_TO_DAY_LABEL}</FieldLabel>
        <DatePicker
          id={toId}
          placeholder={EXPORT_DAY_PLACEHOLDER}
          value={period.to}
          onChange={(to) => onChange({ ...period, to })}
          disabled={disabled}
        />
      </Field>
    </div>
  );
}

// A month is two selects, the month and then the year, joined as `YYYY-MM`. It draws the two fields
// and nothing around them, so the caller sets the grid.
function MonthYearFields({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (month: string) => void;
  disabled: boolean;
}) {
  const monthId = useId();
  const yearId = useId();
  const { year, month } = splitMonth(value);
  return (
    <>
      <Field>
        <FieldLabel htmlFor={monthId}>{EXPORT_MONTH_LABEL}</FieldLabel>
        <MonthSelect
          id={monthId}
          value={month}
          onChange={(next) => onChange(joinMonth(year, next))}
          disabled={disabled}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={yearId}>{EXPORT_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={yearId}
          value={year}
          onChange={(next) => onChange(joinMonth(next, month))}
          disabled={disabled}
        />
      </Field>
    </>
  );
}

function MonthFields({ period, onChange, disabled }: FieldsProps<"month">) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:max-w-xl">
      <MonthYearFields
        value={period.month}
        onChange={(month) => onChange({ ...period, month })}
        disabled={disabled}
      />
    </div>
  );
}

function QuarterFields({ period, onChange, disabled }: FieldsProps<"quarter">) {
  const quarterId = useId();
  const yearId = useId();
  return (
    <div className="grid grid-cols-2 gap-4 lg:max-w-xl">
      <Field>
        <FieldLabel htmlFor={quarterId}>{EXPORT_QUARTER_LABEL}</FieldLabel>
        <QuarterSelect
          id={quarterId}
          value={period.quarter}
          onChange={(quarter) => onChange({ ...period, quarter })}
          disabled={disabled}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={yearId}>{EXPORT_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={yearId}
          value={period.year}
          onChange={(year) => onChange({ ...period, year })}
          disabled={disabled}
        />
      </Field>
    </div>
  );
}

// Each end of a month range is a group named by its legend, so the two "Tháng" and the two "Năm"
// are told apart by a screen reader.
function MonthRangeFields({
  period,
  onChange,
  disabled,
}: FieldsProps<"monthRange">) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
      <FieldSet className="min-w-0 gap-0">
        <FieldLegend variant="label">{EXPORT_FROM_MONTH_LABEL}</FieldLegend>
        <div className="grid grid-cols-2 gap-4">
          <MonthYearFields
            value={period.fromMonth}
            onChange={(fromMonth) => onChange({ ...period, fromMonth })}
            disabled={disabled}
          />
        </div>
      </FieldSet>
      <FieldSet className="min-w-0 gap-0">
        <FieldLegend variant="label">{EXPORT_TO_MONTH_LABEL}</FieldLegend>
        <div className="grid grid-cols-2 gap-4">
          <MonthYearFields
            value={period.toMonth}
            onChange={(toMonth) => onChange({ ...period, toMonth })}
            disabled={disabled}
          />
        </div>
      </FieldSet>
    </div>
  );
}

function YearFields({ period, onChange, disabled }: FieldsProps<"year">) {
  const yearId = useId();
  return (
    <Field className="sm:w-60">
      <FieldLabel htmlFor={yearId}>{EXPORT_YEAR_LABEL}</FieldLabel>
      <YearSelect
        id={yearId}
        value={period.year}
        onChange={(year) => onChange({ ...period, year })}
        disabled={disabled}
      />
    </Field>
  );
}

function YearRangeFields({
  period,
  onChange,
  disabled,
}: FieldsProps<"yearRange">) {
  const fromId = useId();
  const toId = useId();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
      <Field>
        <FieldLabel htmlFor={fromId}>{EXPORT_FROM_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={fromId}
          value={period.fromYear}
          onChange={(fromYear) => onChange({ ...period, fromYear })}
          disabled={disabled}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={toId}>{EXPORT_TO_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={toId}
          value={period.toYear}
          onChange={(toYear) => onChange({ ...period, toYear })}
          disabled={disabled}
        />
      </Field>
    </div>
  );
}
