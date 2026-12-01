// What a failed send means (spec 0028, AC-7 to AC-10). Pure: no React, no toast.

import { createApiError, isApiError } from "@/lib/api/errors";
import { isPermissionDenied } from "@/lib/api/retry-after-refresh";
import { PERMISSION_DENIED_MESSAGE } from "./texts";

/**
 * What the control does about a failed send:
 * - `already-open`: 409 `LISTING_REPORT_ALREADY_OPEN`. The person already has an open report
 *   (a double press, a second tab, a flag that had not loaded). It is the state the person wanted,
 *   so it counts as success.
 * - `listing-gone`: 404 `LISTING_NOT_FOUND`. The listing was hidden or deleted. The dialog closes
 *   and the page asks the server once, which turns it into the not found page.
 * - `own-listing`: 409 `CANNOT_REPORT_OWN_LISTING`. The control goes away for the rest of the visit.
 * - `other`: everything else stays inside the dialog (a field message, the form message, the 429
 *   countdown, a 5xx), with what was typed kept.
 */
export type SendOutcome =
  "already-open" | "listing-gone" | "own-listing" | "other";

export function classifySendError(error: unknown): SendOutcome {
  if (!isApiError(error)) return "other";
  if (error.status === 409 && error.code === "LISTING_REPORT_ALREADY_OPEN") {
    return "already-open";
  }
  if (error.status === 409 && error.code === "CANNOT_REPORT_OWN_LISTING") {
    return "own-listing";
  }
  if (error.status === 404 && error.code === "LISTING_NOT_FOUND") {
    return "listing-gone";
  }
  return "other";
}

/**
 * A second 403 `PERMISSION_DENIED` (the first one already renewed the token) says it in the words
 * of this screen, whatever sentence the backend used. Any other error passes through unchanged.
 */
export function withPermissionMessage(error: unknown): unknown {
  if (!isPermissionDenied(error) || !isApiError(error)) return error;
  return createApiError({
    status: error.status,
    code: error.code,
    message: PERMISSION_DENIED_MESSAGE,
    requestId: error.requestId,
  });
}
