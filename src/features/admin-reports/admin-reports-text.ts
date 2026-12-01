// The fixed copy of the report moderation screens (scope #42). Every sentence here is Vietnamese. No
// sentence sits under a field: a label, the control and the error are all a field has (design.md,
// "Forms"). The labels of the five reasons are written here because the API gives codes only
// (api-for-frontend.md 6.44); their meaning is the table of that section.

import type { ListingReportReason, ListingReportStatus } from "@/lib/api/types";
import { formatCount } from "@/lib/format";

export const ADMIN_REPORTS_TITLE = "Báo cáo tin";

/** The reminder the scope asks for: a report only records, it never hides the listing. */
export const ADMIN_REPORTS_DESCRIPTION =
  "Báo cáo của người dùng về tin không phù hợp. Đóng báo cáo bằng “Đã xử lý” hoặc “Bác bỏ” kèm lý do. Đóng báo cáo không ẩn tin: muốn ẩn tin, hãy vào Kiểm duyệt tin trước.";

export const ADMIN_REPORTS_FORBIDDEN_MESSAGE =
  "Bạn không có quyền xử lý báo cáo tin.";

export const ADMIN_REPORTS_FAILED_TITLE = "Không tải được danh sách báo cáo";

/** The title row of the list zone. A screen reader hears it again when the count changes. */
export const reportsHeading = (total: number) =>
  `${formatCount(total)} báo cáo`;

// The words of a report. A name can be missing (`null`), so the row falls back to "Người dùng".

export const NO_NAME = "Người dùng";

export const REASON_LABELS: Record<ListingReportReason, string> = {
  false_info: "Thông tin hoặc ảnh sai sự thật",
  scam: "Nghi lừa đảo",
  unavailable: "Phòng đã cho thuê mà tin vẫn hiện",
  inappropriate: "Nội dung không phù hợp",
  other: "Khác",
};

export const STATUS_LABELS: Record<ListingReportStatus, string> = {
  open: "Đang chờ",
  resolved: "Đã xử lý",
  dismissed: "Bác bỏ",
};

/** A deleted listing still shows in the queue, and it has no status of its own to show. */
export const LISTING_DELETED = "Tin đã xóa";

// The table zone.

export const TABLE_CAPTION = "Danh sách báo cáo tin";

export const COLUMN_REPORT = "Báo cáo";

export const COLUMN_LISTING = "Tin";

export const COLUMN_LISTING_STATE = "Tình trạng tin";

export const COLUMN_REPORTER = "Người báo";

export const COLUMN_STATUS = "Trạng thái";

export const COLUMN_ACTIONS = "Thao tác";

export const COLUMN_CREATED = "Ngày báo";

/** The name of a listing links to every report about it. */
export const onlyListingLabel = (title: string) =>
  `Xem mọi báo cáo về tin ${title}`;

/** The name of a reporter links to every report that person sent. */
export const onlyReporterLabel = (name: string) =>
  `Xem mọi báo cáo của ${name}`;

/** The reports still open about one listing, from every reporter (`openReportCount`). */
export const openCountLine = (count: number) =>
  `${formatCount(count)} báo cáo đang chờ`;

// The filter zone. The status is the tab row of the list zone.

export const FILTERS_LABEL = "Lọc báo cáo";

export const STATUS_NAV_LABEL = "Trạng thái báo cáo";

export const TAB_ALL = "Tất cả";

export const REASON_FILTER_LABEL = "Lý do báo";

export const ALL_REASONS = "Mọi lý do";

export const CLEAR_FILTERS = "Xóa bộ lọc";

/** A filter set by a link on a row has no field, so it shows as a chip that removes itself. */
export const FILTER_CHIPS_LABEL = "Đang lọc theo";

export const listingChip = (title: string) => `Tin: ${title}`;

export const LISTING_CHIP_FALLBACK = "Một tin";

export const reporterChip = (name: string) => `Người báo: ${name}`;

export const REPORTER_CHIP_FALLBACK = "Một người báo";

export const removeFilterName = (chip: string) => `Bỏ lọc ${chip}`;

// The states.

export const NO_REPORTS_TITLE = "Chưa có báo cáo nào";

export const NO_REPORTS_DESCRIPTION =
  "Khi người dùng báo một tin không phù hợp, báo cáo sẽ hiện ở đây.";

export const NO_MATCH_TITLE = "Không có báo cáo nào khớp";

export const PAGE_EMPTY_TITLE = "Trang này không có báo cáo";

export const VIEW_LAST_PAGE = "Xem trang cuối";

// The buttons of a row. Every name carries the title of its row, so a screen reader that lists the
// buttons of the page can tell them apart.

export const RESOLVE_BUTTON = "Đã xử lý";

export const DISMISS_BUTTON = "Bác bỏ";

