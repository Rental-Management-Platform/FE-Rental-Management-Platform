"use client";

import { CircleAlertIcon, DownloadIcon, TriangleAlertIcon } from "lucide-react";
import { useId } from "react";
import { RateLimitNotice } from "@/components/states/rate-limit-notice";
import { StatsZone } from "@/components/stats/stats-zone";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { describeError } from "@/lib/api/errors";
import { useCountdown } from "@/lib/use-countdown";
import type { ExportFailure } from "../export-failure";
import { useRevenueExport } from "../hooks/use-revenue-export";
import { EXPORT_DAYS, parseExportDays } from "../revenue-export";
import {
  EXPORT_BUTTON,
  EXPORT_DAYS_LABEL,
  EXPORT_DENIED_MESSAGE,
  EXPORT_FAILED_TITLE,
  EXPORT_LEAD,
  EXPORT_ZONE_TITLE,
  EXPORTING,
  exportDaysOption,
} from "../revenue-text";

/**
 * The zone "Tải file Excel" of the revenue page (scope #43): a choice of 7, 30, 90 or 365 days and
 * the button "Tải Excel". The period is its own and never the range above it, because the file
 * counts the last N days ending today, and the zone says so once. The button and the choice are off
 * while a file is read and after a 429 until its wait ends. It sits inside the screen that already
 * hides itself without `order:report`, so it never shows to someone the API would refuse.
 */
export function RevenueExportZone() {
  const { days, choose, failure, pending, download } = useRevenueExport();
  const daysId = useId();
  // The countdown of a 429 only. Any other failure (or none) is no wait.
  const secondsLeft = useCountdown(
    failure?.kind === "rate-limited" ? failure.error : null,
  );

  return (
    <StatsZone title={EXPORT_ZONE_TITLE}>
      <p className="text-sm text-muted-foreground">{EXPORT_LEAD}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field className="sm:w-60">
          <FieldLabel htmlFor={daysId}>{EXPORT_DAYS_LABEL}</FieldLabel>
          <Select
            value={String(days)}
            onValueChange={(next) => {
              const period = parseExportDays(next);
              if (period !== null) choose(period);
            }}
            disabled={pending}
          >
            <SelectTrigger id={daysId} size="lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXPORT_DAYS.map((period) => (
                <SelectItem key={period} value={String(period)}>
                  {exportDaysOption(period)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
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
