"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FlagIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ListingReport, SendReportInput, Uuid } from "@/lib/api/types";
import { isUuid } from "@/lib/is-uuid";
import { authHref } from "@/lib/next-path";
import {
  useApi,
  useSession,
  useSessionActions,
} from "@/lib/session/auth-provider";
import { useReturnFocus } from "@/lib/use-return-focus";
import {
  MY_OPEN_REPORTS_HREF,
  mayReadOpenReport,
  toReportView,
  type ReportView,
} from "../access";
import { sendReport } from "../api/report-api";
import { myReportsListKey, openReportKey } from "../api/report-keys";
import { useOpenReport } from "../hooks/use-open-report";
import { openFlagAfterSend } from "../report-cache";
import { classifySendError, withPermissionMessage } from "../report-failure";
import {
  ALREADY_OPEN_TOAST,
  CHECKING_LABEL,
  LISTING_GONE_TOAST,
  OWN_LISTING_TOAST,
  REPORT_BUTTON,
  SENT_TOAST,
} from "../texts";
import { ReportDialog } from "./report-dialog";
import { ReportedLine } from "./reported-line";

type ReportControlProps = {
  /** The `id` of the listing: `POST /listings/:id/reports` takes it, never the slug or the code. */
  listingId: Uuid;
  /** The `id` of the landlord, so the owner never sees the control. */
  landlordId: Uuid;
  /** The canonical address from the answer, where sign in comes back to. */
  path: string;
};

const NO_CONTROL: ReportView = { kind: "none" };

/**
 * The report control under the contact card of the listing page (spec 0028, AC-1 to AC-11). It
 * reads who is looking in the browser, so the server HTML holds only a 44 px box and the page
 * stays one static HTML for everyone. `toReportView` picks what to draw: the box while the session
 * or the open read is pending, a sign in link for a guest, nothing for an admin or the owner, and
 * the button or the line for anyone else.
 *
 * A send that succeeds, and a send that finds an open report already there (409), do the same
 * thing: close the dialog, say so in a toast, write the open flag into the cache, and turn the
 * button into the line. A listing that is gone closes the dialog and asks the server once, which
 * turns the page into the not found page. Anything else stays inside the dialog.
 */
export function ReportControl({
  listingId,
  landlordId,
  path,
}: ReportControlProps) {
  const api = useApi();
  const session = useSession();
  const { refreshToken } = useSessionActions();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // A 409 `CANNOT_REPORT_OWN_LISTING` removes the control for the rest of the visit.
  const [isOwn, setIsOwn] = useState(false);
  const { remember, onCloseAutoFocus: returnFocus } = useReturnFocus();
  const lineRef = useRef<HTMLDivElement>(null);
  // True when the dialog closed because the report is in: the button focus came from is gone, so
  // focus goes to the line that replaced it.
  const focusLine = useRef(false);
  // The page asks the server at most once, even when two sends both find the listing gone.
  const askedServer = useRef(false);

  const openReport = useOpenReport(listingId, landlordId);
  const send = useMutation({
    mutationFn: (input: SendReportInput) =>
      sendReport(api, refreshToken, listingId, input),
  });

  const view = isOwn
    ? NO_CONTROL
    : toReportView(session, landlordId, {
        isPending: openReport.isPending,
        data: openReport.data,
      });

  // The open flag now says "reported", and every cached list of "Báo cáo của tôi" is out of date.
  const markReported = (message: string, report?: ListingReport) => {
    queryClient.setQueryData(
      openReportKey(listingId),
      openFlagAfterSend(report),
    );
    void queryClient.invalidateQueries({ queryKey: myReportsListKey });
    focusLine.current = true;
    toast.success(message);
    setOpen(false);
  };

  const submit = async (input: SendReportInput) => {
    let report: ListingReport;
    try {
      report = await send.mutateAsync(input);
    } catch (error) {
      switch (classifySendError(error)) {
        case "already-open":
          markReported(ALREADY_OPEN_TOAST);
          return;
        case "listing-gone":
          toast(LISTING_GONE_TOAST);
          setOpen(false);
          if (!askedServer.current) {
            askedServer.current = true;
            router.refresh();
          }
          return;
        case "own-listing":
          toast(OWN_LISTING_TOAST);
          setOpen(false);
          setIsOwn(true);
          return;
        case "other":
          throw withPermissionMessage(error);
      }
    }
    markReported(SENT_TOAST, report);
  };

  const onCloseAutoFocus = (event: Event) => {
    if (focusLine.current) {
      event.preventDefault();
      focusLine.current = false;
      lineRef.current?.focus();
      return;
    }
    returnFocus(event);
  };

  // An id that cannot be a UUID would only cost a 400 that still counts toward 10 an hour.
  if (!isUuid(listingId)) return null;

  return (
    <>
      {view.kind === "checking" && <ControlSkeleton />}

      {view.kind === "guest" && (
        <Button asChild variant="ghost" size="lg">
          <Link href={authHref("/login", path)}>
            <FlagIcon data-icon="inline-start" aria-hidden="true" />
            {REPORT_BUTTON}
          </Link>
        </Button>
      )}

      {view.kind === "ready" && (
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => {
            remember();
            setOpen(true);
          }}
        >
          <FlagIcon data-icon="inline-start" aria-hidden="true" />
          {REPORT_BUTTON}
        </Button>
      )}

      {view.kind === "reported" && (
        <ReportedLine
          ref={lineRef}
          href={
            mayReadOpenReport(session, landlordId)
              ? MY_OPEN_REPORTS_HREF
              : undefined
          }
        />
      )}

      {(view.kind === "ready" || view.kind === "reported") && (
        <ReportDialog
          open={open}
          onOpenChange={setOpen}
          onSubmit={submit}
          onCloseAutoFocus={onCloseAutoFocus}
        />
      )}
    </>
  );
}

// A 44 px box, the height of the button, so the column does not jump for a guest or a renter. With
// scripts off the session never resolves, so the box hides instead of staying for good.
function ControlSkeleton() {
  return (
    <div aria-busy="true" className="noscript:hidden">
      <span className="sr-only">{CHECKING_LABEL}</span>
      <Skeleton className="h-11 w-full rounded-lg" />
    </div>
  );
}
