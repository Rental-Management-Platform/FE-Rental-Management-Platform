// Where a notification goes when it is opened (spec 0029, AC-8). Pure: no React, no router.

import type { AppNotification } from "@/lib/api/types";
import { isUuid } from "@/lib/is-uuid";

/**
 * The page a notification points to, from its `target`. The backend sends a kind and an id and
 * knows nothing about our addresses, so each kind is mapped here:
 *
 * - `listing`: the edit page of the landlord's own listing.
 * - `landlord`: the public profile of the landlord.
 * - `listing_report`: the report in the admin queue.
 * - `order`: the admin order list. An admin has no page for one order, and the API does not let an
 *   admin read the order of another person, so the list is the closest page there is.
 *
 * `null` for a notification with no target, for a kind this build does not know (a new kind the
 * backend added), and for an `id` that is not a UUID, so an address is never built from text that
 * cannot be an id. The row is then a button that only marks it read.
 */
export function toNotificationHref(
  target: AppNotification["target"],
): string | null {
  if (target === null) return null;
  const { kind, id } = target;
  if (!isUuid(id)) return null;
  switch (kind) {
    case "listing":
      return `/landlord/listings/${id}/edit`;
    case "landlord":
      return `/chu-tro/${id}`;
    case "listing_report":
      return `/admin/reports/${id}`;
    case "order":
      // The list does not use the id, but an id that cannot be one marks a notification this page
      // does not trust.
      return "/admin/orders";
    default:
      return null;
  }
}
