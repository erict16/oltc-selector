/**
 * Every icon on the site comes from here: Lucide (https://lucide.dev, ISC),
 * one set throughout (2026-12-29 Eric: 用同一个 open source 的，不要自己生成).
 * Lucide draws at 2; the page's text is lighter, so 1.6 unless a place asks.
 */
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
  Variable,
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
export const VariableIcon = thin(Variable);
export const WavesIcon = thin(Waves);
export const WrenchIcon = thin(Wrench);
