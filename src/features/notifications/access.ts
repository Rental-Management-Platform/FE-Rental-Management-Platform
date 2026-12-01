// Who has notifications and where the page is (scope #44, spec 0029, api-for-frontend.md 6.46).
// Pure: no React, no router.

import { can } from "@/lib/session/can";
import type { SessionState } from "@/lib/session/create-session";

/** The page of notifications and its settings tab. It sits in the account group (AC-5). */
export const NOTIFICATIONS_PATH = "/account/notifications";

type UserSession = Extract<SessionState, { status: "user" }>;

/**
 * True for a signed in landlord or admin who may read notifications. A renter has none: the six
 * calls answer 403 to a renter, so a renter never gets a bell and the page makes no request (AC-1).
 * It is false for a guest and while the session is `loading`, so the bell draws nothing until the
 * session is known. Hiding it is a convenience: the backend decides.
 */
export const mayUseNotifications = (
  session: SessionState,
): session is UserSession =>
  session.status === "user" &&
  session.user.accountType !== "tenant" &&
  can(session, "notification:read");

/**
 * True when the person may change notifications: mark one or all as read and flip a switch. A
 * person with `notification:read` only still reads, and a click on a row still opens its page
 * (AC-9, AC-10, AC-12).
 */
export const mayChangeNotifications = (session: SessionState): boolean =>
  mayUseNotifications(session) && can(session, "notification:update");
