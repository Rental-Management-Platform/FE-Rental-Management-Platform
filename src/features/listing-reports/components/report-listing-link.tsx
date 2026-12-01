"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type MouseEvent } from "react";
import { isAbortError } from "@/lib/api/abort";
import { isApiError } from "@/lib/api/errors";
import type { ListingDetail, ListingReport } from "@/lib/api/types";
import { FOCUS_RING } from "@/lib/focus-ring";
import { listingPath } from "@/lib/listing-path";
import { cn } from "@/lib/utils";
import { useApi } from "@/lib/session/auth-provider";
import { LISTING_CHECKING_LABEL, LISTING_GONE_NOTICE } from "../texts";

type ReportListingLinkProps = {
  listing: ListingReport["listing"];
};

// A click that opens the link in the same tab with the left button and no modifier. Anything else
// (Ctrl or Command, Shift, a middle click) is the browser's to follow: a new tab needs no check.
const isPlainClick = (event: MouseEvent<HTMLAnchorElement>) =>
  !event.defaultPrevented &&
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

/**
 * The title of the listing in a row of "Báo cáo của tôi" (spec 0028, AC-15). The list of a person's
 * own reports is a record, not a list of public listings, so a row can point at a listing that was
 * hidden or deleted since. The title is a real link to the listing, built from the slug and code
 * of the answer. A plain click is caught: one read of `GET /listings/<code>` (with the token when
 * there is one) tells whether the page still opens.
 *
 * - 200: the listing opens.
 * - 404 `LISTING_NOT_FOUND`: the person stays on the page and the row says "Tin này không còn hiển
 *   thị". The notice stays until the page reloads.
 * - Any other failure (a 429, a 5xx, no network): the listing opens anyway, so its own page shows
 *   its own failure.
 *
 * A click with Ctrl or Command, a middle click, and a browser with JavaScript off follow the link
 * directly. A row never starts a second check while one runs.
 */
export function ReportListingLink({ listing }: ReportListingLinkProps) {
  const api = useApi();
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [gone, setGone] = useState(false);
  // State lags a render behind a fast second click, so a ref says "a check is running" at once.
  const inFlight = useRef(false);
  const href = listingPath(listing.slug, listing.code);

  const check = async () => {
    inFlight.current = true;
    setChecking(true);
    try {
      await api.get<ListingDetail>(`/listings/${listing.code}`, {
        auth: "optional",
      });
      router.push(href);
    } catch (error) {
      // The session changed under the read (a sign out in this tab): there is nowhere to go.
      if (isAbortError(error)) return;
      if (isApiError(error) && error.code === "LISTING_NOT_FOUND") {
        setGone(true);
        return;
      }
      router.push(href);
    } finally {
      inFlight.current = false;
      setChecking(false);
    }
  };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (inFlight.current) return;
    void check();
  };

  return (
    <div className="flex min-w-0 flex-col">
      <Link
        href={href}
        onClick={onClick}
        aria-busy={checking}
        title={listing.title}
        className={cn(
          FOCUS_RING,
          "w-fit max-w-full rounded-sm font-medium break-words hover:underline",
        )}
      >
        <span className="line-clamp-2">{listing.title}</span>
        {checking && <span className="sr-only">{LISTING_CHECKING_LABEL}</span>}
      </Link>
      {/* The live region is always there and fills in when the check says "gone", so a screen
          reader hears it. It is the result of the click, not a note about the row. */}
      <span
        role="status"
        className="text-sm text-muted-foreground empty:hidden"
      >
        {gone ? LISTING_GONE_NOTICE : null}
      </span>
    </div>
  );
}
