"use client";

import { useQuery } from "@tanstack/react-query";
import type { Uuid } from "@/lib/api/types";
import { isUuid } from "@/lib/is-uuid";
import {
  useApi,
  useSession,
  useSessionActions,
} from "@/lib/session/auth-provider";
import { mayReadOpenReport } from "../access";
import { getMyReports } from "../api/report-api";
import { openReportKey } from "../api/report-keys";

/** The flag stays fresh this long, so the page does not read it again for a quick return. */
const STALE_MS = 60_000;

/**
 * Whether this person already has an open report about the listing (spec 0028, AC-2): one read of
 * `GET /me/reports?listingId=<id>&status=open` per page open, where `total` above 0 means yes.
 *
 * It runs only for a signed in renter or landlord who is not the owner and holds `report:read`, and
 * never while the session is `loading`, so a guest, an admin and the owner make no report request.
 * The read does not retry and does not read again on a window focus: a failure simply shows the
 * button, because the 409 of a duplicate send is the safety net. The first 403 renews the token
 * once inside `getMyReports` (AC-11).
 */
export function useOpenReport(listingId: Uuid, landlordId: Uuid) {
  const api = useApi();
  const session = useSession();
  const { refreshToken } = useSessionActions();

  return useQuery({
    queryKey: openReportKey(listingId),
    queryFn: ({ signal }) =>
      getMyReports(api, refreshToken, { listingId, status: "open" }, signal),
    enabled: isUuid(listingId) && mayReadOpenReport(session, landlordId),
    staleTime: STALE_MS,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
