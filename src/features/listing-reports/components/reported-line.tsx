import { FlagIcon } from "lucide-react";
import type { Ref } from "react";
import { FOCUS_RING } from "@/lib/focus-ring";
import { cn } from "@/lib/utils";
import { REPORTED_LINE } from "../texts";

/**
 * The line that takes the place of the button once an open report of this person exists (spec
 * 0028, AC-2 and AC-6). It takes focus (`tabIndex={-1}`) when a send just turned the button into
 * it, because the button focus came from is gone.
 */
export function ReportedLine({ ref }: { ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={cn(
        "flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground",
        FOCUS_RING,
      )}
    >
      <FlagIcon aria-hidden="true" className="size-4 shrink-0" />
      <span>{REPORTED_LINE}</span>
    </div>
  );
}
