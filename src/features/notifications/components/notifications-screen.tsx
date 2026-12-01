"use client";

import { useQuery } from "@tanstack/react-query";
import { BellIcon, BookOpenIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ListPagination } from "@/components/list-pagination";
import { EmptyState } from "@/components/states/empty-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ListFailure } from "@/features/admin-catalog/components/list-failure";
import { parsePageParam } from "@/features/listing-search/schemas/search-params";
import { describeError, isApiError } from "@/lib/api/errors";
import { isPermissionDenied } from "@/lib/api/retry-after-refresh";
import { lastPageOf } from "@/lib/pagination";
import {
  useApi,
  useSession,
  useSessionActions,
} from "@/lib/session/auth-provider";
import { cn } from "@/lib/utils";
import { NOTIFICATIONS_PATH, mayUseNotifications } from "../access";
import { NOTIFICATIONS_PAGE_SIZE } from "../api/notification-api";
import { notificationsListQuery } from "../api/notification-queries";
import { useMarkNotificationRead } from "../hooks/use-mark-notification-read";
import { useRefreshOnNew } from "../hooks/use-refresh-on-new";
import { useWatchedCount } from "../hooks/use-watched-count";
import {
  notificationsHref,
  parseNotificationsTab,
} from "../notification-filter";
import {
  FORBIDDEN_MESSAGE,
  ITEM_LABEL,
  LIST_FAILED_TITLE,
  NOTIFICATIONS_TITLE,
  NO_NOTIFICATIONS_TITLE,
  NO_UNREAD_TITLE,
  PAGE_EMPTY_TITLE,
  VIEW_ALL,
  VIEW_LAST_PAGE,
  notificationsHeading,
} from "../texts";
import { MarkAllReadButton } from "./mark-all-read-button";
import { NotificationList } from "./notification-list";
import { NotificationTabs } from "./notification-tabs";
import { NotificationRowsSkeleton } from "./notifications-skeleton";
import { PreferencesPanel } from "./preferences-panel";

const RESULTS_HEADING_ID = "notifications-heading";

/**
 * The page of notifications (scope #44, spec 0029, AC-5 to AC-13, `GET /me/notifications`): the
 * tabs, the list of the person's own notifications newest first, the page links, "Đánh dấu tất cả
 * đã đọc", and a click on a row that opens what it is about and counts it as read. It runs in the
 * browser, because the list needs a login, and sits behind the route gate of the account group. The
 * tab and the page are the query of the address, so the page reads `useSearchParams` and its route
 * keeps it inside a `<Suspense>` boundary.
 *
 * A renter, or a person without `notification:read`, sees the forbidden state and no request is
 * made (the API answers 403 to a renter).
 */
export function NotificationsScreen() {
  const searchParams = useSearchParams();
  const tab = parseNotificationsTab(
    searchParams.get("tab"),
    searchParams.get("unread"),
  );
  const unread = tab === "unread";
  const page = parsePageParam(searchParams.get("page"));

  const api = useApi();
  const router = useRouter();
  const session = useSession();
  const { refreshToken } = useSessionActions();
  const mayRead = mayUseNotifications(session);
  const query = useQuery({
    ...notificationsListQuery(api, refreshToken, { unread, page }),
    enabled: mayRead && tab !== "settings",
  });
  const { data } = query;

  const openNotification = useMarkNotificationRead();
  const watchedCount = useWatchedCount();
  useRefreshOnNew(watchedCount);

  // A page past the last one (typed by hand) goes to the last page that has rows. Never while the
  // rows on screen are the ones of the page before.
  const lastPage =
    data === undefined ? 1 : lastPageOf(data.total, NOTIFICATIONS_PAGE_SIZE);
  const pastTheEnd =
    data !== undefined &&
    !query.isPlaceholderData &&
    data.total > 0 &&
    data.items.length === 0 &&
    page > lastPage;
  useEffect(() => {
    if (pastTheEnd) router.replace(notificationsHref(tab, lastPage));
  }, [pastTheEnd, router, tab, lastPage]);

  // A second 403 (the first one already renewed the token) is the forbidden state, like having no
  // permission at all.
  if (
    !mayRead ||
    (tab !== "settings" &&
      data === undefined &&
      isPermissionDenied(query.error))
  ) {
    return <ForbiddenState message={FORBIDDEN_MESSAGE} />;
  }

  const renderList = (): ReactNode => {
    if (data === undefined) {
      if (!query.isError) return <NotificationRowsSkeleton />;
      // A 400: the address held something the API refused, so the contract moved. The message and
      // a way back to the whole list.
      if (isApiError(query.error) && query.error.status === 400) {
        return (
          <EmptyState
            icon={TriangleAlertIcon}
            title={describeError(query.error).message}
            action={
              <Button asChild variant="outline" size="lg">
                <Link href={NOTIFICATIONS_PATH}>{VIEW_ALL}</Link>
              </Button>
            }
          />
        );
      }
      return (
        <ListFailure
          error={query.error}
          title={LIST_FAILED_TITLE}
          onRetry={() => void query.refetch()}
        />
      );
    }

    return (
      <section aria-labelledby={RESULTS_HEADING_ID} className="flex flex-col">
        {/* The count is read out again when it changes. With no rows the empty state below says
            it, so the heading is for a screen reader only. The button of "mark all" shares the
            row and wraps under the count on a phone. */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-(--card-spacing) pt-4 pb-3">
          <h2
            id={RESULTS_HEADING_ID}
            aria-live="polite"
            className={cn("text-base", data.total === 0 && "sr-only")}
          >
            {notificationsHeading(data.total)}
          </h2>
          {data.total > 0 && <MarkAllReadButton unreadCount={watchedCount} />}
        </div>

        {data.total === 0 ? (
          <EmptyState
            icon={BellIcon}
            title={unread ? NO_UNREAD_TITLE : NO_NOTIFICATIONS_TITLE}
          />
        ) : data.items.length === 0 ? (
          pastTheEnd ? (
            <NotificationRowsSkeleton />
          ) : (
            <EmptyState
              icon={BookOpenIcon}
              title={PAGE_EMPTY_TITLE}
              action={
                <Button asChild variant="outline" size="lg">
                  <Link href={notificationsHref(tab, lastPage)}>
                    {VIEW_LAST_PAGE}
                  </Link>
                </Button>
              }
            />
          )
        ) : (
          <NotificationList rows={data.items} onOpen={openNotification} />
        )}

        {data.total > NOTIFICATIONS_PAGE_SIZE && (
          <div className="border-t px-(--card-spacing) py-4">
            <ListPagination
              page={page}
              pageSize={NOTIFICATIONS_PAGE_SIZE}
              total={data.total}
              hrefFor={(next) => notificationsHref(tab, next)}
              itemLabel={ITEM_LABEL}
              size="lg"
            />
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={NOTIFICATIONS_TITLE} />
      <Card>
        <NotificationTabs tab={tab} />
        {tab === "settings" ? <PreferencesPanel /> : renderList()}
      </Card>
    </div>
  );
}

/** The skeleton for the route's `Suspense` fallback, drawn until the address is known. */
export function NotificationsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={NOTIFICATIONS_TITLE} />
      <Card>
        <NotificationRowsSkeleton />
      </Card>
    </div>
  );
}
