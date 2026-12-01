"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch, type Path } from "react-hook-form";
import { FailureNotice } from "@/components/form/failure-notice";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { isAbortError } from "@/lib/api/abort";
import type { SendReportInput } from "@/lib/api/types";
import { useFormFailure } from "@/lib/forms/use-form-failure";
import {
  EMPTY_REPORT,
  NOTE_MAX,
  noteLength,
  reportSchema,
  toSendInput,
  type ReportInput,
  type ReportValues,
} from "../schemas/report-schema";
import {
  CANCEL_LABEL,
  DIALOG_DESCRIPTION,
  DIALOG_TITLE,
  NOTE_LABEL,
  NOTE_LABEL_REQUIRED,
  NOTE_PLACEHOLDER,
  SENDING_LABEL,
  SEND_LABEL,
} from "../texts";
import { ReportReasonGroup } from "./report-reason-group";

export interface ReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Sends the report. Resolving means the owner closes the dialog. A thrown error stays inside: the
   * field message, the form message or the 429 countdown, with the typed text kept and the button
   * ready to send again. To close on an answer such as "the listing is gone", the owner catches
   * that error itself, shows its toast and resolves.
   */
  onSubmit: (input: SendReportInput) => Promise<void>;
  /** Where focus goes when the dialog closes: the button, or the line that replaced it. */
  onCloseAutoFocus: (event: Event) => void;
}

// The form's own paths in screen order: a message the backend sends for another field becomes the
// form message, and focus goes to the first of these.
const FIELDS: readonly Path<ReportInput>[] = ["reason", "note"];

/**
 * The dialog that sends a report about a listing (spec 0028, AC-3 and AC-5). The owner holds
 * `open`, and the form lives inside `DialogContent`, so every opening starts empty. The only text
 * near the note is a live count of the typed characters. While a request runs the dialog cannot
 * be closed (not by Escape, not by a click outside, not by "Hủy"), and a second press sends
 * nothing.
 */
export function ReportDialog({
  open,
  onOpenChange,
  onSubmit,
  onCloseAutoFocus,
}: ReportDialogProps) {
  const [pending, setPending] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Escape and a click outside must not close it while a request runs.
        if (pending && !next) return;
        onOpenChange(next);
      }}
    >
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>{DIALOG_TITLE}</DialogTitle>
          <DialogDescription>{DIALOG_DESCRIPTION}</DialogDescription>
        </DialogHeader>
        <ReportForm
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
          onPendingChange={setPending}
        />
      </DialogContent>
    </Dialog>
  );
}

function ReportForm({
  onSubmit,
  onCancel,
  onPendingChange,
}: {
  onSubmit: (input: SendReportInput) => Promise<void>;
  onCancel: () => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    clearErrors,
    formState: { errors },
  } = useForm<ReportInput, unknown, ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: EMPTY_REPORT,
  });
  const { failure, secondsLeft, report, clear } = useFormFailure(
    setError,
    FIELDS,
  );
  const [pending, setPending] = useState(false);
  // State lags a render behind a fast second press, so a ref says "a request is running" at once.
  const inFlight = useRef(false);
  const [reason, note] = useWatch({ control, name: ["reason", "note"] });
  // A failed send wants focus on the first field that got a message (spec 0028, AC-8).
  const wantsFocus = useRef(false);

  // React Hook Form moves focus the moment a server message is set, and by then every input of
  // this form is still off (AC-5), so that move would land on nothing. Wait until the inputs are
  // back, then focus the first field that has a message, in screen order.
  useEffect(() => {
    if (pending || !wantsFocus.current) return;
    wantsFocus.current = false;
    const first = FIELDS.find((name) => errors[name] !== undefined);
    if (first !== undefined) setFocus(first);
  }, [pending, errors, setFocus]);

  const clearFailure = () => {
    clear();
    clearErrors("root.server");
  };

  const send = async (values: ReportValues) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    onPendingChange(true);
    clearFailure();
    try {
      await onSubmit(toSendInput(values));
    } catch (error) {
      // The session changed under the request (a sign out in this tab): nothing to show.
      if (!isAbortError(error)) {
        wantsFocus.current = true;
        report(error);
      }
    } finally {
      inFlight.current = false;
      setPending(false);
      onPendingChange(false);
    }
  };

  return (
    <form
      noValidate
      method="post"
      aria-label={DIALOG_TITLE}
      onSubmit={(event) => void handleSubmit(send, clearFailure)(event)}
      className="flex flex-col gap-6"
    >
      <FieldGroup>
        <Controller
          control={control}
          name="reason"
          render={({ field, fieldState }) => (
            <ReportReasonGroup
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              firstRowRef={field.ref}
              disabled={pending}
            />
          )}
        />
        <FormField
          control={control}
          name="note"
          label={reason === "other" ? NOTE_LABEL_REQUIRED : NOTE_LABEL}
          description={`${noteLength(note)}/${NOTE_MAX}`}
        >
          {({ field, aria }) => (
            <Textarea
              rows={4}
              autoComplete="off"
              placeholder={NOTE_PLACEHOLDER}
              disabled={pending}
              {...field}
              {...aria}
            />
          )}
        </FormField>
      </FieldGroup>
      <FailureNotice failure={failure} message={errors.root?.server?.message} />
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={pending}
        >
          {CANCEL_LABEL}
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={pending || secondsLeft > 0}
          aria-busy={pending}
        >
          {pending && <Spinner size="sm" />}
          {pending ? SENDING_LABEL : SEND_LABEL}
        </Button>
      </DialogFooter>
    </form>
  );
}
