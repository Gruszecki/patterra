import { Outlet, createRootRoute, HeadContent, Scripts, useParams } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { I18nProvider } from "@/hooks/use-i18n";
import { UnitsProvider } from "@/lib/units";
import { AuthProvider } from "@/hooks/use-auth";
import { NotFoundPage } from "@/components/NotFoundPage";
import { isLocalizedLang } from "@/lib/seo-i18n";

// The language named by the address (/pl, /de, ...), if any.
function useUrlLang() {
  const params = useParams({ strict: false });
  return isLocalizedLang(params.lang) ? params.lang : undefined;
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "U6SVaOCJD3oCwZZjCmK_KMy0Ws8gYZvIKYUFcZCbDGc" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Patterra" },
      { property: "og:locale", content: "en_US" },
      { property: "og:locale:alternate", content: "pl_PL" },
      { property: "og:locale:alternate", content: "de_DE" },
      { property: "og:locale:alternate", content: "es_ES" },
      { property: "og:locale:alternate", content: "tr_TR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Nunito:wght@400;500;600;700&display=swap",
      },
    ],
    scripts: [
      {
        async: true,
        src: "https://www.googletagmanager.com/gtag/js?id=AW-18237287127",
      },
      {
        children:
          "window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'AW-18237287127');",
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Patterra",
          url: "https://patterra.app",
          logo: "https://patterra.app/favicon.ico",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
});


function RootShell({ children }: { children: React.ReactNode }) {
  const urlLang = useUrlLang();
  return (
    <html lang={urlLang ?? "en"} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const urlLang = useUrlLang();
  return (
    <I18nProvider urlLang={urlLang}>
      <UnitsProvider>
        <AuthProvider>
          <Outlet />
        </AuthProvider>
      </UnitsProvider>
    </I18nProvider>
  );
}
