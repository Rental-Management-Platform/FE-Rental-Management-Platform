// What a failed close means to the page (scope #42). Pure: no React, no router.

import { isApiError } from "@/lib/api/errors";

/**
 * Sorts a failed `resolve` or `dismiss`:
 * - `state-changed`: 409 `LISTING_REPORT_STATE_INVALID`, another admin closed the report first (two
 *   admins closing at once: exactly one gets a 200), so the buttons on screen were for a state that
 *   is gone;
 * - `gone`: 404 `LISTING_REPORT_NOT_FOUND`, there is no such report any more;
 * - `other`: anything else, which stays inside the dialog (a 400 on the reason, a 429, a 403, a
 *   5xx, a network error).
 * The first two are not faults of this admin: what the server holds is the truth now, so the page
 * closes the dialog, reads again and says what happened. A 401 and a 403 `ACCOUNT_LOCKED` end the
 * session in the session layer, with nothing page specific.
 */
export type CloseOutcome = "state-changed" | "gone" | "other";

export function classifyReportError(error: unknown): CloseOutcome {
  if (isApiError(error)) {
    if (error.status === 409 && error.code === "LISTING_REPORT_STATE_INVALID") {
      return "state-changed";
    }
    if (error.status === 404 && error.code === "LISTING_REPORT_NOT_FOUND") {
      return "gone";
    }
  }
  return "other";
}
