import { Skeleton } from "@/components/ui/skeleton";
import { LOADING_LABEL } from "../texts";

const ROWS = [0, 1, 2, 3, 4];

/**
 * The loading state of the list (spec 0029, AC-13): rows with the same box as a real row (the dot,
 * a title, a line of body and the time), so the zone does not jump when the answer arrives. The
 * hidden text tells a screen reader why nothing is there yet.
 */
export function NotificationRowsSkeleton() {
  return (
    <div aria-busy="true">
      <span role="status" className="sr-only">
        {LOADING_LABEL}
      </span>
      <ul className="flex flex-col divide-y border-t">
        {ROWS.map((row) => (
          <li
            key={row}
            className="flex items-start gap-3 px-(--card-spacing) py-4"
          >
            <Skeleton className="mt-2 size-2.5 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-24" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
