import type { ReactNode, SVGProps } from "react";

/**
 * House of Colors icon set: 24px grid, 1.5px stroke, square-cut joins that
 * echo the logo. Icons are decorative by default; label the control around them.
 */
export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function icon(name: string, paths: ReactNode) {
  function Icon({ size = 24, ...props }: IconProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="square" aria-hidden="true" focusable="false" {...props}>
        {paths}
      </svg>
    );
  }
  Icon.displayName = `${name}Icon`;
  return Icon;
}

export const SearchIcon = icon("Search", <><circle cx="10.75" cy="10.75" r="6.5" /><path d="m15.5 15.5 4.75 4.75" /></>);
export const HeartIcon = icon("Heart", <path d="M12 20.25 4.4 12.6a4.86 4.86 0 0 1 0-6.9 4.92 4.92 0 0 1 6.94 0l.66.66.66-.66a4.92 4.92 0 0 1 6.94 0 4.86 4.86 0 0 1 0 6.9Z" />);
export const BagIcon = icon("Bag", <><path d="M4.75 8.25h14.5v11.5H4.75z" /><path d="M8.5 11V7.25a3.5 3.5 0 0 1 7 0V11" /></>);
export const UserIcon = icon("User", <><circle cx="12" cy="8" r="3.75" /><path d="M4.75 20.25v-.5a5.5 5.5 0 0 1 5.5-5.5h3.5a5.5 5.5 0 0 1 5.5 5.5v.5" /></>);
export const MenuIcon = icon("Menu", <path d="M3.75 6.5h16.5M3.75 12h16.5M3.75 17.5h16.5" />);
export const CloseIcon = icon("Close", <path d="m5.75 5.75 12.5 12.5M18.25 5.75l-12.5 12.5" />);
export const ChevronDownIcon = icon("ChevronDown", <path d="m5.5 9 6.5 6.5L18.5 9" />);
export const ChevronLeftIcon = icon("ChevronLeft", <path d="M15 5.5 8.5 12l6.5 6.5" />);
export const ChevronRightIcon = icon("ChevronRight", <path d="M9 5.5 15.5 12 9 18.5" />);
export const ArrowRightIcon = icon("ArrowRight", <path d="M4 12h15.5M13.5 5.75 19.75 12l-6.25 6.25" />);
export const FilterIcon = icon("Filter", <><path d="M3.75 7.5h7M16.5 7.5h3.75M3.75 16.5H7.5M13.25 16.5h7" /><circle cx="13.6" cy="7.5" r="2.4" /><circle cx="10.4" cy="16.5" r="2.4" /></>);
export const PlusIcon = icon("Plus", <path d="M12 5v14M5 12h14" />);
export const MinusIcon = icon("Minus", <path d="M5 12h14" />);
export const CheckIcon = icon("Check", <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const TrashIcon = icon("Trash", <><path d="M4.5 6.75h15M9.25 6.5V4.25h5.5V6.5M6.5 7l.75 12.75h9.5L17.5 7" /><path d="M10.25 10.5v5.75M13.75 10.5v5.75" /></>);
export const TruckIcon = icon("Truck", <><path d="M2.75 6.25h11.5v10.5H2.75zM14.25 10h4l3 3.25v3.5h-7" /><circle cx="7" cy="17.25" r="2" fill="var(--icon-fill, #fff)" /><circle cx="17.5" cy="17.25" r="2" fill="var(--icon-fill, #fff)" /></>);
export const ReturnIcon = icon("Return", <path d="M8 4.75 4 8.75l4 4M4.5 8.75h10a5 5 0 0 1 0 10H8" />);
export const RulerIcon = icon("Ruler", <path d="M2.75 8.25h18.5v7.5H2.75zM6.5 8.5v3M10.2 8.5v4M13.9 8.5v3M17.6 8.5v4" />);
export const PinIcon = icon("Pin", <><path d="M12 20.75s6.75-5.4 6.75-10.75a6.75 6.75 0 0 0-13.5 0C5.25 15.35 12 20.75 12 20.75Z" /><circle cx="12" cy="10" r="2.4" /></>);
export const PackageIcon = icon("Package", <path d="m12 3.25 8 4v9.5l-8 4-8-4v-9.5zM4.25 7.5 12 11.25l7.75-3.75M12 11.5v9M8 5.25l8 4" />);
export const CardIcon = icon("Card", <path d="M2.75 5.75h18.5v12.5H2.75zM3 10h18M6 14.75h3.5" />);
export const BankIcon = icon("Bank", <path d="m3.5 9 8.5-5 8.5 5zM5.75 9.5v7.25M10 9.5v7.25M14 9.5v7.25M18.25 9.5v7.25M3.5 19.75h17" />);
export const LockIcon = icon("Lock", <><path d="M5.25 10.75h13.5v9.5H5.25z" /><path d="M8.25 10.5V7.75a3.75 3.75 0 0 1 7.5 0v2.75M12 14.25v2.5" /></>);
export const MailIcon = icon("Mail", <path d="M3 5.75h18v12.5H3zM3.5 6.5 12 13l8.5-6.5" />);
export const HelpIcon = icon("Help", <><circle cx="12" cy="12" r="8.75" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.25c-.75.4-1.1.9-1.1 1.75M12 16.5v.1" /></>);
export const InfoIcon = icon("Info", <><circle cx="12" cy="12" r="8.75" /><path d="M12 11v5.25M12 7.75v.1" /></>);
export const SparkIcon = icon("Spark", <path d="M12 3.5 14 10l6.5 2-6.5 2-2 6.5L10 14l-6.5-2L10 10z" />);
export const GridIcon = icon("Grid", <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />);
export const UsersIcon = icon("Users", <><circle cx="9" cy="8.5" r="3.25" /><path d="M2.75 19.5a5 5 0 0 1 5-5h2.5a5 5 0 0 1 5 5M15 5.5a3.25 3.25 0 0 1 0 6M17.5 14.75a5 5 0 0 1 3.75 4.75" /></>);
export const TagIcon = icon("Tag", <><path d="M3.75 3.75h8.5l8 8-8.5 8.5-8-8z" /><circle cx="8" cy="8" r="1.25" /></>);
export const MegaphoneIcon = icon("Megaphone", <path d="M3.75 9.5v5h3.5l10 4.5V5l-10 4.5zM7.25 14.5l1.25 5.25h2.75l-1-4M20.25 10.25v3.5" />);
export const PaletteIcon = icon("Palette", <><path d="M12 3.75a8.25 8.25 0 0 0 0 16.5c1.5 0 2-.95 1.6-2-.5-1.35.2-2.5 1.7-2.5h2c1.75 0 2.95-1.2 2.95-3.25 0-4.9-3.7-8.75-8.25-8.75Z" /><circle cx="7.9" cy="12" r="1" /><circle cx="10.1" cy="8.2" r="1" /><circle cx="14.6" cy="8.4" r="1" /></>);
export const BookIcon = icon("Book", <path d="M12 6.5c-2-1.5-4.75-2-8.25-2v13.25c3.5 0 6.25.5 8.25 2 2-1.5 4.75-2 8.25-2V4.5c-3.5 0-6.25.5-8.25 2ZM12 6.75v12.5" />);
export const HangerIcon = icon("Hanger", <path d="M9.75 6.5a2.25 2.25 0 1 1 3.4 1.95c-.7.4-1.15.9-1.15 1.8L3.25 16v2.25h17.5V16L12 10.25" />);
export const OverviewIcon = icon("Overview", <path d="M4 20V11M9.35 20V4M14.65 20v-6.5M20 20V8" />);
export const SettingsIcon = icon("Settings", <><circle cx="12" cy="12" r="3" /><path d="M12 3.25v3M12 17.75v3M3.25 12h3M17.75 12h3M5.8 5.8l2.15 2.15M16.05 16.05l2.15 2.15M18.2 5.8l-2.15 2.15M7.95 16.05 5.8 18.2" /></>);
export const ExternalIcon = icon("External", <path d="M13.5 4.5h6v6M19 5l-8 8M10 5.75H4.75v13.5h13.5V14" />);
export const DownloadIcon = icon("Download", <path d="M12 4v11M7 10.5l5 5 5-5M4.5 19.75h15" />);
export const PrintIcon = icon("Print", <path d="M7 9V3.75h10V9M7 17H3.75V9h16.5v8H17M7 14h10v6.25H7z" />);
export const AlertIcon = icon("Alert", <path d="M12 4 2.9 19.75h18.2zM12 10v4.5M12 17v.1" />);
export const ArrowUpIcon = icon("ArrowUp", <path d="M12 19.5V5M6 10.75l6-6 6 6" />);
export const ArrowDownIcon = icon("ArrowDown", <path d="M12 4.5V19M6 13.25l6 6 6-6" />);
export const SignOutIcon = icon("SignOut", <path d="M13.5 4.75h-9v14.5h9M9.5 12h10.75M16.5 8l4 4-4 4" />);
export const TableIcon = icon("Table", <path d="M3.75 4.75h16.5v14.5H3.75zM4 9.75h16M4 14.5h16M9.75 10v9" />);
