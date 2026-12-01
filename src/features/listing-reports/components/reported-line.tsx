import { FlagIcon } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";
import { FOCUS_RING } from "@/lib/focus-ring";
import { cn } from "@/lib/utils";
import { REPORTED_LINE, VIEW_MY_REPORT } from "../texts";

type ReportedLineProps = {
  /** Where "Xem báo cáo" goes. Left out for a person who may not read their reports. */
  href?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * The line that takes the place of the button once an open report of this person exists (spec
 * 0028, AC-2 and AC-6), followed by a link to "Báo cáo của tôi". It takes focus (`tabIndex={-1}`)
 * when a send just turned the button into it, because the button focus came from is gone.
 */
export function ReportedLine({ href, ref }: ReportedLineProps) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={cn(
        "flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 text-sm text-muted-foreground",
        FOCUS_RING,
      )}
    >
      <span className="flex items-center gap-2">
        <FlagIcon aria-hidden="true" className="size-4 shrink-0" />
        {REPORTED_LINE}
      </span>
      {href !== undefined && (
        <Link
          href={href}
          className={cn(
            "inline-flex min-h-11 items-center rounded-sm font-medium text-primary underline-offset-4 hover:underline",
            FOCUS_RING,
          )}
        >
          {VIEW_MY_REPORT}
        </Link>
      )}
    </div>
  );
}
