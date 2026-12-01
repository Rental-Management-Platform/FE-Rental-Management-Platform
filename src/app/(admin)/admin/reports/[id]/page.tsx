import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/states/loading-state";
import { DETAIL_TITLE } from "@/features/admin-reports/admin-reports-text";
import { ReportDetail } from "@/features/admin-reports/components/report-detail";

// The route gate draws a loading state until the session is known, so the validator of instant
// navigation never sees this page and warns that the segment was dropped. A page behind a
// gate is not meant to be instant for a guest, so it opts out (Next.js docs, "instant").
export const instant = false;

export const metadata: Metadata = {
  title: DETAIL_TITLE,
  robots: { index: false, follow: false },
};

export default function AdminReportRoute() {
  // `ReportDetail` reads the id with `useParams`, which suspends under Cache Components when the id
  // is not known at build time (Next.js docs, "useParams"), so it needs a boundary. The page
  // header comes from the component, because a not found or forbidden state carries its own `h1`.
  return (
    <Suspense fallback={<LoadingState variant="form" fields={4} />}>
      <ReportDetail />
    </Suspense>
  );
}
