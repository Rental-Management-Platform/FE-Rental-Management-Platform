// The words of "report a listing" (scope #41, spec 0028). Every sentence here is Vietnamese. No
// sentence sits under a field: a label, the control and the error are all a field has (design.md,
// "Forms"). The labels of the five reasons live here and nowhere else (AC-17): the admin queue
// imports them, so the dialog and the queue can never drift apart. The API gives codes only
// (api-for-frontend.md 6.44), and their meaning is the table of that section.

import type { ListingReportReason, ListingReportStatus } from "@/lib/api/types";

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
