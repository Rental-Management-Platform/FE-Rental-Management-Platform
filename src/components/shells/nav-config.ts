import {
  BellIcon,
  FlagIcon,
  HeartIcon,
  LayoutDashboard,
  MessageCircle,
  Search,
  ShieldCheck,
  TagIcon,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { ACCOUNT_PATH } from "@/features/account/access";
import { LANDLORD_CHAT_BASE, TENANT_CHAT_BASE } from "@/features/chat/access";
import { FAVORITES_PATH } from "@/features/favorites/access";
import { MY_REPORTS_PATH } from "@/features/listing-reports/access";
import { NOTIFICATIONS_PATH } from "@/features/notifications/access";
import type { AccountType, PermissionKey } from "@/lib/api/types";
import { homePathOf } from "@/lib/next-path";
import { PRICING_PATH } from "@/lib/pricing-path";
import { ADMIN_TOOLS, LANDLORD_TOOLS, navItemsOf } from "./workspace-tools";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  // An item with a permission shows only when `can(state, permission)` is true.
  permission?: PermissionKey;
  // An item with an account type also shows only to that type of account.
  accountType?: AccountType;
};

// What the public chrome needs from an item. It has no icon, so a server component can hand it
// to a client component (an icon is a component, which cannot cross that line as a prop).
export type PublicNavItem = Pick<
  NavItem,
  "label" | "href" | "permission" | "accountType"
>;

export const toPublicNavItems = (items: readonly NavItem[]): PublicNavItem[] =>
  items.map(({ label, href, permission, accountType }) => ({
    label,
    href,
    permission,
    accountType,
  }));

// The public menu and `ACCOUNT_LINKS` still follow spec 0003 ("Nav configs"): a feature adds
// its item in the same change that ships its page, so no link points at a page that does not
// exist yet. The two work areas are different since spec 0008: their menus are built from the
// tool lists in `workspace-tools.ts`, one "Tổng quan" item first and then the ready tools, so a
// feature turns its menu item on by flipping its tool from `soon` to `ready`.
// "Tin đã lưu" (scope #14) is for renters only: it needs `favorite:read` and the `tenant` type,
// because an admin has every permission and the saved listings answer 403 to an admin. The
// footer is static and leaves out any item with a permission, so it never shows there.
export const PUBLIC_NAV: readonly NavItem[] = [
  { label: "Tìm trọ", href: "/", icon: Search },
  { label: "Bảng giá", href: PRICING_PATH, icon: TagIcon },
  {
    label: "Tin đã lưu",
    href: FAVORITES_PATH,
    icon: HeartIcon,
    permission: "favorite:read",
    accountType: "tenant",
  },
];

// "Tổng quan" is the dashboard of an area. Its address is the home path of the account type,
// and it is the current item on that exact address only (`exactHrefs` of the shell).
export const LANDLORD_HOME = homePathOf("landlord");

export const LANDLORD_NAV: readonly NavItem[] = [
  { label: "Tổng quan", href: LANDLORD_HOME, icon: LayoutDashboard },
  ...navItemsOf(LANDLORD_TOOLS),
];

export const ADMIN_HOME = homePathOf("admin");

// Every admin tool is still soon, so the admin menu holds "Tổng quan" alone until #20 and the
// rest turn their tools on.
export const ADMIN_NAV: readonly NavItem[] = [
  { label: "Tổng quan", href: ADMIN_HOME, icon: LayoutDashboard },
  ...navItemsOf(ADMIN_TOOLS),
];

// Links in the account menu: `all` for every signed in person, then the list of their own type.
// Display only: what a person may do stays with `can()` and the backend. The way back to the
// work area from the public pages (spec 0008, AC-14); the renter has no work area. "Tin nhắn"
// is the inbox of each side (spec 0012, AC-19): the address is the one `chatBasePath` gives, and
// the item shows only to someone who may read conversations. The saved listings of a renter are in
// the main menu (`PUBLIC_NAV`), not here, so the phone sheet does not list them twice. "Thông báo"
// (spec 0029, AC-15) is in the landlord and the admin list only, behind `notification:read`: a
// renter has no notifications, even when an admin grants the permission, so it is never in the
// renter list.
export const ACCOUNT_LINKS: Record<"all" | AccountType, readonly NavItem[]> = {
  all: [
    {
      label: "Tài khoản",
      href: ACCOUNT_PATH,
      icon: UserRound,
      permission: "profile:read",
    },
  ],
  tenant: [
    {
      label: "Tin nhắn",
      href: TENANT_CHAT_BASE,
      icon: MessageCircle,
      permission: "conversation:read",
    },
    {
      label: "Báo cáo của tôi",
      href: MY_REPORTS_PATH,
      icon: FlagIcon,
      permission: "report:read",
    },
  ],
  landlord: [
    { label: "Khu chủ trọ", href: LANDLORD_HOME, icon: LayoutDashboard },
    {
      label: "Tin nhắn",
      href: LANDLORD_CHAT_BASE,
      icon: MessageCircle,
      permission: "conversation:read",
    },
    {
      label: "Thông báo",
      href: NOTIFICATIONS_PATH,
      icon: BellIcon,
      permission: "notification:read",
    },
    {
      label: "Báo cáo của tôi",
      href: MY_REPORTS_PATH,
      icon: FlagIcon,
      permission: "report:read",
    },
  ],
  admin: [
    { label: "Quản trị", href: ADMIN_HOME, icon: ShieldCheck },
    {
      label: "Thông báo",
      href: NOTIFICATIONS_PATH,
      icon: BellIcon,
      permission: "notification:read",
    },
  ],
};
