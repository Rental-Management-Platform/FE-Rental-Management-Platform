"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import type { AdminListingReport, Page } from "@/lib/api/types";
import { useApi } from "@/lib/session/auth-provider";
import { useReturnFocus } from "@/lib/use-return-focus";
import {
  DISMISS_CONFIRM,
  DISMISS_PLACEHOLDER,
  DISMISS_TITLE,
  GONE_TOAST,
  RESOLVE_CONFIRM,
  RESOLVE_PLACEHOLDER,
  RESOLVE_TITLE,
  STATE_CHANGED_TOAST,
  dismissDescription,
  dismissedToast,
  listingLabel,
  resolveDescription,
  resolvedToast,
} from "../admin-reports-text";
import {
  adminReportKey,
  adminReportsKey,
  adminReportsListsKey,
} from "../api/admin-reports-keys";
import { dismissReport, resolveReport } from "../api/moderation";
import { withAnswer } from "../report-cache";
import { classifyReportError } from "../report-failure";
import type { CloseAction } from "../report-rule";

interface Target {
  report: AdminListingReport;
  action: CloseAction;
}

/** The words of the dialog for the row and the action it was opened on. Empty while none was asked. */
const dialogWords = (target: Target | null) => {
  if (target === null) {
    return {
      title: "",
      description: "",
      confirmLabel: "",
      placeholder: "",
    };
  }
  const label = listingLabel(target.report.listing);
  return target.action === "resolve"
    ? {
        title: RESOLVE_TITLE,
        description: resolveDescription(label),
        confirmLabel: RESOLVE_CONFIRM,
        placeholder: RESOLVE_PLACEHOLDER,
      }
    : {
        title: DISMISS_TITLE,
        description: dismissDescription(label),
        confirmLabel: DISMISS_CONFIRM,
        placeholder: DISMISS_PLACEHOLDER,
      };
};

/**
 * The reason dialog of "Đã xử lý" and "Bác bỏ" (scope #42), shared by every row of the queue and by
 * the page of one report: which report and which action it asks about, whether it is open, and what
 * sending does. It uses the shared `ReasonDialog` of spec 0023, and the two callers differ only in
 * where focus goes when a close takes the buttons away (`focusFallback`).
 *
 * A close writes, then the report in every cached list page and the open report page take the
 * answer (the whole report after the close), and everything under `adminReportsKey` is read again
 * before the dialog closes, so a status tab drops a row that no longer fits and the total is the
 * server's. Another admin who was first (409 `LISTING_REPORT_STATE_INVALID`) or a report that is
 * gone (404 `LISTING_REPORT_NOT_FOUND`) closes the dialog and says so in a toast, because what the
 * server holds is the truth now. Every other failure is thrown to `ReasonDialog`, which shows it
 * inside and keeps what was typed. Closing a report never changes its listing.
 */
export function useCloseReportFlow(
  focusFallback: (reportId: string | undefined) => HTMLElement | null,
) {
  const api = useApi();
  const queryClient = useQueryClient();
  const [target, setTarget] = useState<Target | null>(null);
  const [open, setOpen] = useState(false);
  const { remember, onCloseAutoFocus } = useReturnFocus(() =>
    focusFallback(target?.report.id),
  );

  const write = useMutation({
    mutationFn: ({ report, action, reason }: Target & { reason: string }) =>
      action === "resolve"
        ? resolveReport(api, report.id, reason)
        : dismissReport(api, report.id, reason),
  });

  // The server is the truth after a write: read again and wait, so the dialog closes on screens
  // that already show the new state.
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: adminReportsKey });

  const ask = (report: AdminListingReport, action: CloseAction) => {
    remember();
    setTarget({ report, action });
    setOpen(true);
  };

  const submit = async (reason: string) => {
    if (target === null) return;
    const { report, action } = target;
    let answer: AdminListingReport;
    try {
      answer = await write.mutateAsync({ report, action, reason });
    } catch (error) {
      const outcome = classifyReportError(error);
      if (outcome === "other") throw error;
      await refresh();
      toast(outcome === "state-changed" ? STATE_CHANGED_TOAST : GONE_TOAST);
      setOpen(false);
      return;
    }
    queryClient.setQueriesData<Page<AdminListingReport>>(
      { queryKey: adminReportsListsKey },
      (page) => (page === undefined ? page : withAnswer(page, answer)),
    );
    queryClient.setQueryData(adminReportKey(answer.id), answer);
    await refresh();
    const label = listingLabel(report.listing);
    toast.success(
      action === "resolve" ? resolvedToast(label) : dismissedToast(label),
    );
    setOpen(false);
  };

  return {
    ...dialogWords(target),
    open,
    ask,
    submit,
    onOpenChange: setOpen,
    onCloseAutoFocus,
  };
}
