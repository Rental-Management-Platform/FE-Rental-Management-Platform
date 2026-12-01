// Copied by hand from api-for-frontend.md, "Phụ lục B. Kiểu TypeScript của phản hồi" and the
// request bodies listed under it (backend state of 2026-11-05). When the API changes, update
// this file from the contract.
//
// Two changes from the contract text: every type is exported, and the contract's `ApiError`
// interface is named `ApiErrorBody` here so it does not clash with the thrown `ApiError` in
// errors.ts. `ErrorCode` is written as a list so errors.ts can tell a known code from an
// unknown one at run time.

// ---------- Shared types ----------
export type Uuid = string;
export type IsoDateTime = string; // "2026-10-19T03:00:00.000Z", always UTC
export type DateOnly = string; // "YYYY-MM-DD", no time, does not move with the time zone
export type AccountType = "admin" | "landlord" | "tenant";
export type UserStatus = "active" | "locked";
export type PermissionKey = string; // "module:action", for example "favorite:create"

export interface Page<T> {
  items: T[];
  total: number; // all rows that match, not the rows of this page
  page: number;
  pageSize: number;
}

export interface FieldError {
  field: string; // a nested field looks like "fees.0.price"
  code: string;
  message: string; // Vietnamese
}

export interface ApiErrorBody {
  status: number;
  code: ErrorCode;
  message: string; // Vietnamese, can be shown as it is
  // Present on VALIDATION_FAILED and on a few errors that name the wrong field (WARD_UNKNOWN,
  // AMENITY_UNKNOWN, PERMISSION_UNKNOWN, PERMISSION_ADMIN_ONLY, PLAN_NAME_TAKEN). A field can repeat.
  errors?: FieldError[];
  requestId: string;
}

