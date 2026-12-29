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

/** GitHub's own mark, for links to its issues (2026-12-29 Eric). Lucide has no brand marks. From Octicons (MIT, © GitHub Inc.), unchanged. */
export function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
    </svg>
  );
}
