import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { CommunityShell, ErrorPanel, LoadingPanel } from "@/features/community/CommunityShell";
import { getListing } from "@/features/marketplace/api";
import { getShowcase, showcaseImage } from "@/features/marketplace/catalog";
import {
  formatListingDate,
  formatListingPrice,
  ListingArtwork,
  ListingOwnerActions,
  marketplaceKeys,
  StatusBadge,
} from "@/features/marketplace/components";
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
                offer:
                  listing.price_amount === null
                    ? undefined
                    : { price: listing.price_amount, currency: listing.currency_code },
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
  const listing = useQuery({
    queryKey: marketplaceKeys.listing(slug),
    queryFn: () => getListing(slug),
    initialData: loaded?.listing ?? undefined,
    initialDataUpdatedAt: loaded?.loadedAt,
    staleTime: loaded?.listing ? 60_000 : 0,
  });
  if (listing.isLoading)
    return (
      <CommunityShell>
        <LoadingPanel />
      </CommunityShell>
    );
  if (listing.error || !listing.data)
    return (
      <CommunityShell>
        <ErrorPanel message={listing.error?.message ?? "Объявление не найдено"} />
      </CommunityShell>
    );
  const item = listing.data;
  const showcase = item.listing_source === "agency" ? getShowcase(item.slug) : undefined;
  return (
    <CommunityShell>
      <section className="community-section">
        <Link to="/marketplace" className="back-link">
          <ChevronLeft />
          Маркетплейс
        </Link>
        <article className="listing-detail">
          <div className="listing-gallery">
            {item.image_url || (showcase && !item.marketplace_listing_images?.length) ? (
              <ListingArtwork
                listing={item}
                className={showcase ? "listing-cover" : "listing-placeholder"}
                priority
                sizes="(max-width: 820px) calc(100vw - 30px), 680px"
              />
            ) : item.marketplace_listing_images?.length ? (
              item.marketplace_listing_images.map((image) =>
                image.signed_url ? (
                  <img
                    key={image.id}
                    src={image.signed_url}
                    alt={image.alt_text ?? item.title}
                    width={1200}
                    height={800}
                  />
                ) : null,
              )
            ) : (
              <div className="listing-placeholder">Скоро будет добавлена картинка</div>
            )}
          </div>
          <div className="listing-copy">
            <div className="listing-card-kicker">
              <span>{item.marketplace_categories?.name}</span>
              {item.listing_source === "agency" ? (
                <span className="listing-agency-badge">От агентства</span>
              ) : null}
              <StatusBadge status={item.status} />
            </div>
            <h1>{item.title}</h1>
            <strong className="listing-price">
              {formatListingPrice(item.price_amount, item.currency_code, item.price_text)}
            </strong>
            <p className="listing-lead">{item.short_description}</p>
            <p className="user-content">{item.description}</p>
            <dl>
              <div>
                <dt>Продавец</dt>
                <dd>{item.profiles?.username ?? "Участник NCEA"}</dd>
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
            {showcase ? (
              <Link to={showcase.service} className="community-button-secondary listing-service">
                {showcase.service === "/services" ? "Все услуги NCEA" : "Об услуге и как заказать"}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </article>
        <ListingOwnerActions listing={item} />
      </section>
    </CommunityShell>
  );
}