export const DETAIL_BUTTON = "Xem chi tiết";

export const resolveButtonName = (title: string) =>
  `Đánh dấu đã xử lý báo cáo về tin ${title}`;

export const dismissButtonName = (title: string) =>
  `Bác bỏ báo cáo về tin ${title}`;

export const detailButtonName = (title: string) =>
  `Xem chi tiết báo cáo về tin ${title}`;

/** What a listing is called in a sentence: its title, cut when it is long. */
export const listingLabel = (listing: { title: string }) => {
  const title = listing.title.trim();
  return title.length > 80 ? `${title.slice(0, 79).trimEnd()}…` : title;
};

// The reason dialog of a close. The sentence under the title says what the action does, and that a
// report only records: closing it never hides the listing (api 6.44).

export const RESOLVE_TITLE = "Đánh dấu đã xử lý";

export const RESOLVE_CONFIRM = "Đã xử lý";

export const RESOLVE_PLACEHOLDER = "Ví dụ: Đã ẩn tin và nhắc chủ trọ";

export const resolveDescription = (label: string) =>
  `Báo cáo về tin “${label}” sẽ chuyển sang Đã xử lý và không mở lại được. Tin không bị ẩn: muốn ẩn tin, hãy làm ở Kiểm duyệt tin.`;

export const DISMISS_TITLE = "Bác bỏ báo cáo";

export const DISMISS_CONFIRM = "Bác bỏ";

export const DISMISS_PLACEHOLDER = "Ví dụ: Tin đúng sự thật, không vi phạm";

export const dismissDescription = (label: string) =>
  `Báo cáo về tin “${label}” sẽ chuyển sang Bác bỏ và không mở lại được. Tin giữ nguyên trạng thái.`;

// The toasts after a write.

export const resolvedToast = (label: string) =>
  `Đã đánh dấu báo cáo về tin “${label}” là đã xử lý`;

export const dismissedToast = (label: string) =>
  `Đã bác bỏ báo cáo về tin “${label}”`;

// Another admin closed it first, or the report is gone: it was read again and these say why.

export const STATE_CHANGED_TOAST =
  "Báo cáo này đã được đóng ở nơi khác. Dữ liệu đã được tải lại.";

export const GONE_TOAST = "Báo cáo này không còn nữa. Dữ liệu đã được tải lại.";

// The page of one report.

export const DETAIL_TITLE = "Chi tiết báo cáo";

export const BACK_TO_LIST = "Về danh sách báo cáo";

export const DETAIL_FAILED_TITLE = "Không tải được báo cáo";

export const REPORT_NOT_FOUND_TITLE = "Không tìm thấy báo cáo";

export const REPORT_ZONE_TITLE = "Báo cáo";

export const LISTING_ZONE_TITLE = "Tin bị báo";

export const RESULT_ZONE_TITLE = "Kết quả xử lý";

export const ACTIONS_ZONE_TITLE = "Xử lý báo cáo";

/** Said once beside the two buttons: closing records, hiding is a separate step. */
export const CLOSE_REMINDER =
  "Đóng báo cáo không ẩn tin. Muốn ẩn tin, hãy vào Kiểm duyệt tin trước, rồi quay lại đóng báo cáo.";

export const REASON_LABEL = "Lý do báo";

export const NOTE_LABEL = "Ghi chú của người báo";

export const NO_NOTE = "Không có ghi chú";

export const REPORTER_LABEL = "Người báo";

export const EMAIL_LABEL = "Email";

export const CREATED_LABEL = "Ngày báo";

export const RESOLUTION_REASON_LABEL = "Lý do đóng";

export const RESOLVED_BY_LABEL = "Người đóng";

export const CLOSED_AT_LABEL = "Đóng lúc";

export const LISTING_LABEL = "Tin";

export const LANDLORD_LABEL = "Chủ trọ";

export const LISTING_STATE_LABEL = "Tình trạng tin";

export const MODERATION_REASON_LABEL = "Lý do ẩn";

export const NO_REASON = "Không có lý do";

export const DESCRIPTION_LABEL = "Mô tả của tin";

export const NO_DESCRIPTION = "Tin chưa có mô tả";

export const UPDATED_LABEL = "Tin cập nhật lần cuối";

export const OPEN_COUNT_LABEL = "Báo cáo đang chờ về tin này";

export const NO_OPEN_REPORTS = "Không có";

export const OPEN_PUBLIC_PAGE = "Mở trang công khai (tab mới)";

export const NO_PUBLIC_PAGE = "Tin này không có trang công khai.";

export const OPEN_MODERATION = "Tìm tin này ở Kiểm duyệt tin";

export const ALL_REPORTS_OF_LISTING = "Xem mọi báo cáo về tin này";
