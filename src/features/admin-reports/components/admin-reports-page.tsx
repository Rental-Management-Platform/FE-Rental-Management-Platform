"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpenIcon, FlagIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, type ReactNode } from "react";
import { ReasonDialog } from "@/components/form/reason-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { ListPagination } from "@/components/list-pagination";
import { EmptyState } from "@/components/states/empty-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ListFailure } from "@/features/admin-catalog/components/list-failure";
import { parsePageParam } from "@/features/listing-search/schemas/search-params";
import { isApiError } from "@/lib/api/errors";
import type { AdminListingReport } from "@/lib/api/types";
import { lastPageOf } from "@/lib/pagination";
import { useApi, useSession } from "@/lib/session/auth-provider";
import { can } from "@/lib/session/can";
import { cn } from "@/lib/utils";
import { ADMIN_REPORTS_PATH, RESULTS_HEADING_ID } from "../admin-reports-path";
import {
  ADMIN_REPORTS_DESCRIPTION,
  ADMIN_REPORTS_FAILED_TITLE,
  ADMIN_REPORTS_FORBIDDEN_MESSAGE,
  ADMIN_REPORTS_TITLE,
  CLEAR_FILTERS,
  NO_MATCH_TITLE,
  NO_REPORTS_DESCRIPTION,
  NO_REPORTS_TITLE,
  PAGE_EMPTY_TITLE,
  VIEW_LAST_PAGE,
  reportsHeading,
} from "../admin-reports-text";
import {
  ADMIN_REPORTS_PAGE_SIZE,
  adminReportsListQuery,
  type AdminReportsParams,
} from "../api/moderation";
import { useCloseReportFlow } from "../hooks/use-close-report-flow";
import {
  adminReportsHref,
  hasFilters,
  parseReportFilters,
  type ReportFilters,
} from "../report-filter";
import { rowFocusTarget } from "../row-focus";
import { ReportCards } from "./report-cards";
import { ReportFilterBar } from "./report-filter-bar";
import { ReportRowActions } from "./report-row-actions";
import { ReportStatusTabs } from "./report-status-tabs";
import { ReportTable } from "./report-table";

/**
 * "Báo cáo tin" (scope #42, `GET /moderation/listing-reports`): the reports on listings from every
 * person in every state, with the status tabs, the reason filter, the page links, and "Đã xử lý"
 * and "Bác bỏ" on a report that is still open. It runs in the browser, because the list needs a
 * login, and sits behind the route gate of the admin. The filters and the page are the query of
 * the address, so the page reads `useSearchParams` and its route keeps it inside a `<Suspense>`
 * boundary. A report only records: closing one never hides its listing, and the description of the
 * page and of the dialog say so.
 */
