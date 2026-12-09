import { useEffect as useImportedProfileEffect, useSyncExternalStore as useImportedPhoneProfile } from "react";
import { useMatches as useImportedMatches } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import "../styles/bio.css";
import "../styles/portfolio.css";
import "../styles/classic.css";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { DonateButton } from "@/components/portfolio/DonateDialog";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { SiteContentProvider } from "@/components/site-content/SiteContentProvider";
import { Toaster } from "@/components/ui/sonner";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Walta Doc Production" },
      { name: "description", content: "Walta Gabriel Busulwa — Ugandan-Canadian filmmaker. Films, press updates, gallery and contact." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Walta Doc Production" },
      { property: "og:description", content: "Walta Gabriel Busulwa — Ugandan-Canadian filmmaker. Films, press updates, gallery and contact." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    importedDocument?: {
      mobile?: { html?: import("react").HTMLAttributes<HTMLHtmlElement> & Record<`data-${string}`, string>; body?: import("react").HTMLAttributes<HTMLBodyElement> & Record<`data-${string}`, string>; viewport?: string };
      html?: import("react").HTMLAttributes<HTMLHtmlElement> & Record<`data-${string}`, string>;
      body?: import("react").HTMLAttributes<HTMLBodyElement> & Record<`data-${string}`, string>;
    };
  }
}

function RootShell({ children }: { children: ReactNode }) {
  const importedProfile = useImportedMatches({ select: matches => matches.at(-1)?.staticData.importedDocument });
  const initialPhoneProfile = useImportedMatches({ select: matches => {
    const data = matches.at(-1)?.loaderData;
    return !!data && typeof data === "object" && "importedPhoneProfile" in data && data.importedPhoneProfile === true;
  } });
  const phoneProfile = useImportedPhoneProfile(subscribeImportedViewport, importedPhoneViewport, () => initialPhoneProfile);
  const importedDocument = phoneProfile && importedProfile?.mobile ? importedProfile.mobile : importedProfile;
  useImportedProfileEffect(() => {
    if (!importedProfile?.mobile?.viewport) return;
    let viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const created = !viewport;
    if (!viewport) { viewport = document.createElement("meta"); viewport.name = "viewport"; document.head.appendChild(viewport); }
    viewport.content = phoneProfile ? importedProfile.mobile.viewport : importedDesktopViewport;
    return () => { if (created) viewport.remove(); else viewport.content = importedDesktopViewport; };
  }, [phoneProfile, importedProfile]);
  return (
    <html lang="en" {...importedDocument?.html}>
      <head>
        <style href="site-import-inline" precedence="imported-inline">{"@layer imported-inline;"}</style>
        <HeadContent />
      </head>
      <body {...importedDocument?.body}>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const matches = useImportedMatches();
  const pathname = matches.at(-1)?.pathname ?? "";
  const isHome = pathname === "/";
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SiteContentProvider>
        {isAdmin ? <Outlet /> : isHome ? <><DonateButton className="home-donate" /><Outlet /></> : <div className="bio-page portfolio-page"><SiteHeader /><Outlet /><SiteFooter /></div>}
        <Toaster />
      </SiteContentProvider>
    </QueryClientProvider>
  );
}


function importedPhoneViewport() {
 const hints = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
 const device = hints?.mobile ?? /Android.*Mobile|iPhone|iPod|Windows Phone/i.test(navigator.userAgent);
 const viewport = window.visualViewport;
 return device || (viewport ? viewport.width * viewport.scale : innerWidth) < 768;
}
function subscribeImportedViewport(change: () => void) {
 window.addEventListener("resize", change);
 window.visualViewport?.addEventListener("resize", change);
 return () => { window.removeEventListener("resize", change); window.visualViewport?.removeEventListener("resize", change); };
}

const importedDesktopViewport = "width=device-width, initial-scale=1";
