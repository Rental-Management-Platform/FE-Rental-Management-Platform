// The cache keys of notifications (spec 0029). They all start with "notifications", and the cache is
// emptied when the session changes, so a key never needs the id of the person.

export const notificationKeys = {
  /** The number on the bell. */
  count: () => ["notifications", "count"] as const,
  /** Every cached list, for `setQueriesData` and `invalidateQueries`. */
  lists: () => ["notifications", "list"] as const,
  /** One page of one tab. `unread` is only ever `true` or left out (AC-6). */
  list: (params: { unread: boolean; page: number; pageSize: number }) =>
    ["notifications", "list", params] as const,
  /** The switches of the settings tab. */
  preferences: () => ["notifications", "preferences"] as const,
};
