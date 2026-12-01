"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { ReasonDialog } from "@/components/form/reason-dialog";
import { BreadcrumbTrail } from "@/components/layout/breadcrumb-trail";
import { PageHeader } from "@/components/layout/page-header";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import { NotFoundState } from "@/components/states/not-found-state";
import { ListFailure } from "@/features/admin-catalog/components/list-failure";
import { isApiError } from "@/lib/api/errors";
import { isUuid } from "@/lib/is-uuid";
import { useApi, useSession } from "@/lib/session/auth-provider";
import { can } from "@/lib/session/can";
import { ADMIN_REPORTS_PATH } from "../admin-reports-path";
import {
  ADMIN_REPORTS_FORBIDDEN_MESSAGE,
  ADMIN_REPORTS_TITLE,
  BACK_TO_LIST,
  DETAIL_FAILED_TITLE,
  DETAIL_TITLE,
  REPORT_NOT_FOUND_TITLE,
} from "../admin-reports-text";
import { adminReportQuery } from "../api/moderation";
import { useCloseReportFlow } from "../hooks/use-close-report-flow";
import { detailFocusTarget } from "../row-focus";
import {
  ActionsZone,
  ListingZone,
  ReportZone,
  ResultZone,
} from "./report-detail-zones";

/**
 * The page of one report, `/admin/reports/<id>` (scope #42, `GET /moderation/listing-reports/:id`):
 * the report with the reporter's email and the note in full, the listing it is about with its
 * description, what was decided once it is closed, and "Đã xử lý" and "Bác bỏ" while it is open.
 * The `id` is the id of the REPORT, so the bell of the notifications (#44) can open it with the
 * `target.id` of a `listing_report`. It runs in the browser behind the route gate of the admin.
 *
 * An address that is not a UUID makes no call (the API would answer 400 `INVALID_ID`) and says "not
 * found". A 404 `LISTING_REPORT_NOT_FOUND` is a state of the page, also when it comes from the read
 * that follows a close that lost the race, and it replaces the old answer so no button stays for a
 * report that is gone. Any other failed read of a report already on screen leaves it there.
 */
export function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const api = useApi();
  const session = useSession();
  const mayModerate = can(session, "report:moderate");
  const valid = isUuid(id);
  const query = useQuery({
    ...adminReportQuery(api, id),
    enabled: mayModerate && valid,
  });
  const closing = useCloseReportFlow(detailFocusTarget);
  const { data } = query;

  const failed = isApiError(query.error) ? query.error : null;
  if (
    !mayModerate ||
    (failed?.status === 403 && failed.code === "PERMISSION_DENIED")
  ) {
    return <ForbiddenState message={ADMIN_REPORTS_FORBIDDEN_MESSAGE} />;
  }
  if (
    !valid ||
    (failed?.status === 404 && failed.code === "LISTING_REPORT_NOT_FOUND")
  ) {
    return (
      <NotFoundState
        title={REPORT_NOT_FOUND_TITLE}
        backHref={ADMIN_REPORTS_PATH}
        backLabel={BACK_TO_LIST}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={DETAIL_TITLE}
        breadcrumb={
          <BreadcrumbTrail
            parent={{ label: ADMIN_REPORTS_TITLE, href: ADMIN_REPORTS_PATH }}
            current={DETAIL_TITLE}
          />
        }
      />
      {data !== undefined ? (
        <>
          <ReportZone report={data} />
          {data.resolution !== null && (
            <ResultZone resolution={data.resolution} />
          )}
          <ListingZone report={data} />
          <ActionsZone report={data} onClose={closing.ask} />
        </>
      ) : query.isError ? (
        <ListFailure
          error={query.error}
          title={DETAIL_FAILED_TITLE}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <LoadingState variant="form" fields={4} />
      )}

      {/* One dialog for both buttons. It has no trigger of its own, so it takes focus back through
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
