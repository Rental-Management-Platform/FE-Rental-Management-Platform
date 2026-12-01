// What a failed "Tải Excel" means for the page (scope #43, spec 0027). Pure: no React, no router.

import { fieldErrors, isApiError, type ApiError } from "@/lib/api/errors";
import {
  exportSlots,
  type ExportFieldErrors,
  type RevenueExportType,
} from "./revenue-export";

/**
 * The five things a failed download can be, by what the page does next:
 * - `rate-limited`: 429. The shared notice counts the wait down and the button stays off until it
 *   ends.
 * - `denied`: 403 `PERMISSION_DENIED`. A warning with the sentence of the page. An admin token
 *   carries `order:report`, so the page does not renew the token and does not try again by itself.
 * - `session`: 401 or `ACCOUNT_LOCKED`. The session layer ends the session (spec 0002), so the page
 *   draws no notice of its own.
 * - `invalid`: a 400 `VALIDATION_FAILED` whose every `errors[].field` is a field the chosen type
 *   shows. The messages go under those fields, and the page draws no other notice.
 * - `other`: network, timeout, 5xx, any other 400 (a field the zone does not show, such as `type`,
 *   or none: the contract moved), and a 200 that was not the file (`INVALID_RESPONSE`). A red alert,
 *   and the button stays for another try.
 */
export type ExportFailure =
  | { kind: "rate-limited"; error: ApiError }
  | { kind: "denied" }
  | { kind: "session" }
  | { kind: "invalid"; fields: ExportFieldErrors }
  | { kind: "other"; error: unknown };

/**
 * The messages of a 400 by the fields the chosen type shows, or `null` when the answer names no
 * field, or any field the zone does not show (then the page cannot put it under a field).
 */
export function exportFailureFields(
  error: ApiError,
  type: RevenueExportType,
): ExportFieldErrors | null {
  const named = fieldErrors(error);
  const fields: ExportFieldErrors = {};
  for (const slot of exportSlots(type)) {
    const message = named[slot];
    if (message !== undefined) fields[slot] = message;
  }
  const found = Object.keys(fields).length;
  return found > 0 && found === Object.keys(named).length ? fields : null;
}

/**
 * Sorts a failed download by its status and code. `type` is the type of the period that was sent.
 * Anything that is not an `ApiError` is `other`, which `describeError` turns into a plain sentence.
 */
export function classifyExportError(
  error: unknown,
  type: RevenueExportType,
): ExportFailure {
  if (!isApiError(error)) return { kind: "other", error };

  const { status, code } = error;
  if (status === 429) return { kind: "rate-limited", error };
  if (status === 401 || code === "ACCOUNT_LOCKED") return { kind: "session" };
  if (status === 403 && code === "PERMISSION_DENIED") return { kind: "denied" };
  if (status === 400 && code === "VALIDATION_FAILED") {
    const fields = exportFailureFields(error, type);
    if (fields !== null) return { kind: "invalid", fields };
  }
  return { kind: "other", error };
}
