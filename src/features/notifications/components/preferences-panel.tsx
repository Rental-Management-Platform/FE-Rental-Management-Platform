"use client";

import { useQuery } from "@tanstack/react-query";
import { BellOffIcon } from "lucide-react";
import { EmptyState } from "@/components/states/empty-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { ListFailure } from "@/features/admin-catalog/components/list-failure";
import { isPermissionDenied } from "@/lib/api/retry-after-refresh";
import type { NotificationPreference } from "@/lib/api/types";
import {
  useApi,
  useSession,
  useSessionActions,
} from "@/lib/session/auth-provider";
import { mayChangeNotifications } from "../access";
import { preferencesQuery } from "../api/notification-queries";
import { useSavePreference } from "../hooks/use-save-preference";
import {
  FORBIDDEN_MESSAGE,
  LOADING_LABEL,
  NO_PREFERENCES_TITLE,
  PREFERENCES_FAILED_TITLE,
  PREFERENCES_HEADING,
  PREFERENCE_NO_PERMISSION,
} from "../texts";

const HEADING_ID = "notification-preferences-heading";

/**
 * The settings tab (spec 0029, AC-12 and AC-13, `GET` and `PATCH /me/notification-preferences`): one
 * switch for each type the server sent, named by the server's `label`, in the server's order. Only
 * the types that came back get a switch: a landlord has four, an admin two.
 *
 * Mounted only on the settings tab, so the read happens only there. A second 403 (the first one
 * already renewed the token) is the forbidden state.
 */
export function PreferencesPanel() {
  const api = useApi();
  const { refreshToken } = useSessionActions();
  const query = useQuery(preferencesQuery(api, refreshToken));
  const { data } = query;

  if (data === undefined) {
    if (!query.isError) return <PreferencesSkeleton />;
    if (isPermissionDenied(query.error)) {
      return <ForbiddenState message={FORBIDDEN_MESSAGE} level={2} />;
    }
    return (
      <ListFailure
        error={query.error}
        title={PREFERENCES_FAILED_TITLE}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (data.items.length === 0) {
    return <EmptyState icon={BellOffIcon} title={NO_PREFERENCES_TITLE} />;
  }

  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col">
      <h2 id={HEADING_ID} className="px-(--card-spacing) pt-4 pb-3 text-base">
        {PREFERENCES_HEADING}
      </h2>
      <ul className="flex flex-col divide-y border-t">
        {data.items.map((preference) => (
          <PreferenceRow key={preference.type} preference={preference} />
        ))}
      </ul>
    </section>
  );
}

/**
 * One switch with its name. It saves at once, and is off while it saves. While it saves it shows
 * the value being saved, so the flip is felt at once; a failure leaves the cached value, which is
 * the old one, so the switch goes back by itself. A person without `notification:update` sees it
 * off, with a hidden reason.
 */
function PreferenceRow({ preference }: { preference: NotificationPreference }) {
  const mayChange = mayChangeNotifications(useSession());
  const save = useSavePreference(preference);
  const id = `notification-preference-${preference.type}`;
  const reasonId = `${id}-reason`;
  const checked = save.isPending ? save.variables : preference.enabled;

  return (
    <li className="flex items-center justify-between gap-4 px-(--card-spacing) py-4">
      <Label htmlFor={id} className="min-w-0 flex-1 text-base break-words">
        {preference.label}
      </Label>
      <Switch
        id={id}
        checked={checked}
        disabled={!mayChange || save.isPending}
        aria-describedby={mayChange ? undefined : reasonId}
        onCheckedChange={(next) => save.mutate(next)}
      />
      {!mayChange && (
        <span id={reasonId} className="sr-only">
          {PREFERENCE_NO_PERMISSION}
        </span>
      )}
    </li>
  );
}

/** The loading state of the settings: rows with a name and a switch, the box of a real row. */
export function PreferencesSkeleton() {
  return (
    <div aria-busy="true">
      <span role="status" className="sr-only">
        {LOADING_LABEL}
      </span>
      <ul className="flex flex-col divide-y border-t">
        {[0, 1, 2, 3].map((row) => (
          <li
            key={row}
            className="flex items-center justify-between gap-4 px-(--card-spacing) py-4"
          >
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-6 w-11 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