export const ERROR_CODES = [
  "VALIDATION_FAILED",
  "INVALID_ID",
  "BAD_REQUEST",
  "PAYLOAD_TOO_LARGE",
  "RATE_LIMITED",
  "TOKEN_MISSING",
  "TOKEN_INVALID",
  "TOKEN_EXPIRED",
  "UNAUTHORIZED",
  "INVALID_CREDENTIALS",
  "REFRESH_TOKEN_MISSING",
  "SESSION_REVOKED",
  "SESSION_EXPIRED",
  "ACCOUNT_LOCKED",
  "ORIGIN_NOT_ALLOWED",
  "PERMISSION_DENIED",
  "NOT_RESOURCE_OWNER",
  "FORBIDDEN",
  "NOT_FOUND",
  "EMAIL_TAKEN",
  "PHONE_TAKEN",
  "RESET_TOKEN_INVALID",
  "CURRENT_PASSWORD_WRONG",
  "PERMISSION_UNKNOWN",
  "PERMISSION_ADMIN_ONLY",
  "SYSTEM_TYPE_PROTECTED",
  "ACCOUNT_TYPE_NOT_FOUND",
  "USER_NOT_FOUND",
  "CANNOT_LOCK_SELF",
  "ACCOUNT_ALREADY_LOCKED",
  "ACCOUNT_NOT_LOCKED",
  "WARD_UNKNOWN",
  // A property's pin (api-for-frontend.md 6.17, spec 0011). Both answer with two `errors` rows,
  // `latitude` and `longitude`.
  "COORDINATE_OUT_OF_AREA",
  "COORDINATE_FAR_FROM_WARD",
  "AMENITY_UNKNOWN",
  "CATALOG_CODE_TAKEN",
  "CATALOG_IN_USE",
  "PROPERTY_NOT_FOUND",
  "PROPERTY_HAS_LISTINGS",
  "LISTING_NOT_FOUND",
  "LISTING_STATE_INVALID",
  "LISTING_HIDDEN_BY_ADMIN",
  "LISTING_IMAGE_LIMIT",
  "LISTING_IMAGE_REQUIRED",
  "IMAGE_INVALID",
  "MEMBERSHIP_REQUIRED",
  "LISTING_QUOTA_REACHED",
  "PLAN_NOT_FOUND",
  "PLAN_NAME_TAKEN",
  "PLAN_IN_USE",
  "PLAN_INACTIVE",
  "ORDER_NOT_FOUND",
  "ORDER_STATE_INVALID",
  "LANDLORD_NOT_FOUND",
  "CANNOT_FOLLOW_SELF",
  "CONVERSATION_NOT_FOUND",
  "CANNOT_CHAT_WITH_SELF",
  "CHAT_PEER_UNAVAILABLE",
  "REVIEW_NOT_FOUND",
  "REVIEW_NOT_ELIGIBLE",
  "REVIEW_ALREADY_EXISTS",
  "CANNOT_REVIEW_SELF",
  "REVIEW_HIDDEN",
  "REVIEW_STATE_INVALID",
  // Room reviews (api-for-frontend.md 6.41, spec 0014). The last one is the admin's (feature #36).
  "LISTING_REVIEW_NOT_FOUND",
  "LISTING_REVIEW_NOT_ELIGIBLE",
  "LISTING_REVIEW_ALREADY_EXISTS",
  "LISTING_REVIEW_HIDDEN",
  "LISTING_REVIEW_STATE_INVALID",
  // Reports on a listing (api-for-frontend.md 6.44). The first two are the admin's (feature #42),
  // the last two are the reporter's (feature #41, spec 0028).
  "LISTING_REPORT_NOT_FOUND",
  "LISTING_REPORT_STATE_INVALID",
  "LISTING_REPORT_ALREADY_OPEN",
  "CANNOT_REPORT_OWN_LISTING",
  // In app notifications (api-for-frontend.md 6.46, spec 0029): marking one that is not the
  // caller's, and a switch for a type that does not apply to their account type.
  "NOTIFICATION_NOT_FOUND",
  "NOTIFICATION_TYPE_NOT_APPLICABLE",
  "DB_UNAVAILABLE",
  "INTERNAL_ERROR",
  "HTTP_ERROR",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

// ---------- Sign in, accounts ----------
export interface TokenResponse {
  accessToken: string;
  expiresIn: number; // seconds; login, refresh
}
export interface User {
  id: Uuid;
  email: string;
  name: string | null;
  accountType: AccountType;
  phone: string | null;
  status: UserStatus;
}
export interface RegisterResponse extends TokenResponse {
  user: User;
}
export interface MeResponse {
  user: User;
  permissions: PermissionKey[]; // every action spelled out
}
export interface MessageResponse {
  message: string; // forgot-password
}
export interface Profile {
  id: Uuid;
  email: string;
  name: string | null;
  phone: string | null;
  accountType: AccountType;
  status: UserStatus;
  createdAt: IsoDateTime;
}
export interface AdminUserListItem extends Profile {
  lockedReason: string | null;
}
export interface PermissionCatalogEntry {
  module: string;
  actions: string[];
  ownerScoped: boolean;
  adminActions: string[];
}
export interface AccountTypeView {
  key: AccountType;
  name: string;
  description: string | null;
  permissions: PermissionKey[];
}

// ---------- Catalogs, properties ----------
export interface Ward {
  code: string;
  name: string;
  provinceCode: string;
  provinceName: string;
}
// The raw box of a ward, as `GET /wards` sends it (api-for-frontend.md 6.15).
export interface WardBounds {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
}
// An entry of `GET /wards`. The ward nested in a property or a listing has no `bounds`, and a
// ward an admin added through the API has `bounds: null` (spec 0011).
export interface CatalogWard extends Ward {
  bounds: WardBounds | null;
}
export interface Amenity {
  key: string;
  name: string;
}
// `POST /wards` (api-for-frontend.md 6.30): four fields, no `bounds` and no district. `code` and
// `provinceCode` are the keys of the row and cannot be changed afterwards.
export interface WardBody {
  code: string;
  name: string;
  provinceCode: string;
  provinceName: string;
}
// `PATCH /wards/:code`: any of the two. The keys and the box (`bounds`) stay as they are.
export interface WardPatch {
  name?: string;
  provinceName?: string;
}
// `POST /amenities`: `key` is the stable key the landlord forms send as `amenityKeys`.
export interface AmenityBody {
  key: string;
  name: string;
}
// `PATCH /amenities/:key`: `name` is required, and the key cannot change.
export interface AmenityPatch {
  name: string;
}
export type FeeKind =
  "electricity" | "water" | "internet" | "parking" | "service" | "other";
export type FeeUnit =
  "per_kwh" | "per_m3" | "per_month" | "per_person_month" | "per_vehicle_month";
export interface PropertyFee {
  kind: FeeKind;
  price: number;
  unit: FeeUnit;
  note: string | null;
}
export interface Property {
  id: Uuid;
  name: string;
  addressText: string;
  fullAddress: string;
  ward: Ward;
  latitude: number | null;
  longitude: number | null;
  fees: PropertyFee[]; // fixed order: electricity, water, internet, parking, service, other
  amenities: Amenity[]; // by Vietnamese name
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
export interface PropertyListItem extends Property {
  listingCount: number;
}

// ---------- Listings ----------
export type ListingStatus = "visible" | "hidden_by_owner" | "hidden_by_admin";
export interface ListingImage {
  id: Uuid;
  position: number;
  url: string; // relative: "/api/v1/media/public/<uuid>.<extension>"
}
export interface ListingSummary {
  id: Uuid;
  code: string;
  slug: string;
  title: string;
  price: number;
  areaM2: number;
  deposit: number | null;
  availableFrom: DateOnly | null;
  coverImageUrl: string | null;
  ward: Pick<Ward, "code" | "name">;
  addressText: string;
  fullAddress: string;
  landlord: { id: Uuid; name: string | null };
  createdAt: IsoDateTime;
}
// GET /listings and GET /landlords/:id/listings
export interface PublicListingSummary extends ListingSummary {
  isFavorite: boolean | null;
}
// GET /me/favorites
export interface SavedListing extends ListingSummary {
  favoritedAt: IsoDateTime;
  isFavorite: true;
}
// GET /moderation/listings and the hide/unhide result for admins (no isPublic, no phone)
export interface ModerationListing extends ListingSummary {
  status: ListingStatus;
  moderationReason: string | null;
  viewCount: number;
}
// Reports on a listing (api-for-frontend.md 6.44). The codes of `reason` and `status`; the Vietnamese
// labels belong to the screen that shows them.
export type ListingReportReason =
  "false_info" | "scam" | "unavailable" | "inappropriate" | "other";
export type ListingReportStatus = "open" | "resolved" | "dismissed";
// GET /moderation/listing-reports (an item), and the answer of GET :id, resolve and dismiss. `:id`
// is the id of the REPORT, not of the listing. `note` and `resolution.reason` are raw text a person
// typed: show them as text, never as HTML. The email of the reporter is only in this admin shape.
export interface AdminListingReport {
  id: Uuid;
  reason: ListingReportReason;
  note: string | null;
  status: ListingReportStatus;
  reporter: { id: Uuid; name: string | null; email: string };
  listing: {
    id: Uuid;
    code: string;
    slug: string;
    title: string;
    status: ListingStatus;
    isDeleted: boolean; // a deleted listing still shows here
    moderationReason: string | null; // the last admin hide, only while `status` is hidden_by_admin
    updatedAt: IsoDateTime; // a rough signal: it also changes on a hide or an unhide
    landlord: { id: Uuid; name: string | null };
    description?: string; // only in the detail, resolve and dismiss answers, not in the list
  };
  openReportCount: number; // open reports of this listing, from every reporter
  resolution: {
    reason: string;
    resolvedBy: { id: Uuid; name: string | null };
    resolvedAt: IsoDateTime;
  } | null; // null while the report is open
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime; // the moment an admin closed it, once closed
}
// The reporter's own view of a report: the answer of `POST /listings/:id/reports` and each item of
// `GET /me/reports` (spec 0028). Seven fields. There is no reporter, email, resolution or admin
// field, and `listing.slug` is computed by the backend at read time, so use it as it comes.
export interface ListingReport {
  id: Uuid;
  reason: ListingReportReason;
  note: string | null; // raw text the person typed: draw it as text, never as HTML
  status: ListingReportStatus;
  listing: { id: Uuid; code: string; slug: string; title: string };
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime; // the moment an admin closed it, once closed
}
// The body of `POST /listings/:id/reports`. `note` is left out when empty, and is required for
// `other`. Nothing else may be sent (a stray field is a 400).
export interface SendReportInput {
  reason: ListingReportReason;
  note?: string;
}
export type PropertyInListing = Pick<
  Property,
  | "id"
  | "name"
  | "addressText"
  | "fullAddress"
  | "ward"
  | "latitude"
  | "longitude"
  | "fees"
  | "amenities"
>;
// GET /listings/:slugCode
export interface ListingDetail extends Omit<ListingSummary, "landlord"> {
  description: string;
  viewCount: number;
  images: ListingImage[];
  property: PropertyInListing;
  isFavorite: boolean | null;
  landlord: { id: Uuid; name: string | null; phone: string | null }; // phone is null for a guest
  reviewCount: number; // visible reviews of this room (spec 0014), a whole number from 0
  ratingAverage: number | null; // one decimal, null exactly when reviewCount is 0
}
// GET /me/listings
export interface OwnerListingSummary extends Omit<ListingSummary, "landlord"> {
  status: ListingStatus;
  moderationReason: string | null;
  viewCount: number;
  isPublic: boolean;
}
// GET /me/listings/:id and the result of POST, PATCH, hide, show
export interface OwnerListingDetail extends Omit<
  ListingDetail,
  "landlord" | "isFavorite" | "reviewCount" | "ratingAverage"
> {
  status: ListingStatus;
  moderationReason: string | null;
  isPublic: boolean;
}
export interface FavoriteResult {
  listingId: Uuid;
  isFavorite: boolean; // POST/DELETE /listings/:id/favorite
}

// ---------- Landlord profile ----------
// GET /landlords/:id and the result of POST and DELETE /landlords/:id/follow: nine fields.
export interface LandlordProfile {
  id: Uuid;
  name: string | null;
  joinedAt: IsoDateTime;
  followerCount: number;
  totalViewCount: number;
  publicListingCount: number;
  reviewCount: number; // visible reviews, a whole number from 0
  ratingAverage: number | null; // one decimal, null exactly when reviewCount is 0
  isFollowing: boolean | null; // null for a guest
}

// ---------- Trial, plans, orders ----------
export type MembershipState = "plan" | "trial" | "expired";
export interface Subscription {
  orderCode: string;
  planName: string;
  startsAt: IsoDateTime;
  endsAt: IsoDateTime;
  daysLeft: number;
  paidUntil: IsoDateTime;
}
export interface Membership {
  state: MembershipState;
  trialEndsAt: IsoDateTime | null;
  trialDaysLeft: number | null;
  subscription: Subscription | null;
  listingLimit: number;
  visibleCount: number;
  remaining: number;
  overLimitCount: number;
}
export interface Plan {
  id: Uuid;
  name: string;
  price: number;
  maxListings: number;
  durationDays: number;
}
export interface AdminPlan extends Plan {
  isActive: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
export type OrderStatus = "pending" | "paid" | "cancelled";
export interface Order {
  id: Uuid;
  code: string;
  planId: Uuid;
  planName: string;
  price: number;
  maxListings: number;
  durationDays: number; // the four fields above are fixed when the order is made
  status: OrderStatus;
  paidAt: IsoDateTime | null;
  cancelledAt: IsoDateTime | null;
  startsAt: IsoDateTime | null;
  endsAt: IsoDateTime | null;
  createdAt: IsoDateTime;
}
export interface AdminOrder extends Order {
  landlord: { id: Uuid; name: string | null; email: string };
}
export interface AdminOrderPage extends Page<AdminOrder> {
  summary: { paidCount: number; paidAmount: number };
}
export interface RevenueResponse {
  from: DateOnly | null;
  to: DateOnly | null;
  groupBy: "day" | "month";
  timeZone: "Asia/Ho_Chi_Minh";
  paidCount: number;
  paidAmount: number;
  byPlan: {
    planId: Uuid;
    planName: string;
    paidCount: number;
    paidAmount: number;
  }[];
  series: { period: string; paidCount: number; paidAmount: number }[]; // "YYYY-MM-DD" or "YYYY-MM"; sparse
}

// ---------- System settings ----------
export interface Setting {
  key: "trial_days" | "trial_listing_limit";
  value: number;
  min: number;
  max: number;
  updatedAt: IsoDateTime | null;
  updatedBy: Uuid | null;
}
// `min` and `max` come with the answer (api-for-frontend.md, 6.24), so a form holds no limit of its
// own. `updatedAt` and `updatedBy` are null until the first change.
export type SettingKey = Setting["key"];

// ---------- Common request bodies ----------
export interface RegisterBody {
  email: string;
  password: string;
  name?: string;
  accountType: "landlord" | "tenant";
  phone?: string; // required for a landlord
}
export interface LoginBody {
  email: string;
  password: string;
}
export interface ChangePasswordBody {
  currentPassword: string;
  newPassword: string;
}
export interface ResetPasswordBody {
  token: string;
  newPassword: string;
}
export interface ReasonBody {
  reason: string; // lock, unlock, moderation hide, unhide
}
export interface UpdateProfileBody {
  name?: string | null;
  phone?: string | null;
}
export interface PropertyBody {
  name: string;
  addressText: string;
  wardCode: string;
  latitude?: number | null;
  longitude?: number | null;
  fees?: PropertyFee[];
  amenityKeys?: string[];
} // PATCH: every field optional
export interface ListingBody {
  title: string;
  description: string;
  price: number;
  areaM2: number;
  deposit?: number | null;
  availableFrom?: DateOnly | null;
} // PATCH: every field optional
export interface PlanBody {
  name: string;
  price: number;
  maxListings: number;
  durationDays?: number;
  isActive?: boolean;
} // PATCH: every field optional
export interface CreateOrderBody {
  planId: Uuid;
}
export interface UpdateSettingBody {
  value: number;
}
export interface UpdateAccountTypeBody {
  permissions: PermissionKey[]; // replaces the whole list
}
// POST /landlords/:id/review (spec 0013, AC-8): `comment` is left out when there is none
export interface CreateReviewBody {
  stars: number; // a whole number from 1 to 5
  comment?: string; // 1 to 1000 characters after trimming
}
// PATCH /landlords/:id/review (spec 0013, AC-9): at least one field, only what changed
export interface UpdateReviewBody {
  stars?: number;
  comment?: string | null; // null clears the comment
}

// ---------- Chat (api-for-frontend.md 6.39, A.9; spec 0012 AC-23) ----------
export interface ChatMessage {
  id: Uuid;
  seq: number; // 1, 2, 3 with no gaps: the true order of a conversation
  senderId: Uuid;
  isMine: boolean;
  body: string; // raw text, shown as {body}, never as HTML
  createdAt: IsoDateTime;
}
export interface ConversationItem {
  id: Uuid;
  myRole: "tenant" | "landlord";
  listing: {
    id: Uuid;
    code: string;
    slug: string;
    title: string;
    price: number;
    coverImageUrl: string | null; // always null when isPublic is false
    isPublic: boolean;
  };
  otherUser: { id: Uuid; name: string | null }; // no phone, no email
  lastMessage: Omit<ChatMessage, "id">;
  lastMessageAt: IsoDateTime;
  createdAt: IsoDateTime;
  unreadCount: number; // messages from the other side that I have not read
}
// GET /conversations/:id/messages, items always ascending by seq
export interface ChatMessagesPage {
  items: ChatMessage[];
  hasMore: boolean;
  lastSeq: number;
}
// GET /me/conversations/unread-count
export interface UnreadSummary {
  unreadConversations: number;
  unreadMessages: number;
}
// POST /listings/:id/conversations
export interface OpenConversationResult {
  conversation: ConversationItem;
  message: ChatMessage;
}

// ---------- Landlord reviews (api-for-frontend.md 6.40; spec 0012 AC-23) ----------
// Copied once here for #35 and #36. Nothing in chat reads them.
export type ReviewStatus = "visible" | "hidden_by_admin";
// An item of GET /landlords/:id/reviews
export interface PublicReview {
  id: Uuid;
  stars: number;
  comment: string | null; // raw text: show it as text, never as HTML
  author: { name: string | null }; // no email, phone or author id
  isMine: boolean | null; // null for a guest
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
// My own review: GET /landlords/:id/review, and the result of POST and PATCH
export interface MyReview {
  id: Uuid;
  stars: number;
  comment: string | null;
  status: ReviewStatus;
  hiddenReason: string | null; // the last reason an admin gave, while hidden_by_admin
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
// GET /landlords/:id/review
export interface MyReviewState {
  review: MyReview | null;
  canReview: boolean;
}
// GET /moderation/reviews, and the result of hide and unhide
export interface AdminReview {
  id: Uuid;
  status: ReviewStatus;
  stars: number;
  comment: string | null;
  hiddenReason: string | null;
  author: { id: Uuid; name: string | null };
  landlord: { id: Uuid; name: string | null };
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
// GET /moderation/listing-reviews, and the result of hide and unhide (6.41). `:id` of the two routes
// is the id of the review. `listing.id` is the UUID of the listing and `listing.code` opens its
// public page.
export interface AdminListingReview {
  id: Uuid;
  status: ReviewStatus;
  stars: number;
  comment: string | null;
  hiddenReason: string | null;
  author: { id: Uuid; name: string | null };
  listing: { id: Uuid; code: string; title: string };
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

// ---------- Landlord statistics (6.42, spec 0024) ----------
// Every percent in these types is a percent, so 33.3 means 33.3% and `changePoints` -5 means five
// percentage points down. The API rounds them to one decimal and the page never divides.

/** A number of a period with the period before it. `changePercent` is `null` when `previous` is 0. */
export interface Metric {
  value: number;
  previous: number;
  changePercent: number | null;
}
/** A rate such as the reply rate. It changes by points, not by percent, and is `null` with no sample. */
export interface RateMetric {
  value: number | null;
  previous: number | null;
  changePoints: number | null;
}
/** A score from the reviews: `average` is `null` when `count` is 0. */
export interface RatingBlock {
  average: number | null;
  count: number;
  newInRange: Metric;
}
export interface StatisticsTopListing {
  id: Uuid;
  code: string;
  title: string;
  status: ListingStatus;
  isPublic: boolean;
  viewsInRange: number;
  viewsAllTime: number;
}
export interface StatisticsPeriod {
  from: DateOnly;
  to: DateOnly;
  days: number;
  previousFrom: DateOnly;
  previousTo: DateOnly;
  timeZone: "Asia/Ho_Chi_Minh";
}
/** One day of the series: every column is 0 on a day with nothing. */
export interface StatisticsDay {
  date: DateOnly;
  views: number;
  newFavorites: number;
  newFollowers: number;
  newConversations: number;
}
// GET /me/statistics. `ratings.landlord` and `ratings.rooms` are two different scores and are never
// added or averaged.
export interface Statistics {
  period: StatisticsPeriod;
  listings: {
    total: number;
    public: number;
    hiddenByQuota: number;
    hiddenByOwner: number;
    hiddenByAdmin: number;
  };
  membership: Membership;
  views: { inRange: Metric; allTime: number; top: StatisticsTopListing[] };
  interest: {
    newFavorites: Metric;
    newFollowers: Metric;
    totalFavorites: number;
    totalFollowers: number;
  };
  ratings: { landlord: RatingBlock; rooms: RatingBlock };
  chat: {
    conversationsOpened: Metric;
    repliedConversations: Metric;
    replyRate: RateMetric;
    totalConversations: number;
    unreadConversations: number;
    unreadMessages: number;
  };
  // Dong, paid orders only, and a test payment.
  spending: { spent: Metric; paidOrders: Metric; spentAllTime: number };
  // Exactly `period.days` items, oldest day first.
  series: StatisticsDay[];
}

// ---------- Admin overview statistics (6.43, spec 0025) ----------
// Percent fields are percent, like the landlord's: 33.3 means 33.3%. These numbers count EVERY
// existing row (a hidden review, the follow of a locked account, a listing deleted later), unlike
// `Statistics` of a landlord, which counts only what is public. The two never add up, and the page
// never sets one beside the other as a single figure.

/** Accounts of one kind at the moment of the read. `total` is `active + locked`. */
export interface AccountCounts {
  total: number;
  active: number;
  locked: number;
}
/** One day of the overview series: every column is 0 on a day with nothing. */
export interface AdminOverviewDay {
  date: DateOnly;
  newLandlords: number;
  newTenants: number;
  newListings: number;
  views: number;
  newConversations: number;
  newMessages: number;
  newLandlordReviews: number;
  newRoomReviews: number;
  newFollows: number;
  newFavorites: number;
}
/** One ward in `listings.createdByWard`: the new listings of the range that sit in it. */
export interface AdminOverviewWard {
  wardCode: string;
  /** The current name of the ward. */
  wardName: string;
  count: number;
}
// GET /statistics/overview. Numbers of the moment (accounts except `registered`, `landlords`, the
// listing states, `createdByWard` and all of `toHandle`) have no period before and no arrow.
export interface AdminOverview {
  period: StatisticsPeriod;
  accounts: AccountCounts & {
    byType: {
      admin: AccountCounts;
      landlord: AccountCounts;
      tenant: AccountCounts;
    };
    registered: { total: Metric; landlords: Metric; tenants: Metric };
  };
  /** The three add up to `total`, locked landlords included. */
  landlords: {
    total: number;
    onPlan: number;
    onTrial: number;
    trialExpired: number;
  };
  listings: {
    total: number;
    visible: number;
    hiddenByOwner: number;
    hiddenByAdmin: number;
    public: number;
    /** `visible - public`: the landlord is locked, out of trial and plan, or over the quota. */
    visibleButNotPublic: number;
    created: Metric;
    /** This period only, count falling then code rising, never cut. `[]` with no new listing. */
    createdByWard: AdminOverviewWard[];
  };
  engagement: {
    views: Metric;
    conversations: Metric;
    messages: Metric;
    // Two different things (a review of a landlord, a review of a room): never added.
    landlordReviews: Metric;
    roomReviews: Metric;
    follows: Metric;
    favorites: Metric;
  };
  /** What admins hid and may want to look at again. Not tied to the range. */
  toHandle: {
    hiddenListings: number;
    hiddenLandlordReviews: number;
    hiddenRoomReviews: number;
  };
  // Exactly `period.days` items, oldest day first.
  series: AdminOverviewDay[];
}

// ---------- In app notifications (6.46, spec 0029) ----------
// The six kinds. A landlord gets four, an admin two, a renter none.
export type NotificationType =
  | "listing_hidden"
  | "new_follower"
  | "new_review"
  | "new_listing_review"
  | "listing_reported"
  | "order_paid";
export type NotificationTargetKind =
  "listing" | "landlord" | "listing_report" | "order";
// An item of GET /me/notifications, and the answer of PATCH /me/notifications/:id/read. `title` and
// `body` are text the backend built from raw user text (a listing title, an admin's reason): draw
// them as text, never as HTML. `target` is `null` for `new_follower`, and may point at something that
// was deleted since. There is no `data`, `recipientId`, follower or reporter field.
export interface AppNotification {
  id: Uuid;
  type: NotificationType;
  title: string;
  body: string;
  target: { kind: NotificationTargetKind; id: Uuid } | null;
  isRead: boolean;
  readAt: IsoDateTime | null;
  createdAt: IsoDateTime;
}
// GET /me/notifications/unread-count: exact, and equal to `total` of the unread list.
export interface UnreadCount {
  count: number;
}
// POST /me/notifications/read-all: answered with 200, not 201.
export interface MarkAllReadResult {
  updated: number;
}
// An item of GET and PATCH /me/notification-preferences. `label` is built by the backend: show it as
// it comes.
export interface NotificationPreference {
  type: NotificationType;
  label: string;
  enabled: boolean;
}
export interface NotificationPreferences {
  items: NotificationPreference[];
}
// The body of PATCH /me/notification-preferences: 1 to 6 items, no repeated `type`.
export interface NotificationPreferencesPatch {
  items: { type: NotificationType; enabled: boolean }[];
}
