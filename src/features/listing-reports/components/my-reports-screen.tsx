"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpenIcon, FlagIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ListPagination } from "@/components/list-pagination";
import { EmptyState } from "@/components/states/empty-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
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
import { MY_REPORTS_PATH, mayReadMyReports } from "../access";
import { MY_REPORTS_PAGE_SIZE } from "../api/report-api";
import { myReportsListQuery } from "../api/my-reports-query";
import { myReportsHref, parseMyReportsStatus } from "../report-filter";
import {
  MY_REPORTS_FAILED_TITLE,
  MY_REPORTS_FORBIDDEN_MESSAGE,
  MY_REPORTS_TITLE,
  NO_MATCH_TITLE,
  NO_REPORTS_TITLE,
  PAGE_EMPTY_TITLE,
  VIEW_ALL,
  VIEW_LAST_PAGE,
  myReportsHeading,
} from "../texts";
import { MyReportCards } from "./my-report-cards";
import { MyReportStatusTabs } from "./my-report-status-tabs";
import { MyReportsTable } from "./my-reports-table";

const RESULTS_HEADING_ID = "my-reports-heading";

/**
 * "Báo cáo của tôi" (scope #41, spec 0028, AC-12 to AC-16, `GET /me/reports`): the reports this
 * person sent, newest first, with the status tabs, the page links, and "Xem chi tiết" on each row.
 * It runs in the browser, because the list needs a login, and sits behind the route gate of the
 * account group. The status and the page are the query of the address, so the page reads
 * `useSearchParams` and its route keeps it inside a `<Suspense>` boundary.
 *
 * An admin, or a person without `report:read`, sees the forbidden state and no request is made
 * (the API answers 403 to an admin). A report is only a record: there is nothing to edit or
 * withdraw here.
 */
export function MyReportsScreen() {
  const searchParams = useSearchParams();
  const status = parseMyReportsStatus(searchParams.get("status"));
  const page = parsePageParam(searchParams.get("page"));

  const api = useApi();
  const router = useRouter();
  const session = useSession();
  const { refreshToken } = useSessionActions();
  const mayRead = mayReadMyReports(session);
  const query = useQuery({
    ...myReportsListQuery(api, refreshToken, { status, page }),
    enabled: mayRead,
  });
  const { data } = query;

  // A page past the last one (typed by hand) goes to the last page that has rows. Never while the
  // rows on screen are the ones of the page before.
  const lastPage =
    data === undefined ? 1 : lastPageOf(data.total, MY_REPORTS_PAGE_SIZE);
  const pastTheEnd =
    data !== undefined &&
    !query.isPlaceholderData &&
    data.total > 0 &&
    data.items.length === 0 &&
    page > lastPage;
  useEffect(() => {
    if (pastTheEnd) router.replace(myReportsHref(status, lastPage));
  }, [pastTheEnd, router, status, lastPage]);

  // A second 403 (the first one already renewed the token) is the forbidden state, like having no
  // permission at all.
  if (!mayRead || (data === undefined && isPermissionDenied(query.error))) {
    return <ForbiddenState message={MY_REPORTS_FORBIDDEN_MESSAGE} />;
  }

  const renderBody = (): ReactNode => {
    if (data === undefined) {
      if (!query.isError) return <LoadingState variant="table" />;
      // A 400: the address held something the API refused, so the contract moved. The message and
      // a way back to the whole list.
      if (isApiError(query.error) && query.error.status === 400) {
        return (
          <EmptyState
            icon={TriangleAlertIcon}
            title={describeError(query.error).message}
            action={
              <Button asChild variant="outline" size="lg">
                <Link href={MY_REPORTS_PATH}>{VIEW_ALL}</Link>
              </Button>
            }
          />
        );
      }
      return (
        <ListFailure
          error={query.error}
          title={MY_REPORTS_FAILED_TITLE}
          onRetry={() => void query.refetch()}
        />
      );
    }

    return (
      <section aria-labelledby={RESULTS_HEADING_ID} className="flex flex-col">
        {/* The count is read out again when it changes. With no rows the empty state below says
            it, so the heading is for a screen reader only. */}
        <h2
          id={RESULTS_HEADING_ID}
          aria-live="polite"
          className={cn(
            "px-(--card-spacing) pt-4 pb-3 text-base",
            data.total === 0 && "sr-only",
          )}
        >
          {myReportsHeading(data.total)}
        </h2>

        {data.total === 0 ? (
          status === "all" ? (
            <EmptyState icon={FlagIcon} title={NO_REPORTS_TITLE} />
          ) : (
            <EmptyState icon={FlagIcon} title={NO_MATCH_TITLE} />
          )
        ) : data.items.length === 0 ? (
          pastTheEnd ? (
            <LoadingState variant="table" />
          ) : (
            <EmptyState
              icon={BookOpenIcon}
              title={PAGE_EMPTY_TITLE}
              action={
                <Button asChild variant="outline" size="lg">
                  <Link href={myReportsHref(status, lastPage)}>
                    {VIEW_LAST_PAGE}
                  </Link>
                </Button>
              }
            />
          )
        ) : (
          <>
            {/* The same rows twice: a table from `md` and stacked blocks below it. The hidden
                one is `display: none`, so a screen reader reads only one. */}
            <div className="hidden md:block">
              <MyReportsTable rows={data.items} />
            </div>
            <div className="md:hidden">
              <MyReportCards rows={data.items} />
            </div>
          </>
        )}

        {data.total > MY_REPORTS_PAGE_SIZE && (
          <div className="border-t px-(--card-spacing) py-4">
            <ListPagination
              page={page}
              pageSize={MY_REPORTS_PAGE_SIZE}
              total={data.total}
              hrefFor={(next) => myReportsHref(status, next)}
              itemLabel="báo cáo"
              size="lg"
            />
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={MY_REPORTS_TITLE} />
      <Card>
        <MyReportStatusTabs status={status} />
        {renderBody()}
      </Card>
    </div>
  );
}

/** The skeleton for the route's `Suspense` fallback, drawn until the address is known. */
export function MyReportsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={MY_REPORTS_TITLE} />
      <Card>
        <LoadingState variant="table" />
      </Card>
    </div>
  );
}
