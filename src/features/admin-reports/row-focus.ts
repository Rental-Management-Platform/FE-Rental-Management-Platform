// Where focus goes when the dialog of a close ends and the button that opened it is gone (scope
// #42). These read the page, so they are only called from a handler at the edge, never while
// rendering.

import { DETAIL_HEADING_ID, RESULTS_HEADING_ID } from "./admin-reports-path";

/**
 * A control of the row, in the table or in the blocks, whichever one is on screen (the other is
 * `display: none`, so it has no `offsetParent` and cannot take focus). A closed report keeps only
 * its "Xem chi tiết" link, so that is where focus lands when "Đã xử lý" or "Bác bỏ" left. When the
 * row has no control on screen, because a status tab made it leave the list, focus goes to the
 * heading of the results, so a keyboard or screen reader user lands on the count that just changed.
 */
export function rowFocusTarget(id: string | undefined): HTMLElement | null {
  const control =
    id === undefined
      ? undefined
      : [
          ...document.querySelectorAll<HTMLElement>(
            `[data-report-actions="${CSS.escape(id)}"] :is(button, a)`,
          ),
        ].find((candidate) => candidate.offsetParent !== null);
  return control ?? document.getElementById(RESULTS_HEADING_ID);
}

/** On the page of a report both buttons leave after a close, so focus goes to its status heading. */
export const detailFocusTarget = (): HTMLElement | null =>
  document.getElementById(DETAIL_HEADING_ID);
