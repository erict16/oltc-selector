/**
 * Every icon on the site comes from here: Lucide (https://lucide.dev, ISC),
 * one set throughout (2026-12-29 Eric: 用同一个 open source 的，不要自己生成).
 * Lucide draws at 2; the page's text is lighter, so 1.6 unless a place asks.
 */
import type { SVGProps } from "react";
import {
  type LucideIcon,
  type LucideProps,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Ban,
  Box,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Languages,
  Mail,
  Monitor,
  Moon,
  MoveRight,
  RefreshCw,
  Scale,
  Server,
  Shell,
  ShieldCheck,
  SquarePen,
  Sun,
  TriangleAlert,
  User,
  Waves,
  Wrench,
} from "lucide-react";

const thin = (Mark: LucideIcon) => function LineIcon(props: LucideProps) {
  return <Mark strokeWidth={1.6} {...props} />;
};
export type Icon = ReturnType<typeof thin>;

export const ArrowLeftIcon = thin(ArrowLeft);
export const ArrowRightIcon = thin(ArrowRight);
export const ArrowUpIcon = thin(ArrowUp);
export const BanIcon = thin(Ban);
export const BoxIcon = thin(Box);
export const ChartColumnIcon = thin(ChartColumn);
export const CheckIcon = thin(Check);
export const ChevronDownIcon = thin(ChevronDown);
export const ChevronRightIcon = thin(ChevronRight);
export const CircleAlertIcon = thin(CircleAlert);
export const CircleCheckIcon = thin(CircleCheck);
export const ClipboardCheckIcon = thin(ClipboardCheck);
export const CopyIcon = thin(Copy);
export const DownloadIcon = thin(Download);
export const ExternalLinkIcon = thin(ExternalLink);
export const FileTextIcon = thin(FileText);
export const LanguagesIcon = thin(Languages);
export const MailIcon = thin(Mail);
export const MonitorIcon = thin(Monitor);
export const MoonIcon = thin(Moon);
export const MoveRightIcon = thin(MoveRight);
export const RefreshCwIcon = thin(RefreshCw);
export const ScaleIcon = thin(Scale);
export const ServerIcon = thin(Server);
export const ShellIcon = thin(Shell);
export const ShieldCheckIcon = thin(ShieldCheck);
export const SquarePenIcon = thin(SquarePen);
export const SunIcon = thin(Sun);
export const TriangleAlertIcon = thin(TriangleAlert);
export const UserIcon = thin(User);
export const WavesIcon = thin(Waves);
export const WrenchIcon = thin(Wrench);

/** The (x) before 计算过程, kept from 3.6.2 (2026-12-29 Eric: 换回上个版本的). Heroicons "variable" 2.2.0, 24 outline (MIT, © Tailwind Labs, Inc.), unchanged. */
export function VariableIcon({ strokeWidth = 1.5, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={strokeWidth} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.745 3A23.933 23.933 0 0 0 3 12c0 3.183.62 6.22 1.745 9M19.5 3c.967 2.78 1.5 5.817 1.5 9s-.533 6.22-1.5 9M8.25 8.885l1.444-.89a.75.75 0 0 1 1.105.402l2.402 7.206a.75.75 0 0 0 1.104.401l1.445-.889m-8.25.75.213.09a1.687 1.687 0 0 0 2.062-.617l4.45-6.676a1.688 1.688 0 0 1 2.062-.618l.213.09" />
    </svg>
  );
}
