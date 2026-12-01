"use client";

import { CircleAlertIcon, DownloadIcon, TriangleAlertIcon } from "lucide-react";
import { useId } from "react";
import { DatePicker } from "@/components/form/date-picker";
import { RateLimitNotice } from "@/components/states/rate-limit-notice";
import { StatsZone } from "@/components/stats/stats-zone";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { describeError } from "@/lib/api/errors";
import { useCountdown } from "@/lib/use-countdown";
import type { ExportFailure } from "../export-failure";
import { useRevenueExport } from "../hooks/use-revenue-export";
import type { RevenueExportPeriod } from "../revenue-export";
import {
  EXPORT_BUTTON,
  EXPORT_DAY_PLACEHOLDER,
  EXPORT_DENIED_MESSAGE,
  EXPORT_FAILED_TITLE,
  EXPORT_FROM_DAY_LABEL,
  EXPORT_LEAD,
  EXPORT_TO_DAY_LABEL,
  EXPORT_ZONE_TITLE,
  EXPORTING,
} from "../revenue-text";

/**
 * The zone "Tải file Excel" of the revenue page (scope #43, spec 0027): the period of the file and
 * the button "Tải Excel". The period is its own and never the range above it, and the zone says so
 * once. The button and the fields are off while a file is read and, for the button, after a 429
 * until its wait ends. It sits inside the screen that already hides itself without `order:report`,
 * so it never shows to someone the API would refuse.
 */
export function RevenueExportZone() {
  const { period, change, failure, pending, download } = useRevenueExport();
  // The countdown of a 429 only. Any other failure (or none) is no wait.
  const secondsLeft = useCountdown(
    failure?.kind === "rate-limited" ? failure.error : null,
  );

  return (
    <StatsZone title={EXPORT_ZONE_TITLE}>
      <p className="text-sm text-muted-foreground">{EXPORT_LEAD}</p>
      <PeriodFields period={period} onChange={change} disabled={pending} />
      <div>
        <Button
          type="button"
          size="lg"
          className="max-sm:w-full"
          onClick={() => void download()}
          disabled={pending || secondsLeft > 0}
          aria-busy={pending}
        >
          {pending ? (
            <Spinner size="sm" />
          ) : (
            <DownloadIcon aria-hidden="true" />
          )}
          {pending ? EXPORTING : EXPORT_BUTTON}
        </Button>
      </div>
      {failure !== null && <ExportNotice failure={failure} />}
    </StatsZone>
  );
}

// The fields of the chosen period. Only the day range has fields yet; the other types come with
// the type select.
function PeriodFields({
  period,
  onChange,
  disabled,
}: {
  period: RevenueExportPeriod;
  onChange: (next: RevenueExportPeriod) => void;
  disabled: boolean;
}) {
  const fromId = useId();
  const toId = useId();
  if (period.type !== "dayRange") return null;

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

// One notice under the controls. A refusal is words with an icon (a quiet warning), a 429 is the
// shared notice with its countdown, and anything else is a red alert that names the support code of
// a 5xx. `session` draws nothing here, because the session layer already handles it.
function ExportNotice({ failure }: { failure: ExportFailure }) {
  switch (failure.kind) {
    case "rate-limited":
      return <RateLimitNotice error={failure.error} className="w-full" />;
    case "denied":
      return (
        <Alert variant="warning">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertDescription>
            <p>{EXPORT_DENIED_MESSAGE}</p>
          </AlertDescription>
        </Alert>
      );
    case "other": {
      const { message, requestId } = describeError(failure.error);
      return (
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>{EXPORT_FAILED_TITLE}</AlertTitle>
          <AlertDescription>
            {message}
            {requestId && ` Mã hỗ trợ: ${requestId}`}
          </AlertDescription>
        </Alert>
      );
    }
    case "session":
      return null;
  }
}
