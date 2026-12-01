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
import { EXPORT_TYPES, parseExportType } from "../revenue-export";
import {
  EXPORT_BUTTON,
  EXPORT_DENIED_MESSAGE,
  EXPORT_FAILED_TITLE,
  EXPORT_LEAD,
  EXPORT_TYPE_LABEL,
  EXPORT_TYPE_OPTIONS,
  EXPORT_ZONE_TITLE,
  EXPORTING,
} from "../revenue-text";
import { ExportPeriodFields } from "./export-period-fields";

/**
 * The zone "Tải file Excel" of the revenue page (scope #43, spec 0027): a select of the six types of
 * period, the fields of the chosen type, and the button "Tải Excel". The period is its own and never
 * the range above it, and the zone says so once. The button and every field are off while a file is
 * read and, for the button, after a 429 until its wait ends. It sits inside the screen that already
 * hides itself without `order:report`, so it never shows to someone the API would refuse.
 */
export function RevenueExportZone() {
  const {
    type,
    period,
    errors,
    chooseType,
    change,
    failure,
    pending,
    download,
  } = useRevenueExport();
  const typeId = useId();
  // The countdown of a 429 only. Any other failure (or none) is no wait.
  const secondsLeft = useCountdown(
    failure?.kind === "rate-limited" ? failure.error : null,
  );

  return (
    <StatsZone title={EXPORT_ZONE_TITLE}>
      <p className="text-sm text-muted-foreground">{EXPORT_LEAD}</p>
      <Field className="sm:w-60">
        <FieldLabel htmlFor={typeId}>{EXPORT_TYPE_LABEL}</FieldLabel>
        <Select
          value={type}
          onValueChange={(next) => {
            const chosen = parseExportType(next);
            if (chosen !== null) chooseType(chosen);
          }}
          disabled={pending}
        >
          <SelectTrigger id={typeId} size="lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EXPORT_TYPES.map((option) => (
              <SelectItem key={option} value={option}>
                {EXPORT_TYPE_OPTIONS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <ExportPeriodFields
        period={period}
        errors={errors}
        onChange={change}
        disabled={pending}
      />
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

// One notice under the controls. A refusal is words with an icon (a quiet warning), a 429 is the
// shared notice with its countdown, and anything else is a red alert that names the support code of
// a 5xx. `session` draws nothing here, because the session layer already handles it, and `invalid`
// draws nothing because its messages are under the fields.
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
    case "invalid":
    case "session":
      return null;
  }
}
