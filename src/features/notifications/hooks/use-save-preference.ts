"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { NotificationPreference } from "@/lib/api/types";
import { useApi, useSessionActions } from "@/lib/session/auth-provider";
import { savePreference } from "../api/notification-api";
import { notificationKeys } from "../api/notification-keys";
import { writeFailureMessage } from "../notification-failure";
import {
  PREFERENCE_SAVE_FAILED_TOAST,
  preferenceOffToast,
  preferenceOnToast,
} from "../texts";

/**
 * Saves one switch at once (spec 0029, AC-12, `PATCH /me/notification-preferences`). It sends the
 * one flipped item, `{ type, enabled }`, and nothing else. While it runs `isPending` is true and its
 * `variables` hold the value being saved, so the switch can show it and stay off.
 *
 * On the 200 the answer (the whole set) replaces the cache, a toast says what happened (turning one
 * off says that only new notifications stop), and the set is read again afterwards. A failure shows
 * a toast and writes nothing: the switch falls back to the cached value, which is the old one. A 429
 * says so in its toast. Nothing retries by itself.
 *
 * One hook per switch, so two switches can be saved at the same time and each is off on its own.
 */
export function useSavePreference(preference: NotificationPreference) {
  const api = useApi();
  const { refreshToken } = useSessionActions();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enabled: boolean) =>
      savePreference(api, refreshToken, { type: preference.type, enabled }),
    onSuccess: (answer, enabled) => {
      queryClient.setQueryData(notificationKeys.preferences(), answer);
      toast.success(
        enabled
          ? preferenceOnToast(preference.label)
          : preferenceOffToast(preference.label),
      );
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.preferences(),
      });
    },
    onError: (error) => {
      toast.error(writeFailureMessage(error, PREFERENCE_SAVE_FAILED_TOAST));
    },
  });
}
