import type { Metadata } from "next";
import { Suspense } from "react";
import {
  NotificationsScreen,
  NotificationsSkeleton,
} from "@/features/notifications/components/notifications-screen";
import { NOTIFICATIONS_TITLE } from "@/features/notifications/texts";

// The route gate of the account group draws a loading state until the session is known, so the
// validator of instant navigation never sees this page and warns that the segment was dropped. A
// page behind a gate is not meant to be instant for a guest, so it opts out (Next.js docs,
// "instant").
export const instant = false;

// Private to the signed in person, and closed in `robots.txt` too: `/account` is already under its
// rule, and the page is not in the sitemap (spec 0029, AC-5).
export const metadata: Metadata = {
  title: NOTIFICATIONS_TITLE,
  robots: { index: false, follow: false },
};

// "Thông báo" (scope #44). A public page sets its own padding.
export default function NotificationsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      {/* `NotificationsScreen` reads `useSearchParams` from M2 on (the tab and the page), which
          needs a boundary. */}
      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsScreen />
      </Suspense>
    </div>
  );
}