export function AdminReportsPage() {
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseReportFilters((name) => searchParams.get(name)),
    [searchParams],
  );
  const page = parsePageParam(searchParams.get("page"));
  const params: AdminReportsParams = { ...filters, page };

  const api = useApi();
  const router = useRouter();
  const session = useSession();
  const mayModerate = can(session, "report:moderate");
  const closing = useCloseReportFlow(rowFocusTarget);
  const query = useQuery({
    ...adminReportsListQuery(api, params),
    enabled: mayModerate,
  });
  const { data } = query;

  // A page past the last one (typed by hand) goes to the last page that has rows. Never while the
  // rows on screen are the ones of the page before.
  const lastPage =
    data === undefined ? 1 : lastPageOf(data.total, ADMIN_REPORTS_PAGE_SIZE);
  const pastTheEnd =
    data !== undefined &&
    !query.isPlaceholderData &&
    data.total > 0 &&
    data.items.length === 0 &&
    page > lastPage;
  useEffect(() => {
    if (pastTheEnd) router.replace(adminReportsHref(filters, lastPage));
  }, [pastTheEnd, router, filters, lastPage]);

  if (
    !mayModerate ||
    (data === undefined &&
      isApiError(query.error) &&
      query.error.status === 403 &&
      query.error.code === "PERMISSION_DENIED")
  ) {
    return <ForbiddenState message={ADMIN_REPORTS_FORBIDDEN_MESSAGE} />;
  }

  const renderActions = (
    report: AdminListingReport,
    size: "sm" | "lg",
  ): ReactNode => (
    <ReportRowActions report={report} size={size} onClose={closing.ask} />
  );

  const renderBody = (): ReactNode => {
    if (data === undefined) {
      return query.isError ? (
        <ListFailure
          error={query.error}
          title={ADMIN_REPORTS_FAILED_TITLE}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <LoadingState variant="table" />
      );
    }
    return (
      <section aria-labelledby={RESULTS_HEADING_ID} className="flex flex-col">
        {/* The count is read out again when it changes. With no rows the empty state below says
            it, so the heading is for a screen reader only. */}
        {/* `tabIndex` lets code send focus here when the row of a write left the list. */}
        <h2
          id={RESULTS_HEADING_ID}
          tabIndex={-1}
          aria-live="polite"
          className={cn(
            "px-(--card-spacing) pt-4 pb-3 text-base outline-hidden",
            data.total === 0 && "sr-only",
          )}
        >
          {reportsHeading(data.total)}
        </h2>

        {data.total === 0 ? (
          <NoReports filters={filters} />
        ) : data.items.length === 0 ? (
          pastTheEnd ? (
            <LoadingState variant="table" />
          ) : (
            <EmptyState
              icon={BookOpenIcon}
              title={PAGE_EMPTY_TITLE}
              action={
                <Button asChild variant="outline" size="lg">
                  <Link href={adminReportsHref(filters, lastPage)}>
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
              <ReportTable
                rows={data.items}
                actions={(report) => renderActions(report, "sm")}
              />
            </div>
            <div className="md:hidden">
              <ReportCards
                rows={data.items}
                actions={(report) => renderActions(report, "lg")}
              />
            </div>
          </>
        )}

        {data.total > ADMIN_REPORTS_PAGE_SIZE && (
          <div className="border-t px-(--card-spacing) py-4">
            <ListPagination
              page={page}
              pageSize={ADMIN_REPORTS_PAGE_SIZE}
              total={data.total}
              hrefFor={(next) => adminReportsHref(filters, next)}
              itemLabel="báo cáo"
            />
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={ADMIN_REPORTS_TITLE}
        description={ADMIN_REPORTS_DESCRIPTION}
      />
      <ReportFilterBar filters={filters} firstRow={data?.items[0]} />
      <Card>
        <ReportStatusTabs filters={filters} />
        {renderBody()}
      </Card>

      {/* One dialog for every row. It has no trigger of its own, so it takes focus back through
          `useReturnFocus` (inside `useCloseReportFlow`). */}
      <ReasonDialog
        open={closing.open}
        onOpenChange={closing.onOpenChange}
        title={closing.title}
        description={closing.description}
        confirmLabel={closing.confirmLabel}
        placeholder={closing.placeholder}
        onSubmit={closing.submit}
        onCloseAutoFocus={closing.onCloseAutoFocus}
      />
    </div>
  );
}

/** The skeleton for the route's `Suspense` fallback, drawn until the address is known. */
export function AdminReportsSkeleton() {
  return (
    <Card>
      <LoadingState variant="table" />
    </Card>
  );
}

// No rows. With nothing set it says there is no report at all; with a filter or a tab set it says
// nothing matched and offers the way back.
function NoReports({ filters }: { filters: ReportFilters }) {
  if (!hasFilters(filters)) {
    return (
      <EmptyState
        icon={FlagIcon}
        title={NO_REPORTS_TITLE}
        description={NO_REPORTS_DESCRIPTION}
      />
    );
  }
  return (
    <EmptyState
      icon={FlagIcon}
      title={NO_MATCH_TITLE}
      action={
        <Button asChild variant="outline" size="lg">
          <Link href={ADMIN_REPORTS_PATH}>{CLEAR_FILTERS}</Link>
        </Button>
      }
    />
  );
}
