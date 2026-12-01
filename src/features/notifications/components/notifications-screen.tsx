"use client";

import { useQuery } from "@tanstack/react-query";
import { BellIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import { Card } from "@/components/ui/card";
import { ListFailure } from "@/features/admin-catalog/components/list-failure";
import { isPermissionDenied } from "@/lib/api/retry-after-refresh";
import {
  useApi,
  useSession,
  useSessionActions,
} from "@/lib/session/auth-provider";
import { mayUseNotifications } from "../access";
import { notificationsListQuery } from "../api/notification-queries";
import {
  FORBIDDEN_MESSAGE,
  LIST_FAILED_TITLE,
  NOTIFICATIONS_TITLE,
  NO_NOTIFICATIONS_TITLE,
  notificationsHeading,
} from "../texts";
import { NotificationContent } from "./notification-row";

const RESULTS_HEADING_ID = "notifications-heading";

/**
 * The page of notifications (scope #44, spec 0029, AC-5 to AC-7, `GET /me/notifications`). It runs in
 * the browser, because the list needs a login, and sits behind the route gate of the account group.
 *
 * A renter, or a person without `notification:read`, sees the forbidden state and no request is made
 * (the API answers 403 to a renter).
 */
export function NotificationsScreen() {
  const api = useApi();
  const session = useSession();
  const { refreshToken } = useSessionActions();
  const mayRead = mayUseNotifications(session);
  const query = useQuery({
    ...notificationsListQuery(api, refreshToken, { unread: false, page: 1 }),
    enabled: mayRead,
  });
  const { data } = query;

  // A second 403 (the first one already renewed the token) is the forbidden state, like having no
  // permission at all.
  if (!mayRead || (data === undefined && isPermissionDenied(query.error))) {
    return <ForbiddenState message={FORBIDDEN_MESSAGE} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={NOTIFICATIONS_TITLE} />
      <Card>
        {data === undefined ? (
          query.isError ? (
            <ListFailure
              error={query.error}
              title={LIST_FAILED_TITLE}
              onRetry={() => void query.refetch()}
            />
          ) : (
            <LoadingState variant="table" />
          )
        ) : (
          <section
            aria-labelledby={RESULTS_HEADING_ID}
            className="flex flex-col"
          >
            <h2
              id={RESULTS_HEADING_ID}
              aria-live="polite"
              className="px-(--card-spacing) pb-3 text-base"
            >
              {notificationsHeading(data.total)}
            </h2>
            {data.items.length === 0 ? (
              <EmptyState icon={BellIcon} title={NO_NOTIFICATIONS_TITLE} />
            ) : (
              <ul className="flex flex-col divide-y border-t">
                {data.items.map((notification) => (
                  <li
                    key={notification.id}
                    className="flex px-(--card-spacing) py-4"
                  >
                    <NotificationContent notification={notification} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </Card>
    </div>
  );
}

/** The skeleton for the route's `Suspense` fallback. */
export function NotificationsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={NOTIFICATIONS_TITLE} />
      <Card>
        <LoadingState variant="table" />
      </Card>
    </div>
  );
}
