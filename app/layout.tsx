import type { Metadata, Viewport } from "next";
import { LangProvider, SkipLink } from "@/components/LangProvider";
import { LANG_OPTIONS, LANG_STORAGE_KEY } from "@/lib/i18n";
import { THEME_BAR, THEME_INIT } from "@/lib/theme";
import { ThemeProvider } from "@/components/ThemeProvider";
import { fontVars } from "./fonts";
import { appCssHash } from "./styles";

export const metadata: Metadata = {
  title: "OLTC Selector · 有载开关选型",
  description:
    "Private OLTC type-designation helper. Indicative only — not an official manufacturer tool or OS.",
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://127.0.0.1:3000",
  ),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_BAR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_BAR.dark },
  ],
};

/**
 * The static page is Chinese; a browser on another language switched only
 * after hydration, so English readers saw Chinese flash first. This runs
 * before paint, picks the language as lib/i18n firstLang does, and hides
 * the page until React has drawn it in that language (LangProvider lifts
 * it; 2.5 s at most, so a failed script never leaves it blank).
 */
const LANG_WAIT = `(function(){try{var ids=${JSON.stringify(LANG_OPTIONS.map((o) => o.id))},k=${JSON.stringify(LANG_STORAGE_KEY)},v=null;try{v=new URLSearchParams(location.search).get("lang")}catch(e){}if(ids.indexOf(v)<0){try{v=localStorage.getItem(k)}catch(e){}}if(ids.indexOf(v)<0){var c=("; "+document.cookie).split("; "+k+"=")[1];v=c?decodeURIComponent(c.split(";")[0]):null}if(ids.indexOf(v)<0){v="en";var L=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language];for(var i=0;i<L.length;i++){var t=String(L[i]).toLowerCase().split(/[-_]/)[0];if(t==="in")t="id";if(ids.indexOf(t)>=0){v=t;break}}}if(v!=="zh"){var d=document.documentElement;d.classList.add("lang-wait");setTimeout(function(){d.classList.remove("lang-wait")},2500)}}catch(e){}})();`;

/**
 * Microsoft Clarity visit statistics (2026-12-02 Eric). Production builds
 * only, and never on a local host, so dev runs and `npm start` stay out of
 * the numbers. Never in the plugin's offline copy (OLTC_EMBED), nor on a page the Claude Code
 * sidebar opens (`?from=plugin`, plugins/oltc-selector/sidebar): the duty stays local. The privacy page names it (lib/legalText.ts).
 */
const CLARITY_ID = "zmk8jjjkhe";
const CLARITY = `(function(c,l,a,r,i,t,y){if(/^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(c.location.hostname))return;if(/[?&]from=plugin(&|$)/.test(c.location.search))return;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(CLARITY_ID)});`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* app/styles, served as /app.css (app/app.css/route.ts); the hash busts caches. */}
        <link rel="stylesheet" href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/app.css?v=${appCssHash}`} />
        <style dangerouslySetInnerHTML={{ __html: fontVars }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: LANG_WAIT }} />
        {process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_EMBED && (
          <script dangerouslySetInnerHTML={{ __html: CLARITY }} />
        )}
      </head>
      <body className="antialiased">
        {/* Document scrolls. main is a column so the selector can fill the viewport. */}
        <ThemeProvider>
        <LangProvider initial="zh">
          <SkipLink />
          <div className="flex min-h-dvh flex-col">
            <main id="main" className="flex min-w-0 flex-1 flex-col">
              {children}
            </main>
          </div>
        </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
