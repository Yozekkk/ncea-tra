import { InteractiveItem } from "@/features/interactive/InteractiveItem";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { CommunityShell } from "@/features/community/CommunityShell";
import { CurrencyProvider } from "@/lib/currency";
import { AuthProvider } from "@/features/auth/AuthProvider";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SITE_URL } from "../lib/seo";

const Toaster = lazy(() =>
  import("@/components/ui/sonner").then((module) => ({ default: module.Toaster })),
);

function DeferredToaster() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const schedule = window.requestIdleCallback ?? ((callback) => window.setTimeout(callback, 600));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = schedule(() => setReady(true));
    return () => cancel(handle);
  }, []);
  return ready ? (
    <Suspense fallback={null}>
      <Toaster position="bottom-right" theme="light" />
    </Suspense>
  ) : null;
}

function RouteEffects() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function NotFoundComponent() {
  return (
    <CommunityShell>
      <section className="community-section status-page">
        <div>
          <h1>Страница не найдена</h1>
          <p>
            Ошибка 404. Возможно, адрес изменился или такой страницы больше нет. Вернитесь на
            главную или откройте каталог услуг NCEA.
          </p>
          <div className="community-actions">
            <Link to="/" className="community-button">
              На главную
            </Link>
            <Link to="/services" className="community-button-secondary">
              Посмотреть услуги
            </Link>
          </div>
        </div>
        <InteractiveItem scene="compass" name="Компас" className="status-item">
          <img src="/images/models/compass-480.webp" alt="" width={480} height={480} />
        </InteractiveItem>
      </section>
    </CommunityShell>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const normalizedError = useMemo(
    () => (error instanceof Error ? error : new Error(String(error))),
    [error],
  );
  console.error(normalizedError);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(normalizedError, { boundary: "tanstack_root_error_component" });
  }, [normalizedError]);

  return (
    <div className="ref-site">
      <main className="community-main">
        <section className="community-section status-page">
          <div>
            <h1>Страница не загрузилась</h1>
            <p>
              Произошла техническая ошибка. Попробуйте загрузить страницу повторно или вернитесь на
              главную.
            </p>
            <div className="community-actions">
              <button
                type="button"
                className="community-button"
                onClick={() => {
                  router.invalidate();
                  reset();
                }}
              >
                Повторить
              </button>
              <a href="/" className="community-button-secondary">
                На главную
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#ffffff" },
      { name: "application-name", content: "NCEA" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: "NCEA — разработка и оформление Minecraft-проектов" },
      {
        name: "description",
        content:
          "NCEA создаёт плагины, сборки, сайты, карты, скины, ресурспаки, дизайн и ивенты для Minecraft-проектов.",
      },
      { property: "og:title", content: "NCEA — разработка и оформление Minecraft-проектов" },
      {
        property: "og:description",
        content:
          "Плагины, серверные сборки, сайты, карты, дизайн, ресурспаки и комплексные решения для Minecraft-сообществ.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "NCEA" },
      { property: "og:locale", content: "ru_RU" },
      { property: "og:image", content: `${SITE_URL}/images/brand/ncea-logo-mark.webp` },
      { property: "og:image:alt", content: "Официальный логотип NCEA" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "NCEA — разработка и оформление Minecraft-проектов" },
      {
        name: "twitter:description",
        content:
          "Плагины, сборки, сайты, карты, дизайн, ресурспаки и ивенты для Minecraft-проектов.",
      },
      { name: "twitter:image", content: `${SITE_URL}/images/brand/ncea-logo-mark.webp` },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon-192.png" },
      { rel: "apple-touch-icon", href: "/favicon-192.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-theme="light" style={{ colorScheme: "light" }}>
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
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CurrencyProvider>
          <RouteEffects />
          <Outlet />
          <DeferredToaster />
        </CurrencyProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
