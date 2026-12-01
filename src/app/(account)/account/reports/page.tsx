import type { Metadata } from "next";
import { Suspense } from "react";
import {
  MyReportsScreen,
  MyReportsSkeleton,
} from "@/features/listing-reports/components/my-reports-screen";
import { MY_REPORTS_TITLE } from "@/features/listing-reports/texts";

// The route gate of the account group draws a loading state until the session is known, so the
// validator of instant navigation never sees this page and warns that the segment was dropped. A
// page behind a gate is not meant to be instant for a guest, so it opts out (Next.js docs,
// "instant").
export const instant = false;

// Private to the signed in person, and closed in `robots.txt` too: `/account` is already under its
// rule, and the page is not in the sitemap (spec 0028, AC-12).
export const metadata: Metadata = {
  title: MY_REPORTS_TITLE,
  robots: { index: false, follow: false },
};

// "Báo cáo của tôi" (scope #41). A public page sets its own padding.
export default function MyReportsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      {/* `MyReportsScreen` reads `useSearchParams` (the status and the page), which needs a
          boundary. */}
      <Suspense fallback={<MyReportsSkeleton />}>
        <MyReportsScreen />
      </Suspense>
    </div>
  );
}
