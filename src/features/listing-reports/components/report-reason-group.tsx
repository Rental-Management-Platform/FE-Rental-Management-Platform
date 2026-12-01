"use client";

import { useId, type Ref } from "react";
import { FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { ListingReportReason } from "@/lib/api/types";
import { REASON_LABELS, REASON_LEGEND, REASON_ORDER } from "../texts";

interface ReportReasonGroupProps {
  /** An empty string until a row is chosen: no reason is preselected. */
  value: "" | ListingReportReason;
  onChange: (value: ListingReportReason) => void;
  onBlur: () => void;
  /** The error message to show under the rows, if any. */
  error?: string;
  /** Goes to the first row, so a message about the reason can move focus there. */
  firstRowRef?: Ref<HTMLButtonElement>;
  disabled?: boolean;
}

/**
 * The five reasons as a radio group (spec 0028, AC-3): arrow keys move between rows, and a click
 * anywhere on a 44 px row chooses it. It is not a `FormField`, because a label cannot name a group
 * of radios: the legend names the group through `aria-labelledby` instead.
 */
export function ReportReasonGroup({
  value,
  onChange,
  onBlur,
  error,
  firstRowRef,
  disabled,
}: ReportReasonGroupProps) {
  const id = useId();
  const legendId = `${id}-legend`;
  const errorId = `${id}-error`;

  return (
    <FieldSet disabled={disabled}>
      <FieldLegend id={legendId} variant="label">
        {REASON_LEGEND}
      </FieldLegend>
      <RadioGroup
        aria-labelledby={legendId}
        value={value}
        onValueChange={(next) => onChange(next as ListingReportReason)}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      >
        {REASON_ORDER.map((reason, index) => {
          const itemId = `${id}-${reason}`;
          return (
            <label
              key={reason}
              htmlFor={itemId}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-input bg-card px-3 py-2 transition-colors has-focus-visible:border-ring has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent"
            >
              <RadioGroupItem
                id={itemId}
                value={reason}
                ref={index === 0 ? firstRowRef : undefined}
              />
              <span className="min-w-0 text-base text-foreground">
                {REASON_LABELS[reason]}
              </span>
            </label>
          );
        })}
      </RadioGroup>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </FieldSet>
  );
}
