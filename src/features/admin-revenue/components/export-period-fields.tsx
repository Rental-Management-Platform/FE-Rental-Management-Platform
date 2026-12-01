"use client";

import { useId } from "react";
import { DatePicker } from "@/components/form/date-picker";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  joinMonth,
  splitMonth,
  type ExportFieldErrors,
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
  /** The message under each field, by slot. A field with no entry has no error. */
  errors: ExportFieldErrors;
  onChange: (next: RevenueExportPeriod) => void;
  disabled: boolean;
}

// What ties an error to its control: the control is marked invalid and described by the message.
const invalidProps = (error: string | undefined, errorId: string) => ({
  "aria-invalid": error !== undefined || undefined,
  "aria-describedby": error === undefined ? undefined : errorId,
});

/**
 * The fields of the chosen type of period (spec 0027): two days, a month, a quarter, two months, a
 * year or two years. Each type shows only its own fields, and a change gives the whole period back
 * with the parameters of that type only. An error is written under its field.
 */
export function ExportPeriodFields(
  props: Omit<FieldsProps<RevenueExportType>, "period"> & {
    period: RevenueExportPeriod;
  },
) {
  const { period, ...rest } = props;
  switch (period.type) {
    case "dayRange":
      return <DayRangeFields period={period} {...rest} />;
    case "month":
      return <MonthFields period={period} {...rest} />;
    case "quarter":
      return <QuarterFields period={period} {...rest} />;
    case "monthRange":
      return <MonthRangeFields period={period} {...rest} />;
    case "year":
      return <YearFields period={period} {...rest} />;
    case "yearRange":
      return <YearRangeFields period={period} {...rest} />;
  }
}

function DayRangeFields({
  period,
  errors,
  onChange,
  disabled,
}: FieldsProps<"dayRange">) {
  const fromId = useId();
  const toId = useId();
  const fromErrorId = useId();
  const toErrorId = useId();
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
          {...invalidProps(errors.from, fromErrorId)}
        />
        {errors.from && <FieldError id={fromErrorId}>{errors.from}</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor={toId}>{EXPORT_TO_DAY_LABEL}</FieldLabel>
        <DatePicker
          id={toId}
          placeholder={EXPORT_DAY_PLACEHOLDER}
          value={period.to}
          onChange={(to) => onChange({ ...period, to })}
          disabled={disabled}
          {...invalidProps(errors.to, toErrorId)}
        />
        {errors.to && <FieldError id={toErrorId}>{errors.to}</FieldError>}
      </Field>
    </div>
  );
}

// A month is two selects, the month and then the year, joined as `YYYY-MM`. The API takes it as one
// parameter, so one error sits under the pair and both selects are marked. It draws the two fields
// and the error and nothing around them, so the caller sets the grid (two columns).
function MonthYearFields({
  value,
  error,
  onChange,
  disabled,
}: {
  value: string;
  error: string | undefined;
  onChange: (month: string) => void;
  disabled: boolean;
}) {
  const monthId = useId();
  const yearId = useId();
  const errorId = useId();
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
          {...invalidProps(error, errorId)}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={yearId}>{EXPORT_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={yearId}
          value={year}
          onChange={(next) => onChange(joinMonth(next, month))}
          disabled={disabled}
          {...invalidProps(error, errorId)}
        />
      </Field>
      {error && (
        <FieldError id={errorId} className="col-span-2">
          {error}
        </FieldError>
      )}
    </>
  );
}

function MonthFields({
  period,
  errors,
  onChange,
  disabled,
}: FieldsProps<"month">) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:max-w-xl">
      <MonthYearFields
        value={period.month}
        error={errors.month}
        onChange={(month) => onChange({ ...period, month })}
        disabled={disabled}
      />
    </div>
  );
}

function QuarterFields({
  period,
  errors,
  onChange,
  disabled,
}: FieldsProps<"quarter">) {
  const quarterId = useId();
  const yearId = useId();
  const quarterErrorId = useId();
  const yearErrorId = useId();
  return (
    <div className="grid grid-cols-2 gap-4 lg:max-w-xl">
      <Field>
        <FieldLabel htmlFor={quarterId}>{EXPORT_QUARTER_LABEL}</FieldLabel>
        <QuarterSelect
          id={quarterId}
          value={period.quarter}
          onChange={(quarter) => onChange({ ...period, quarter })}
          disabled={disabled}
          {...invalidProps(errors.quarter, quarterErrorId)}
        />
        {errors.quarter && (
          <FieldError id={quarterErrorId}>{errors.quarter}</FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor={yearId}>{EXPORT_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={yearId}
          value={period.year}
          onChange={(year) => onChange({ ...period, year })}
          disabled={disabled}
          {...invalidProps(errors.year, yearErrorId)}
        />
        {errors.year && <FieldError id={yearErrorId}>{errors.year}</FieldError>}
      </Field>
    </div>
  );
}

// Each end of a month range is a group named by its legend, so the two "Tháng" and the two "Năm"
// are told apart by a screen reader.
function MonthRangeFields({
  period,
  errors,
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
            error={errors.fromMonth}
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
            error={errors.toMonth}
            onChange={(toMonth) => onChange({ ...period, toMonth })}
            disabled={disabled}
          />
        </div>
      </FieldSet>
    </div>
  );
}

function YearFields({
  period,
  errors,
  onChange,
  disabled,
}: FieldsProps<"year">) {
  const yearId = useId();
  const errorId = useId();
  return (
    <Field className="sm:w-60">
      <FieldLabel htmlFor={yearId}>{EXPORT_YEAR_LABEL}</FieldLabel>
      <YearSelect
        id={yearId}
        value={period.year}
        onChange={(year) => onChange({ ...period, year })}
        disabled={disabled}
        {...invalidProps(errors.year, errorId)}
      />
      {errors.year && <FieldError id={errorId}>{errors.year}</FieldError>}
    </Field>
  );
}

function YearRangeFields({
  period,
  errors,
  onChange,
  disabled,
}: FieldsProps<"yearRange">) {
  const fromId = useId();
  const toId = useId();
  const fromErrorId = useId();
  const toErrorId = useId();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
      <Field>
        <FieldLabel htmlFor={fromId}>{EXPORT_FROM_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={fromId}
          value={period.fromYear}
          onChange={(fromYear) => onChange({ ...period, fromYear })}
          disabled={disabled}
          {...invalidProps(errors.fromYear, fromErrorId)}
        />
        {errors.fromYear && (
          <FieldError id={fromErrorId}>{errors.fromYear}</FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor={toId}>{EXPORT_TO_YEAR_LABEL}</FieldLabel>
        <YearSelect
          id={toId}
          value={period.toYear}
          onChange={(toYear) => onChange({ ...period, toYear })}
          disabled={disabled}
          {...invalidProps(errors.toYear, toErrorId)}
        />
        {errors.toYear && (
          <FieldError id={toErrorId}>{errors.toYear}</FieldError>
        )}
      </Field>
    </div>
  );
}
