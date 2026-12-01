"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { isAbortError } from "@/lib/api/abort";
import { todayInVietnam } from "@/lib/date-range";
import { saveBlob } from "@/lib/save-file";
import { useApi } from "@/lib/session/auth-provider";
import { downloadRevenueExport } from "../api/revenue-export";
import { classifyExportError, type ExportFailure } from "../export-failure";
import {
  checkPeriod,
  DEFAULT_EXPORT_TYPE,
  revenueExportFileName,
  seedPeriod,
  type ExportFieldErrors,
  type RevenueExportPeriod,
  type RevenueExportType,
} from "../revenue-export";
import { exportedToast } from "../revenue-text";

// The last value of each type the person has looked at, so a trip to another type loses nothing.
type Drafts = Partial<Record<RevenueExportType, RevenueExportPeriod>>;

/**
 * The Excel download of the revenue page (scope #43, spec 0027): the type and the period of the
 * file, whether a download runs, what a failed one says, and the press that starts it.
 *
 * The period is state of its own and never the range of the page. It opens on the last 30 days.
 * Each type keeps its own draft, filled the first time it is chosen from the day in Vietnam at that
 * moment, so choosing another type and coming back shows what was left. A press reads the file with
 * the token in memory, checks the answer is the spreadsheet (the client refuses anything else),
 * saves it under the name of the period that was sent, and says so in a toast. Nothing is cached:
 * every press makes a new file. A ref guards the press, because state lags a render behind a fast
 * second one. A download that is running when the person leaves the page is cancelled, so no file
 * appears after they have gone.
 */
export function useRevenueExport() {
  const api = useApi();
  const [type, setType] = useState<RevenueExportType>(DEFAULT_EXPORT_TYPE);
  const [drafts, setDrafts] = useState<Drafts>(() => ({
    [DEFAULT_EXPORT_TYPE]: seedPeriod(
      DEFAULT_EXPORT_TYPE,
      todayInVietnam(new Date()),
    ),
  }));
  const [failure, setFailure] = useState<ExportFailure | null>(null);
  // True once a press found a problem. From then on the problems follow the fields as they change.
  const [tried, setTried] = useState(false);
  const inFlight = useRef(false);
  const controller = useRef<AbortController | null>(null);

  // A type is given a draft when it is chosen, so the fallback is only for the types' sake.
  const period = drafts[type] ?? seedPeriod(type, todayInVietnam(new Date()));

  // What is written under the fields: the checks of the browser once a press found a problem, over
  // the messages of a 400 (which go away with the next change). "Today" is read at each render.
  const errors: ExportFieldErrors = {
    ...(failure?.kind === "invalid" ? failure.fields : {}),
    ...(tried ? checkPeriod(period, todayInVietnam(new Date())) : {}),
  };

  const read = useMutation({
    mutationFn: ({
      sent,
      signal,
    }: {
      sent: RevenueExportPeriod;
      signal: AbortSignal;
    }) => downloadRevenueExport(api, sent, signal),
  });

  useEffect(() => () => controller.current?.abort(), []);

  // An old failure and the old messages say nothing about a type that was not tried.
  const chooseType = (next: RevenueExportType) => {
    if (drafts[next] === undefined) {
      setDrafts({
        ...drafts,
        [next]: seedPeriod(next, todayInVietnam(new Date())),
      });
    }
    setType(next);
    setFailure(null);
    setTried(false);
  };

  const change = (next: RevenueExportPeriod) => {
    setDrafts((previous) => ({ ...previous, [next.type]: next }));
    setFailure(null);
  };

  const download = async () => {
    if (inFlight.current) return;
    // A period that cannot be sent is not sent: the problem is written under its field.
    if (
      Object.keys(checkPeriod(period, todayInVietnam(new Date()))).length > 0
    ) {
      setTried(true);
      return;
    }
    inFlight.current = true;
    setFailure(null);
    const abort = new AbortController();
    controller.current = abort;
    // The period of this press: the name below is made from it, not from state at save time.
    const sent = period;
    try {
      const file = await read.mutateAsync({ sent, signal: abort.signal });
      const name = revenueExportFileName(sent);
      saveBlob(file, name);
      toast.success(exportedToast(name));
    } catch (error) {
      // The person left the page, or the session changed under the request: nothing to show.
      if (isAbortError(error)) return;
      setFailure(classifyExportError(error, sent.type));
    } finally {
      inFlight.current = false;
    }
  };

  return {
    type,
    period,
    errors,
    chooseType,
    change,
    failure,
    pending: read.isPending,
    download,
  };
}
