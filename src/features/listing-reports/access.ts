// Who may report a listing, what the control on the listing page shows, and where "Báo cáo của
// tôi" is (scope #41, spec 0028, api-for-frontend.md 6.44). Pure: no React, no router.

import { can } from "@/lib/session/can";
import type { SessionState } from "@/lib/session/create-session";

/** The page of the reports a person sent (spec 0028, AC-12). It sits in the account group. */
export const MY_REPORTS_PATH = "/account/reports";

/** Where "Xem báo cáo" of the line goes: the page, on the tab of reports still open. */
export const MY_OPEN_REPORTS_HREF = `${MY_REPORTS_PATH}?status=open`;

type UserSession = Extract<SessionState, { status: "user" }>;

/**
 * True for a signed in person who may send a report about this listing: not an admin (the backend
 * answers 403 to an admin even when the permission is granted), not the landlord of the listing
 * (409 `CANNOT_REPORT_OWN_LISTING`), and with `report:create`. When this is false the control
 * draws nothing and no report request is made. Hiding it is a convenience: the backend decides.
 */
export const mayReport = (
  session: SessionState,
  landlordId: string,
): session is UserSession =>
  session.status === "user" &&
  session.user.accountType !== "admin" &&
  session.user.id !== landlordId &&
  can(session, "report:create");

/**
 * Whether the browser asks "did this person already report this listing?". The read needs
 * `report:read`, the send needs `report:create`: a person with only the second sees the button and
 * makes no read (the 409 of a duplicate is the safety net).
 */
export const mayReadOpenReport = (
  session: SessionState,
  landlordId: string,
): boolean => mayReport(session, landlordId) && can(session, "report:read");

/**
 * True for a signed in person who may open "Báo cáo của tôi": not an admin (`GET /me/reports`
 * answers 403 to an admin even when the key is granted) and with `report:read`. When this is false
 * the page shows the forbidden state and makes no request, and the account menu has no item.
 */
export const mayReadMyReports = (
  session: SessionState,
): session is UserSession =>
  session.status === "user" &&
  session.user.accountType !== "admin" &&
  can(session, "report:read");

/** What the control on the listing page shows. One value, so it is easy to draw and to test. */
export type ReportView =
  /** The session is loading, or the open read is pending: a 44 px box, nothing else. */
  | { kind: "checking" }
  /** A guest, including a failed session restore (`endedReason: "unavailable"`): a sign in link. */
  | { kind: "guest" }
  /** An admin, the owner, or someone without `report:create`: nothing is drawn. */
  | { kind: "none" }
  /** The button "Báo cáo tin". */
  | { kind: "ready" }
  /** The line "Đã báo cáo, đang chờ xử lý": an open report of this person exists. */
  | { kind: "reported" };

/** The part of the open read the control looks at. */
export type OpenReportQuery = {
  isPending: boolean;
  data: { total: number } | undefined;
};

/**
 * The rule of spec 0028 (AC-1 and AC-2), in this order:
 * 1. The session is `loading`: checking, so a signed in person never sees the guest link flash.
 * 2. A guest: the link to sign in.
 * 3. A signed in person who may not report this listing: nothing.
 * 4. An open report in the data (the read said so, or a send just wrote it): the line. This comes
 *    before the permission to read, so a send by someone without `report:read` still turns the
 *    button into the line.
 * 5. Someone who cannot read the flag gets the button.
 * 6. The read is pending: checking. Once it settled, any answer without an open report, and also
 *    any failure of the read, is the button.
 */
export function toReportView(
  session: SessionState,
  landlordId: string,
  query: OpenReportQuery,
): ReportView {
  if (session.status === "loading") return { kind: "checking" };
  if (session.status === "guest") return { kind: "guest" };
  if (!mayReport(session, landlordId)) return { kind: "none" };

  if (query.data !== undefined && query.data.total > 0) {
    return { kind: "reported" };
  }
  if (!mayReadOpenReport(session, landlordId)) return { kind: "ready" };
  if (query.isPending) return { kind: "checking" };
  return { kind: "ready" };
}
