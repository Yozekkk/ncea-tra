import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Store, X } from "lucide-react";
import { useState } from "react";
import {
  CommunityHero,
  CommunityShell,
  ErrorPanel,
  LoadingPanel,
} from "@/features/community/CommunityShell";
import {
  getMarketplaceCategories,
  getPublishedListings,
  type MarketplaceSourceFilter,
} from "@/features/marketplace/api";
import { filterListings } from "@/features/marketplace/catalog";
import {
  ListingGrid,
  MarketplaceCreatePrompt,
  marketplaceKeys,
} from "@/features/marketplace/components";
import { StreakCard } from "@/features/streak/components";
import { breadcrumbs, pageHead, SITE_URL } from "@/lib/seo";

const FRESH_FOR = 60_000;

export const Route = createFileRoute("/marketplace/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { category?: string; source?: Exclude<MarketplaceSourceFilter, "all"> } => ({
    ...(typeof search.category === "string" ? { category: search.category } : {}),
    ...(search.source === "agency" || search.source === "user" ? { source: search.source } : {}),
  }),
  loaderDeps: ({ search }) => ({ category: search.category, source: search.source }),
  // Каталог попадает в HTML с сервера. При сбое Supabase страница откроется,
  // а запрос повторит браузер и покажет обычное состояние ошибки.
  loader: async ({ context, deps }) => {
    try {
      const source = deps.source ?? "all";
      const categories = await context.queryClient.ensureQueryData({
        queryKey: marketplaceKeys.categories,
        queryFn: getMarketplaceCategories,
        staleTime: FRESH_FOR,
      });
      const categoryId = categories.find((item) => item.slug === deps.category)?.id;
      const listings = await context.queryClient.ensureQueryData({
        queryKey: marketplaceKeys.published(categoryId, source),
        queryFn: () => getPublishedListings(categoryId, source),
        staleTime: FRESH_FOR,
      });
      return { categories, categoryId, source, listings, loadedAt: Date.now() };
    } catch {
      return null;
    }
  },
  headers: ({ loaderData }) =>
    loaderData
      ? { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600" }
      : { "Cache-Control": "no-store" },
  head: ({ loaderData }) =>
    pageHead({
      title: "Маркетплейс Minecraft-услуг, плагинов и сборок — NCEA",
      description:
        "Каталог NCEA: разработка плагинов и модов, сборки серверов, постройки, сайты и дизайн для Minecraft-проектов, а также объявления сообщества.",
      path: "/marketplace",
      jsonLd: [
        breadcrumbs([
          ["Главная", "/"],
          ["Маркетплейс", "/marketplace"],
        ]),
        ...(loaderData?.listings.length
          ? [
              {
                "@type": "ItemList",
                itemListElement: loaderData.listings.map((listing, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: listing.title,
                  url: `${SITE_URL}/marketplace/${listing.slug}`,
                })),
              },
            ]
          : []),
      ],
    }),
  component: MarketplacePage,
});

function MarketplacePage() {
  const { category: categorySlug, source: sourceParam } = Route.useSearch();
  const source: MarketplaceSourceFilter = sourceParam ?? "all";
  const loaded = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const categories = useQuery({
    queryKey: marketplaceKeys.categories,
    queryFn: getMarketplaceCategories,
    staleTime: FRESH_FOR,
    initialData: loaded?.categories,
    initialDataUpdatedAt: loaded?.loadedAt,
  });
  const categoryId = categories.data?.find((item) => item.slug === categorySlug)?.id;
  const listings = useQuery({
    queryKey: marketplaceKeys.published(categoryId, source),
    queryFn: () => getPublishedListings(categoryId, source),
    staleTime: FRESH_FOR,
    // Данные сервера подходят только к тому фильтру, для которого они загружены.
    initialData:
      loaded?.categoryId === categoryId && loaded?.source === source ? loaded.listings : undefined,
    initialDataUpdatedAt: loaded?.loadedAt,
  });
  const visible = filterListings(listings.data ?? [], query);
  return (
    <CommunityShell>
      <section className="community-section marketplace">
        <CommunityHero
          title="Маркетплейс NCEA"
          description="Каталог услуг и объявлений. Оплата и сделки проходят напрямую между участниками."
          actions={
            <>
              <Link to="/marketplace/my" className="community-button-secondary">
                <Store aria-hidden="true" />
                Мои объявления
              </Link>
              <MarketplaceCreatePrompt />
            </>
          }
        />
        <div className="marketplace-toolbar">
          <div className="marketplace-search" role="search">
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Плагин, сборка или 1.16.5"
              aria-label="Поиск по каталогу"
              autoComplete="off"
            />
            <span role="status">{listings.data ? `Найдено: ${visible.length}` : ""}</span>
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Очистить поиск">
                <X aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <nav className="marketplace-source-filters" aria-label="Источник предложений">
            {(
              [
                ["all", "Все"],
                ["agency", "От агентства"],
                ["user", "От пользователей"],
              ] as const
            ).map(([value, label]) => (
              <Link
                key={value}
                to="/marketplace"
                search={{
                  category: categorySlug,
                  source: value === "all" ? undefined : value,
                }}
                resetScroll={false}
                className={source === value ? "is-active" : ""}
                aria-current={source === value ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          {categories.data ? (
            <nav className="marketplace-filters" aria-label="Категории">
              <Link
                to="/marketplace"
                search={{ category: undefined, source: sourceParam }}
                resetScroll={false}
                className={!categoryId ? "is-active" : ""}
                aria-current={!categoryId ? "page" : undefined}
              >
                Все категории
              </Link>
              {categories.data.map((category) => (
                <Link
                  to="/marketplace"
                  search={{ category: category.slug, source: sourceParam }}
                  resetScroll={false}
                  className={categoryId === category.id ? "is-active" : ""}
                  aria-current={categoryId === category.id ? "page" : undefined}
                  key={category.id}
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
        {categories.error ? <ErrorPanel message={categories.error.message} /> : null}
        <StreakCard compact />
        <h2 className="sr-only">
          {source === "agency"
            ? "Официальные предложения"
            : source === "user"
              ? "От пользователей"
              : "Все предложения"}
        </h2>
        {listings.isLoading ? (
          <LoadingPanel />
        ) : listings.error ? (
          <ErrorPanel message={listings.error.message} />
        ) : (
          <ListingGrid
            listings={visible}
            emptyMessage={
              query
                ? "По этому запросу ничего не найдено. Измените запрос или сбросьте фильтры."
                : undefined
            }
          />
        )}
        <p className="marketplace-note">
          Сначала решения NCEA, затем товары активных авторов с серией от 3 дней и остальные
          предложения сообщества.
        </p>
      </section>
    </CommunityShell>
  );
}
