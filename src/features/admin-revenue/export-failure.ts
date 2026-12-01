// What a failed "Tải Excel" means for the page (scope #43). Pure: no React, no router.

import { isApiError, type ApiError } from "@/lib/api/errors";

/**
 * The four things a failed download can be, by what the page does next:
 * - `rate-limited`: 429. The shared notice counts the wait down and the button stays off until it
 *   ends.
 * - `denied`: 403 `PERMISSION_DENIED`. A warning with the sentence of the page. An admin token
 *   carries `order:report`, so the page does not renew the token and does not try again by itself.
 * - `session`: 401 or `ACCOUNT_LOCKED`. The session layer ends the session (spec 0002), so the page
 *   draws no notice of its own.
 * - `other`: network, timeout, 5xx, a 400 (the page offers only the four periods the API accepts,
 *   so the contract moved), and a 200 that was not the file (`INVALID_RESPONSE`). A red alert, and
 *   the button stays for another try.
 */
export type ExportFailure =
  | { kind: "rate-limited"; error: ApiError }
  | { kind: "denied" }
  | { kind: "session" }
  | { kind: "other"; error: unknown };

/**
 * Sorts a failed download by its status and code. Anything that is not an `ApiError` is `other`,
 * which `describeError` turns into a plain sentence.
 */
export function classifyExportError(error: unknown): ExportFailure {
  if (!isApiError(error)) return { kind: "other", error };

  const { status, code } = error;
  if (status === 429) return { kind: "rate-limited", error };
  if (status === 401 || code === "ACCOUNT_LOCKED") return { kind: "session" };
  if (status === 403 && code === "PERMISSION_DENIED") return { kind: "denied" };
  return { kind: "other", error };
}
