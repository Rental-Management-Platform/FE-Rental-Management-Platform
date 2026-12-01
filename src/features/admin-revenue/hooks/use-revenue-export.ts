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
  DEFAULT_EXPORT_DAYS,
  revenueExportFileName,
  type RevenueExportDays,
} from "../revenue-export";
import { exportedToast } from "../revenue-text";

/**
 * The Excel download of the revenue page (scope #43): the period of the file, whether a download
 * runs, what a failed one says, and the press that starts it.
 *
 * The period is state of its own and never the range of the page, because the file counts the last
 * N days ending today. A press reads the file with the token in memory, checks the answer is the
 * spreadsheet (the client refuses anything else), saves it under `doanh-thu-<days>-ngay-<today>.xlsx`
 * with today in Vietnam, and says so in a toast. Nothing is cached: every press makes a new file. A
 * ref guards the press, because state lags a render behind a fast second one. A download that is
 * running when the person leaves the page is cancelled, so no file appears after they have gone.
 */
export function useRevenueExport() {
  const api = useApi();
  const [days, setDays] = useState<RevenueExportDays>(DEFAULT_EXPORT_DAYS);
  const [failure, setFailure] = useState<ExportFailure | null>(null);
  const inFlight = useRef(false);
  const controller = useRef<AbortController | null>(null);

  const read = useMutation({
    mutationFn: ({
      period,
      signal,
    }: {
      period: RevenueExportDays;
      signal: AbortSignal;
    }) => downloadRevenueExport(api, period, signal),
  });

  useEffect(() => () => controller.current?.abort(), []);

  // An old failure says nothing about a period that was not tried.
  const choose = (next: RevenueExportDays) => {
    setDays(next);
    setFailure(null);
  };

  const download = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setFailure(null);
    const abort = new AbortController();
    controller.current = abort;
    try {
      const file = await read.mutateAsync({
        period: days,
        signal: abort.signal,
      });
      // The name is made when the file arrives, from the clock of the browser in Vietnam time.
      const name = revenueExportFileName(days, todayInVietnam(new Date()));
      saveBlob(file, name);
      toast.success(exportedToast(name));
    } catch (error) {
      // The person left the page, or the session changed under the request: nothing to show.
      if (isAbortError(error)) return;
      setFailure(classifyExportError(error));
    } finally {
      inFlight.current = false;
    }
  };

  return { days, choose, failure, pending: read.isPending, download };
}
