// The words of "report a listing" (scope #41, spec 0028). Every sentence here is Vietnamese. No
// sentence sits under a field: a label, the control and the error are all a field has (design.md,
// "Forms"). The labels of the five reasons live here and nowhere else (AC-17): the admin queue
// imports them, so the dialog and the queue can never drift apart. The API gives codes only
// (api-for-frontend.md 6.44), and their meaning is the table of that section.

import type { ListingReportReason, ListingReportStatus } from "@/lib/api/types";
import { formatCount } from "@/lib/format";

/**
 * The five reasons in the order the dialog lists them. A tuple, so the schema builds its enum from
 * this one list.
 */
export const REASON_ORDER = [
  "false_info",
  "scam",
  "unavailable",
  "inappropriate",
  "other",
] as const satisfies readonly ListingReportReason[];

export const REASON_LABELS: Record<ListingReportReason, string> = {
  false_info: "Thông tin hoặc ảnh sai sự thật",
  scam: "Nghi lừa đảo",
  unavailable: "Phòng đã cho thuê mà tin vẫn hiện",
  inappropriate: "Nội dung không phù hợp",
  other: "Khác",
};

/**
 * The reporter's words for a status. The admin queue keeps its own shorter words ("Đang chờ",
 * "Bác bỏ"); a reporter reads about their own report, so these are full sentences' worth of state.
 */
export const STATUS_LABELS: Record<ListingReportStatus, string> = {
  open: "Đang chờ xử lý",
  resolved: "Đã xử lý",
  dismissed: "Đã bác bỏ",
};

// The control on the listing page.

export const REPORT_BUTTON = "Báo cáo tin";

export const REPORTED_LINE = "Đã báo cáo, đang chờ xử lý";

export const VIEW_MY_REPORT = "Xem báo cáo";

/** Read by a screen reader while the session or the open read is still on its way. */
export const CHECKING_LABEL = "Đang kiểm tra";

// The dialog. The sentence under the title is the consequence of sending, not a tip.

export const DIALOG_TITLE = "Báo cáo tin này";

export const DIALOG_DESCRIPTION =
  "Quản trị viên sẽ xem xét. Chủ trọ không biết bạn là người báo.";

export const REASON_LEGEND = "Lý do";

export const NOTE_LABEL = "Ghi chú (không bắt buộc)";

/** The note is required for the reason "Khác", so its label drops "(không bắt buộc)". */
export const NOTE_LABEL_REQUIRED = "Ghi chú";

export const NOTE_PLACEHOLDER =
  "Ví dụ: Chủ trọ đòi chuyển cọc trước khi xem phòng";

export const SEND_LABEL = "Gửi báo cáo";

export const SENDING_LABEL = "Đang gửi";

export const CANCEL_LABEL = "Hủy";

// What the schema says under a field.

export const REASON_REQUIRED = "Hãy chọn một lý do";

export const NOTE_REQUIRED = "Hãy ghi rõ lý do";

export const noteTooLong = (max: number) => `Ghi chú tối đa ${max} ký tự`;

export const NOTE_INVALID = "Ghi chú có ký tự không hợp lệ";

// The toasts after a send.

export const SENT_TOAST = "Đã gửi báo cáo";

export const ALREADY_OPEN_TOAST = "Bạn đã báo cáo tin này, đang chờ xử lý";

export const LISTING_GONE_TOAST = "Tin này vừa được ẩn hoặc xóa";

export const OWN_LISTING_TOAST = "Bạn không thể báo cáo tin của chính mình";

// A failure that stays inside the dialog.

export const PERMISSION_DENIED_MESSAGE = "Bạn không có quyền báo cáo tin";

// "Báo cáo của tôi" (spec 0028, AC-12 to AC-16). A page has its title and its zones, and nothing
// that explains them (the no guidance text rule): the words below are labels, states and results.

export const MY_REPORTS_TITLE = "Báo cáo của tôi";

export const MY_REPORTS_FORBIDDEN_MESSAGE =
  "Bạn không có quyền xem báo cáo của mình.";

export const MY_REPORTS_FAILED_TITLE = "Không tải được báo cáo của bạn";

/** The title row of the list zone. A screen reader hears it again when the count changes. */
export const myReportsHeading = (total: number) =>
  `${formatCount(total)} báo cáo`;

export const STATUS_NAV_LABEL = "Trạng thái báo cáo";

export const TAB_ALL = "Tất cả";

export const NO_REPORTS_TITLE = "Bạn chưa báo cáo tin nào";

export const NO_MATCH_TITLE = "Không có báo cáo nào";

export const PAGE_EMPTY_TITLE = "Trang này không có báo cáo";

export const VIEW_LAST_PAGE = "Xem trang cuối";

/** The button of a 400: the address held something the API refused, so the filters are cleared. */
export const VIEW_ALL = "Xem tất cả";

export const TABLE_CAPTION = "Báo cáo tôi đã gửi";

export const COLUMN_LISTING = "Tin";

export const COLUMN_REASON = "Lý do";

export const COLUMN_SENT = "Ngày gửi";

export const COLUMN_STATUS = "Trạng thái";

export const COLUMN_ACTIONS = "Thao tác";

/** What a row says after a click found its listing hidden or deleted. It stays until a reload. */
export const LISTING_GONE_NOTICE = "Tin này không còn hiển thị";

/** Read by a screen reader on the link of a row whose listing is being checked. */
export const LISTING_CHECKING_LABEL = "Đang kiểm tra tin";

// The detail of one report ("Xem chi tiết"). Nothing about an admin is here: the API sends none.

export const DETAIL_TITLE = "Chi tiết báo cáo";

export const DETAIL_LISTING_LABEL = "Tin";

export const DETAIL_REASON_LABEL = "Lý do";

export const DETAIL_NOTE_LABEL = "Ghi chú của bạn";

export const DETAIL_SENT_LABEL = "Ngày gửi";

export const DETAIL_STATUS_LABEL = "Trạng thái";

export const DETAIL_CLOSED_LABEL = "Ngày đóng";
