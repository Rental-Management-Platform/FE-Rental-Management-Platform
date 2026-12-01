// The words of notifications (scope #44, spec 0029, AC-17). Every sentence of the feature is here
// and is Vietnamese. No sentence sits under a title or a zone (AGENTS.md, "No guidance text"): what
// is kept is names of controls, states, toasts and the consequence of a switch.
//
// `title`, `body` and the `label` of a switch are not here: they come from the backend as text and
// are drawn as they are.

import { formatCount } from "@/lib/format";

export const NOTIFICATIONS_TITLE = "Thông báo";

/** The name of the page as a link, and of the bell with nothing unread. */
export const BELL_LABEL = "Thông báo";

/** "Thông báo, 3 chưa đọc": the name of the bell when something is unread (AC-2). */
export const bellLabel = (unread: number) =>
  unread > 0 ? `${BELL_LABEL}, ${formatCount(unread)} chưa đọc` : BELL_LABEL;

// The tabs (AC-5).
export const TABS_LABEL = "Loại thông báo";
export const TAB_ALL = "Tất cả";
export const TAB_UNREAD = "Chưa đọc";
export const TAB_SETTINGS = "Cài đặt";

// The list (AC-6, AC-7).
export const UNREAD_MARK = "Chưa đọc";
export const ITEM_LABEL = "thông báo";

/** The heading of the list zone, read again by a screen reader when it changes. */
export const notificationsHeading = (total: number) =>
  `${formatCount(total)} thông báo`;

// States (AC-13). The hidden text of a loading skeleton, read by a screen reader.
export const LOADING_LABEL = "Đang tải";
export const NO_NOTIFICATIONS_TITLE = "Chưa có thông báo nào";
export const NO_UNREAD_TITLE = "Không có thông báo chưa đọc";
export const LIST_FAILED_TITLE = "Không tải được thông báo";
export const PAGE_EMPTY_TITLE = "Trang này không có thông báo";
export const VIEW_ALL = "Xem tất cả";
export const VIEW_LAST_PAGE = "Về trang cuối";
export const FORBIDDEN_MESSAGE = "Bạn không có quyền xem thông báo.";

// Marking read (AC-9, AC-10).
export const MARK_READ_FAILED_TOAST = "Chưa đánh dấu được đã đọc";
export const MARK_ALL_LABEL = "Đánh dấu tất cả đã đọc";
export const MARK_ALL_RUNNING_LABEL = "Đang đánh dấu";
export const MARK_ALL_NONE_UNREAD = "Không có thông báo chưa đọc";
export const MARK_ALL_FAILED_TOAST = "Chưa đánh dấu được tất cả";
export const RATE_LIMITED_TOAST =
  "Bạn thao tác quá nhanh, hãy thử lại sau ít phút";

/** The toast after "Đánh dấu tất cả đã đọc": the count the server answered, or the plain "none". */
export const markAllDoneToast = (updated: number) =>
  updated > 0
    ? `Đã đánh dấu ${formatCount(updated)} thông báo là đã đọc`
    : "Không có thông báo chưa đọc";

// The settings tab (AC-12).
export const PREFERENCES_HEADING = "Loại thông báo muốn nhận";
export const PREFERENCES_FAILED_TITLE = "Không tải được cài đặt";
export const NO_PREFERENCES_TITLE = "Không có loại thông báo nào";
export const PREFERENCE_SAVE_FAILED_TOAST = "Chưa lưu được, hãy thử lại";
export const PREFERENCE_NO_PERMISSION = "Bạn không có quyền đổi cài đặt này";

/** Turning one off keeps what is already there, and says so (AC-12). */
export const preferenceOffToast = (label: string) =>
  `Đã tắt “${label}”. Chỉ thông báo mới bị tắt, những thông báo đã có vẫn còn.`;

export const preferenceOnToast = (label: string) => `Đã bật “${label}”`;
