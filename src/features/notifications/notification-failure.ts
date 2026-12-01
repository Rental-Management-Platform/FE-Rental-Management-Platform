// What a failed write says (spec 0029, AC-9, AC-10, AC-12 and AC-13). Pure: no React.

import { isApiError } from "@/lib/api/errors";
import { RATE_LIMITED_TOAST } from "./texts";

/**
 * The words of the toast for a failed write. A 429 says so, because the person can do nothing
 * about the sentence "try again" in the same second, and nothing retries by itself. Anything else
 * (a 5xx, no network, a 404 of a row that is gone) is the sentence of the action.
 */
export const writeFailureMessage = (
  error: unknown,
  fallback: string,
): string =>
  isApiError(error) && error.status === 429 ? RATE_LIMITED_TOAST : fallback;
