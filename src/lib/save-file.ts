// How long the address of a saved file lives. Revoking it at once can cancel the download in some
// browsers, and the file is a few kilobytes.
const REVOKE_AFTER_MS = 10_000;

/**
 * Hands a `Blob` to the browser to save under `fileName`. A plain link cannot fetch the file when
 * the token is in memory and the API wants it in a header, so the page reads the bytes itself and
 * saves them through a short lived address. Browser only: call it from a handler, never during a
 * render.
 */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.hidden = true;
  // Some browsers ignore a click on a link that is not in the page.
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
}
