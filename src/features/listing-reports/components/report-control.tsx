"use client";

import { useMutation } from "@tanstack/react-query";
import { FlagIcon } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { SendReportInput, Uuid } from "@/lib/api/types";
import { isUuid } from "@/lib/is-uuid";
import { authHref } from "@/lib/next-path";
import { useApi, useSession } from "@/lib/session/auth-provider";
import { useReturnFocus } from "@/lib/use-return-focus";
import { toReportView } from "../access";
import { sendReport } from "../api/report-api";
import { CHECKING_LABEL, REPORT_BUTTON, SENT_TOAST } from "../texts";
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

/**
 * The report control under the contact card of the listing page (spec 0028, AC-1 to AC-6). It
 * reads who is looking in the browser, so the server HTML holds only a 44 px box and the page
 * stays one static HTML for everyone. `toReportView` picks what to draw: the box while the session
 * loads, a sign in link for a guest, nothing for an admin or the owner, and the button or the line
 * for anyone else.
 *
 * A send that succeeds closes the dialog, says so in a toast, and turns the button into the line.
 */
export function ReportControl({
  listingId,
  landlordId,
  path,
}: ReportControlProps) {
  const api = useApi();
  const session = useSession();
  const [open, setOpen] = useState(false);
  // Set by a send that succeeded. The next step of this thread reads the same fact from the cache.
  const [reported, setReported] = useState(false);
  const { remember, onCloseAutoFocus: returnFocus } = useReturnFocus();
  const lineRef = useRef<HTMLDivElement>(null);
  // True when the dialog closed because the report went out: the button focus came from is gone,
  // so focus goes to the line that replaced it.
  const focusLine = useRef(false);

  const send = useMutation({
    mutationFn: (input: SendReportInput) => sendReport(api, listingId, input),
  });

  const view = toReportView(session, landlordId, {
    isPending: false,
    data: reported ? { total: 1 } : undefined,
  });

  const submit = async (input: SendReportInput) => {
    await send.mutateAsync(input);
    focusLine.current = true;
    setReported(true);
    toast.success(SENT_TOAST);
    setOpen(false);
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

      {view.kind === "reported" && <ReportedLine ref={lineRef} />}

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
