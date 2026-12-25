import { InteractiveItem, ItemControl } from "@/features/interactive/InteractiveItem";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { CommunityShell, ErrorPanel, LoadingPanel } from "@/features/community/CommunityShell";
import { getListing } from "@/features/marketplace/api";
import { getShowcase, showcaseImage } from "@/features/marketplace/catalog";
import {
  formatListingDate,
  ListingArtwork,
  useListingItem,
  ListingOwnerActions,
  useListingPalette,
  marketplaceKeys,
  StatusBadge,
} from "@/features/marketplace/components";
import { getListingPrice } from "@/features/marketplace/pricing";
import type { MarketplaceListing } from "@/features/community/types";
import { breadcrumbs, pageHead, serviceSchema } from "@/lib/seo";

export const Route = createFileRoute("/marketplace/$slug")({
  loader: async ({ context, params }) => {
    let listing;
    try {
      listing = await context.queryClient.ensureQueryData({
        queryKey: marketplaceKeys.listing(params.slug),
        queryFn: () => getListing(params.slug),
      });
    } catch {
      return null;
    }
    // Черновик виден только владельцу: сервер отвечает 404, а ListingPage повторит запрос в браузере.
    if (!listing) throw notFound();
    return { listing, loadedAt: Date.now() };
  },
  headers: ({ loaderData }) =>
    loaderData?.listing
      ? { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600" }
      : { "Cache-Control": "no-store" },
  head: ({ loaderData, params }) => {
    const listing = loaderData?.listing;
    if (listing?.status !== "published")
      return {
        meta: [{ title: "Объявление — NCEA Marketplace" }, { name: "robots", content: "noindex" }],
      };
    const path = `/marketplace/${params.slug}`;
    const agency = listing.listing_source === "agency";
    const showcase = agency ? getShowcase(listing.slug) : undefined;
    const image = showcase ? showcaseImage(showcase.art).large : undefined;
    return pageHead({
      title: `${listing.title} — маркетплейс NCEA`,
      description: listing.short_description,
      path,
      image,
      imageAlt: showcase?.alt,
      jsonLd: [
        breadcrumbs([
          ["Главная", "/"],
          ["Маркетплейс", "/marketplace"],
          [listing.title, path],
        ]),
        ...(agency
          ? [
              serviceSchema({
                name: listing.title,
                description: listing.short_description,
                path,
                image,
                offer: getListingPrice(listing),
              }),
            ]
          : []),
      ],
    });
  },
  component: ListingPage,
  notFoundComponent: ListingPage,
});

function ListingPage() {
  const { slug } = Route.useParams();
  const loaded = Route.useLoaderData();
  // Без данных от сервера первый кадр в браузере должен совпасть с HTML, поэтому это загрузка.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const listing = useQuery({
    queryKey: marketplaceKeys.listing(slug),
    queryFn: () => getListing(slug),
    initialData: loaded?.listing ?? undefined,
    initialDataUpdatedAt: loaded?.loadedAt,
    staleTime: loaded?.listing ? 60_000 : 0,
  });
  if (listing.isLoading || (!loaded?.listing && !hydrated))
    return (
      <CommunityShell>
        <LoadingPanel />
      </CommunityShell>
    );
  if (listing.error)
    return (
      <CommunityShell>
        <ErrorPanel message={listing.error.message} />
      </CommunityShell>
    );
  if (!listing.data)
    return (
      <CommunityShell>
        <section className="community-section status-page">
          <div>
            <h1>Объявление не найдено</h1>
            <p>Возможно, его сняли с публикации или адрес изменился.</p>
            <Link to="/marketplace" className="community-button">
              Открыть маркетплейс
            </Link>
          </div>
          <InteractiveItem scene="block-chest" name="Сундук" className="status-item">
            <img src="/images/models/block-chest-480.webp" alt="" width={480} height={480} />
          </InteractiveItem>
        </section>
      </CommunityShell>
    );
  return <ListingDetail item={listing.data} />;
}

const COVER_SIZES = "(max-width: 820px) calc(100vw - 32px), 580px";

function ListingDetail({ item }: { item: MarketplaceListing }) {
  const showcase = item.listing_source === "agency" ? getShowcase(item.slug) : undefined;
  const palette = useListingPalette(item);
  const figure = useListingItem(item, COVER_SIZES);
  const gallery = item.image_url ? [] : (item.marketplace_listing_images?.slice(1) ?? []);
  return (
    <CommunityShell>
      <section className="community-section">
        <Link to="/marketplace" className="back-link">
          <ChevronLeft aria-hidden="true" />
          Маркетплейс
        </Link>
        <article className="listing-detail" style={palette.style}>
          <div className="listing-gallery">
            <div className="listing-cover-box">
              <ListingArtwork
                listing={item}
                item={figure}
                className={showcase ? "listing-cover" : "listing-cover listing-cover-uploaded"}
                priority
                sizes={COVER_SIZES}
                onLoad={palette.onArtworkLoad}
              />
              <ItemControl item={figure} name={item.title} />
            </div>
            {gallery.map((image) =>
              image.signed_url ? (
                <img
                  key={image.id}
                  src={image.signed_url}
                  alt={image.alt_text ?? item.title}
                  width={1200}
                  height={800}
                  loading="lazy"
                />
              ) : null,
            )}
          </div>
          <div className="listing-copy">
            <div className="listing-card-kicker">
              <span>{item.marketplace_categories?.name}</span>
              {item.status === "published" ? null : <StatusBadge status={item.status} />}
            </div>
            <h1>{item.title}</h1>
            <p className="listing-lead">{item.short_description}</p>
            <strong className="listing-price">{getListingPrice(item).label}</strong>
            {showcase ? (
              <Link to={showcase.service} className="listing-service">
                {showcase.service === "/services" ? "Все услуги NCEA" : "Об услуге и как заказать"}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ) : null}
            {item.description && item.description !== item.short_description ? (
              <p className="listing-description">{item.description}</p>
            ) : null}
            <dl>
              <div>
                <dt>Продавец</dt>
                <dd>
                  {item.listing_source === "agency"
                    ? "Агентство NCEA"
                    : (item.profiles?.username ?? "Участник NCEA")}
                </dd>
              </div>
              <div>
                <dt>Создано</dt>
                <dd>{formatListingDate(item.created_at)}</dd>
              </div>
              {item.minecraft_version ? (
                <div>
                  <dt>Версия Minecraft</dt>
                  <dd>{item.minecraft_version}</dd>
                </div>
              ) : null}
              {item.platform ? (
                <div>
                  <dt>Платформа</dt>
                  <dd>{item.platform}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </article>
        <ListingOwnerActions listing={item} />
      </section>
    </CommunityShell>
  );
}
