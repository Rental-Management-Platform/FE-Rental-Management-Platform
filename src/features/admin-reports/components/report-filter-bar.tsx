"use client";

import { XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REASON_LABELS, REASON_ORDER } from "@/features/listing-reports/texts";
import type { AdminListingReport } from "@/lib/api/types";
import { ADMIN_REPORTS_PATH } from "../admin-reports-path";
import {
  ALL_REASONS,
  CLEAR_FILTERS,
  FILTERS_LABEL,
  FILTER_CHIPS_LABEL,
  LISTING_CHIP_FALLBACK,
  NO_NAME,
  REASON_FILTER_LABEL,
  REPORTER_CHIP_FALLBACK,
  listingChip,
  removeFilterName,
  reporterChip,
} from "../admin-reports-text";
import {
  adminReportsHref,
  hasFilters,
  type ReasonFilter,
  type ReportFilters,
} from "../report-filter";

const REASON_OPTIONS: readonly { value: ReasonFilter; label: string }[] = [
  { value: "all", label: ALL_REASONS },
  ...REASON_ORDER.map((reason) => ({
    value: reason,
    label: REASON_LABELS[reason],
  })),
];

/**
 * The filter zone above the list (scope #42): the reason, as a select that writes the address at
 * once and goes to page 1, so the filters are shared by sharing the link and Back undoes it. The
 * status is the tab row of the list zone. The listing and the reporter have no field, because an
 * id is not something a person types: a link on a row sets them, and they show here as chips that
 * remove themselves. A chip is named after the first row of the answer when that row is the same
 * listing or person, and says "Một tin" or "Một người báo" until then, so it never names someone
 * else's row.
 */
export function ReportFilterBar({
  filters,
  firstRow,
}: {
  filters: ReportFilters;
  /** The first row on screen, only used to put a name on a chip. */
  firstRow: AdminListingReport | undefined;
}) {
  const router = useRouter();
  const reasonId = useId();

  const listingName =
    filters.listingId !== null && firstRow?.listing.id === filters.listingId
      ? firstRow.listing.title
      : LISTING_CHIP_FALLBACK;
  const reporterName =
    filters.reporterId !== null && firstRow?.reporter.id === filters.reporterId
      ? firstRow.reporter.name?.trim() || firstRow.reporter.email || NO_NAME
      : REPORTER_CHIP_FALLBACK;

  const chips = [
    ...(filters.listingId === null
      ? []
      : [
          {
            key: "listing",
            label: listingChip(listingName),
            href: adminReportsHref({ ...filters, listingId: null }, 1),
          },
        ]),
    ...(filters.reporterId === null
      ? []
      : [
          {
            key: "reporter",
            label: reporterChip(reporterName),
            href: adminReportsHref({ ...filters, reporterId: null }, 1),
          },
        ]),
  ];

  return (
    <Card role="search" aria-label={FILTERS_LABEL}>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-[20rem]">
          <Field>
            <FieldLabel htmlFor={reasonId}>{REASON_FILTER_LABEL}</FieldLabel>
            <Select
              value={filters.reason}
              onValueChange={(reason) =>
                router.push(
                  adminReportsHref(
                    { ...filters, reason: reason as ReasonFilter },
                    1,
                  ),
                  { scroll: false },
                )
              }
            >
              <SelectTrigger id={reasonId} size="lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REASON_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        {chips.length > 0 && (
          <div
            role="group"
            aria-label={FILTER_CHIPS_LABEL}
            className="flex flex-wrap items-center gap-2"
          >
            {chips.map((chip) => (
              <Button
                key={chip.key}
                asChild
                variant="outline"
                size="lg"
                className="max-w-full"
              >
                <Link
                  href={chip.href}
                  scroll={false}
                  aria-label={removeFilterName(chip.label)}
                >
                  <span className="truncate">{chip.label}</span>
                  <XIcon data-icon="inline-end" aria-hidden="true" />
                </Link>
              </Button>
            ))}
          </div>
        )}
        {hasFilters(filters) && (
          <div className="flex justify-end">
            <Button asChild variant="ghost" size="lg">
              <Link href={ADMIN_REPORTS_PATH}>{CLEAR_FILTERS}</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
