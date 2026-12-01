import { abortError } from "./abort";
import { isApiError } from "./errors";

/** A 403 `PERMISSION_DENIED`: the person lacks the permission, or their token predates it. */
export const isPermissionDenied = (error: unknown): boolean =>
  isApiError(error) &&
  error.status === 403 &&
  error.code === "PERMISSION_DENIED";

/**
 * Runs `call`, and when it answers 403 `PERMISSION_DENIED` asks the session for a new token and
 * runs it once more. A token issued before a permission was granted keeps answering 403 until it is
 * renewed, although the session already shows the permission (spec 0024, AC-17, and spec 0028,
 * AC-11).
 *
 * At most once per call, and not at all when the caller left meanwhile (`signal` aborted). A failed
 * renewal throws its own `ApiError`, so the screen shows the matching state (a 429 wait, a 5xx, no
 * network). A second 403 is thrown as it is, and the screen shows what a refused person sees. Only
 * use it for a call the backend answers 403 for before it counts or writes anything: a call that may
 * have already done its work must not be repeated.
 *
 * `refreshToken` is `useSessionActions().refreshToken`.
 */
export async function retryAfterRefresh<T>(
  call: () => Promise<T>,
  refreshToken: () => Promise<void>,
  signal?: AbortSignal,
): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (!isPermissionDenied(error)) throw error;
    await refreshToken();
    if (signal?.aborted) throw abortError();
    return call();
  }
}
