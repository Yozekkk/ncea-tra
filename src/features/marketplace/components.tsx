import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Archive, Flame, ImagePlus, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/features/auth/AuthProvider";
import type { MarketplaceCategory, MarketplaceListing } from "@/features/community/types";
import { LoginPrompt } from "@/features/forum/components";
import {
  archiveListing,
  createListing,
  deleteListing,
  deleteListingImage,
  updateListing,
  uploadListingImages,
} from "./api";
import {
  type InteractiveItemApi,
  ItemControl,
  useInteractiveItem,
} from "@/features/interactive/InteractiveItem";
import { getShowcase, showcaseImage, showcaseLayers } from "./catalog";
import { categoryPalette, paletteFromImage, type CardPalette } from "./palette";
import { getListingPrice } from "./pricing";
import {
  listingSchema,
  MARKETPLACE_IMAGE_MAX_COUNT,
  validateMarketplaceImage,
  type ListingValues,
} from "./schemas";

export const marketplaceKeys = {
  all: ["marketplace"] as const,
  categories: ["marketplace", "categories"] as const,
  published: (category?: number, source: "all" | "agency" | "user" = "all") =>
    ["marketplace", "published", category ?? "all", source] as const,
  mine: (userId: string) => ["marketplace", "mine", userId] as const,
  listing: (slug: string) => ["marketplace", "listing", slug] as const,
};

/** Дата без времени в UTC, чтобы разметка сервера и браузера совпадала. */
export function formatListingDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(value),
  );
}

const CARD_SIZES =
  "(max-width: 640px) calc(50vw - 22px), (max-width: 920px) calc(33vw - 24px), 280px";

/** Подпись места, где у объявления ещё нет картинки. */
const NO_IMAGE = "Скоро будет добавлена картинка";

/** Цвета карточки: из каталога, из загруженной картинки или спокойные по категории. */
export function useListingPalette(listing: MarketplaceListing) {
  const uploaded = listing.image_url || listing.marketplace_listing_images?.[0]?.signed_url;
  const known = uploaded ? undefined : getShowcase(listing.slug)?.palette;
  const [measured, setMeasured] = useState<{ source: string; palette: CardPalette }>();
  const palette =
    known ??
    (measured && measured.source === uploaded ? measured.palette : undefined) ??
    categoryPalette(listing.marketplace_categories?.slug);
  return {
    style: { "--card-surface": palette.surface, "--card-accent": palette.accent } as CSSProperties,
    onArtworkLoad: (image: HTMLImageElement) => {
      if (known || !uploaded) return;
      const next = paletteFromImage(image);
      if (next) setMeasured({ source: uploaded, palette: next });
    },
  };
}

/** Живой предмет обложки. У загруженных картинок и чужих объявлений его нет. */
export function useListingItem(listing: MarketplaceListing, sizes = CARD_SIZES) {
  const uploaded = listing.image_url || listing.marketplace_listing_images?.[0]?.signed_url;
  const entry =
    !uploaded && listing.listing_source === "agency" ? getShowcase(listing.slug)?.item : undefined;
  return useInteractiveItem(entry?.scene, entry && { ...showcaseLayers(entry), sizes });
}

export function ListingArtwork({
  listing,
  item,
  className,
  priority = false,
  sizes = CARD_SIZES,
  onLoad,
}: {
  listing: MarketplaceListing;
  item?: InteractiveItemApi;
  className?: string;
  /** Обложка на первом экране: грузится сразу, а не лениво. */
  priority?: boolean;
  sizes?: string;
  onLoad?: (image: HTMLImageElement) => void;
}) {
  const cover = listing.marketplace_listing_images?.[0];
  const uploaded = listing.image_url || cover?.signed_url;
  // Картинка, загруженная через админку, важнее обложки из каталога.
  const showcase =
    !uploaded && listing.listing_source === "agency" ? getShowcase(listing.slug) : undefined;
  const artwork = showcase ? showcaseImage(showcase.art) : undefined;
  const source = uploaded || artwork?.src;
  // Чтобы прочитать цвета чужой картинки, нужен CORS. Без него показываем её как обычно.
  const [attempt, setAttempt] = useState<"cors" | "plain" | "failed">("cors");
  const image = useRef<HTMLImageElement>(null);
  const handleLoad = useRef(onLoad);
  handleLoad.current = onLoad;
  useEffect(() => {
    setAttempt("cors");
    // Картинка из HTML сервера могла загрузиться раньше, чем заработал React.
    if (image.current?.complete && image.current.naturalWidth) handleLoad.current?.(image.current);
  }, [source]);
  return (
    <div className={className}>
      {source && attempt !== "failed" ? (
        <span
          ref={item?.hostRef}
          className="item3d item3d-cover"
          data-enabled={item?.enabled || undefined}
        >
          <img
            key={attempt}
            draggable={item?.enabled ? false : undefined}
            ref={image}
            src={source}
            srcSet={artwork?.srcSet}
            sizes={artwork ? sizes : undefined}
            alt={showcase?.alt ?? cover?.alt_text ?? listing.title}
            width={560}
            height={560}
            crossOrigin={uploaded && attempt === "cors" ? "anonymous" : undefined}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onLoad={(event) => handleLoad.current?.(event.currentTarget)}
            onError={() => setAttempt(uploaded && attempt === "cors" ? "plain" : "failed")}
          />
        </span>
      ) : (
        <span className="listing-placeholder-copy">
          <ImagePlus aria-hidden="true" />
          {NO_IMAGE}
        </span>
      )}
    </div>
  );
}

export const LISTING_STATUS_LABELS: Record<MarketplaceListing["status"], string> = {
  draft: "Черновик",
  pending_review: "На проверке",
  published: "Опубликовано",
  archived: "В архиве",
};

export function StatusBadge({ status }: { status: MarketplaceListing["status"] }) {
  return (
    <span className={`listing-status listing-status-${status}`}>
      {LISTING_STATUS_LABELS[status]}
    </span>
  );
}

export function ListingCard({
  listing,
  ownerView = false,
  priority = false,
}: {
  listing: MarketplaceListing;
  ownerView?: boolean;
  priority?: boolean;
}) {
  const isAgency = listing.listing_source === "agency";
  const Title = ownerView ? "h2" : "h3";
  const palette = useListingPalette(listing);
  const item = useListingItem(listing);
  return (
    <div className="listing-item">
      <Link
        to="/marketplace/$slug"
        params={{ slug: listing.slug }}
        draggable={false}
        className={`listing-card ${isAgency ? "listing-card-agency" : "listing-card-user"}`}
        style={palette.style}
      >
        <ListingArtwork
          listing={listing}
          item={item}
          className="listing-media"
          priority={priority}
          onLoad={palette.onArtworkLoad}
        />
        <div className="listing-card-body">
          <div className="listing-card-kicker">
            <span>{listing.marketplace_categories?.name}</span>
            {listing.promotion_eligible ? (
              <span className="listing-promotion">
                <Flame aria-hidden="true" /> Серия {listing.effective_streak}
              </span>
            ) : null}
            {ownerView ? <StatusBadge status={listing.status} /> : null}
          </div>
          <Title>{listing.title}</Title>
          <p>{listing.short_description}</p>
          <span className="listing-seller">
            {isAgency
              ? "От агентства NCEA"
              : `${listing.profiles?.username ?? "Участник NCEA"}, ${formatListingDate(listing.created_at)}`}
          </span>
          <div className="listing-card-footer">
            <strong>{getListingPrice(listing).label}</strong>
            <span className="listing-card-action">Подробнее</span>
          </div>
        </div>
      </Link>
      <div className="listing-item-control">
        <ItemControl item={item} name={listing.title} />
      </div>
    </div>
  );
}

/** Столько карточек помещается в первый ряд на широком экране. */
const FIRST_ROW = 4;

export function ListingGrid({
  listings,
  ownerView = false,
  emptyMessage = "Здесь появятся предложения после публикации.",
}: {
  listings: MarketplaceListing[];
  ownerView?: boolean;
  emptyMessage?: string;
}) {
  if (!listings.length)
    return (
      <div className="community-state">
        <strong>Объявлений нет</strong>
        <span>{ownerView ? "Создайте первый черновик." : emptyMessage}</span>
      </div>
    );
  return (
    <div className="listing-grid">
      {listings.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          ownerView={ownerView}
          priority={index < FIRST_ROW}
        />
      ))}
    </div>
  );
}

export function MarketplaceCreatePrompt() {
  const auth = useAuth();
  const label = (
    <>
      <Plus aria-hidden="true" />
      Добавить товар
    </>
  );
  return auth.user ? (
    <Link to="/marketplace/new" className="community-button">
      {label}
    </Link>
  ) : (
    <Link to="/login" search={{ redirect: "/marketplace/new" }} className="community-button">
      {label}
    </Link>
  );
}

function ImagePicker({
  currentCount,
  onFiles,
}: {
  currentCount: number;
  onFiles: (files: File[]) => void;
}) {
  const [error, setError] = useState("");
  return (
    <div className="form-field">
      <Label htmlFor="listing-images">Изображения</Label>
      <label className="image-picker" htmlFor="listing-images">
        <ImagePlus />
        <span>JPEG, PNG, WebP или AVIF · до 10 МБ · максимум 6</span>
      </label>
      <Input
        id="listing-images"
        name="listing-images"
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          const issue =
            currentCount + files.length > MARKETPLACE_IMAGE_MAX_COUNT
              ? `Можно загрузить не более ${MARKETPLACE_IMAGE_MAX_COUNT} изображений`
              : files.map(validateMarketplaceImage).find(Boolean);
          setError(issue ?? "");
          if (!issue) onFiles(files);
        }}
      />
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
}

export function ListingForm({
  categories,
  listing,
}: {
  categories: MarketplaceCategory[];
  listing?: MarketplaceListing;
}) {
  const auth = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );
  useEffect(
    () => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)),
    [previews],
  );
  const form = useForm<ListingValues>({
    resolver: zodResolver(listingSchema),
    mode: "onBlur",
    defaultValues: {
      categoryId: listing?.category_id ?? categories[0]?.id,
      title: listing?.title ?? "",
      shortDescription: listing?.short_description ?? "",
      description: listing?.description ?? "",
      priceAmount: listing?.price_amount ?? null,
      currencyCode: (listing?.currency_code as "EUR" | "USD" | "RUB") ?? "EUR",
      minecraftVersion: listing?.minecraft_version ?? "",
      platform: listing?.platform ?? "",
    },
  });
  const mutation = useMutation({
    mutationFn: async ({ values, submit }: { values: ListingValues; submit: boolean }) => {
      let saved = listing
        ? await updateListing(listing.id, values, false)
        : await createListing(values, false);
      if (files.length)
        await uploadListingImages(
          auth.user!.id,
          saved.id,
          files,
          listing?.marketplace_listing_images?.length ?? 0,
        );
      if (submit) saved = await updateListing(saved.id, values, true);
      return saved;
    },
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      await navigate({ to: "/marketplace/$slug", params: { slug: saved.slug } });
    },
  });
  useEffect(() => {
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (!form.formState.isDirty || mutation.isPending) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [form.formState.isDirty, mutation.isPending]);
  if (!auth.user)
    return (
      <LoginPrompt
        action={listing ? "изменить объявление" : "создать объявление"}
        redirect={listing ? `/marketplace/${listing.slug}/edit` : "/marketplace/new"}
      />
    );
  return (
    <form
      className="listing-form"
      onSubmit={form.handleSubmit((values) => mutation.mutate({ values, submit: false }))}
    >
      <div className="form-field">
        <Label htmlFor="listing-category">Категория</Label>
        <Select
          value={String(form.watch("categoryId") ?? "")}
          onValueChange={(value) =>
            form.setValue("categoryId", Number(value), { shouldValidate: true })
          }
        >
          <SelectTrigger id="listing-category" aria-label="Категория">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="form-field">
        <Label htmlFor="listing-title">Название</Label>
        <Input id="listing-title" autoComplete="off" maxLength={180} {...form.register("title")} />
        <span className="field-help">{form.watch("title").length}/180</span>
        {form.formState.errors.title ? (
          <p className="field-error" role="alert">
            {form.formState.errors.title.message}
          </p>
        ) : null}
      </div>
      <div className="form-field">
        <Label htmlFor="listing-short-description">Краткое описание</Label>
        <Textarea
          id="listing-short-description"
          autoComplete="off"
          rows={3}
          maxLength={280}
          {...form.register("shortDescription")}
        />
        <span className="field-help">{form.watch("shortDescription").length}/280</span>
        {form.formState.errors.shortDescription ? (
          <p className="field-error" role="alert">
            {form.formState.errors.shortDescription.message}
          </p>
        ) : null}
      </div>
      <div className="form-field">
        <Label htmlFor="listing-description">Полное описание</Label>
        <Textarea
          id="listing-description"
          autoComplete="off"
          rows={9}
          maxLength={20000}
          {...form.register("description")}
        />
        <span className="field-help">{form.watch("description").length}/20 000</span>
        {form.formState.errors.description ? (
          <p className="field-error" role="alert">
            {form.formState.errors.description.message}
          </p>
        ) : null}
      </div>
      <div className="price-fields listing-metadata-fields">
        <div className="form-field">
          <Label htmlFor="minecraft-version">Версия Minecraft</Label>
          <Input
            id="minecraft-version"
            autoComplete="off"
            maxLength={40}
            placeholder="Например, 1.21.4…"
            {...form.register("minecraftVersion")}
          />
        </div>
        <div className="form-field">
          <Label htmlFor="listing-platform">Ядро / платформа</Label>
          <Input
            id="listing-platform"
            autoComplete="off"
            maxLength={40}
            list="marketplace-platforms"
            placeholder="Paper, Fabric, Forge…"
            {...form.register("platform")}
          />
          <datalist id="marketplace-platforms">
            {["Paper", "Purpur", "Spigot", "Fabric", "Forge", "NeoForge", "Velocity"].map(
              (platform) => (
                <option value={platform} key={platform} />
              ),
            )}
          </datalist>
        </div>
      </div>
      <div className="price-fields">
        <div className="form-field">
          <Label htmlFor="listing-price">Цена</Label>
          <Input
            id="listing-price"
            autoComplete="off"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="По запросу…"
            {...form.register("priceAmount", {
              setValueAs: (value) => (value === "" ? null : Number(value)),
            })}
          />
        </div>
        <div className="form-field">
          <Label htmlFor="listing-currency">Валюта</Label>
          <Select
            value={form.watch("currencyCode")}
            onValueChange={(value) =>
              form.setValue("currencyCode", value as ListingValues["currencyCode"])
            }
          >
            <SelectTrigger id="listing-currency" aria-label="Валюта">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["EUR", "USD", "RUB"].map((currency) => (
                <SelectItem value={currency} key={currency}>
                  {currency}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <ImagePicker
        currentCount={listing?.marketplace_listing_images?.length ?? 0}
        onFiles={setFiles}
      />
      {previews.length ? (
        <div className="image-preview-grid">
          {previews.map(({ file, url }) => (
            <img key={url} src={url} alt={`Предпросмотр ${file.name}`} width={320} height={180} />
          ))}
        </div>
      ) : null}
      {mutation.error ? (
        <p className="form-error-summary" role="alert">
          {mutation.error.message}
        </p>
      ) : null}
      <div className="community-actions">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending
            ? "Сохранение…"
            : listing
              ? "Сохранить как черновик"
              : "Создать черновик"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={form.handleSubmit((values) => mutation.mutate({ values, submit: true }))}
        >
          <Send />
          Отправить на проверку
        </Button>
        <Link
          to={listing ? "/marketplace/$slug" : "/marketplace/my"}
          params={listing ? { slug: listing.slug } : (undefined as never)}
          className="community-button-secondary"
        >
          Отмена
        </Link>
      </div>
      {listing?.status === "published" ? (
        <p className="field-help">
          После изменения объявление вернётся в черновики для повторной проверки.
        </p>
      ) : null}
    </form>
  );
}

export function ListingOwnerActions({ listing }: { listing: MarketplaceListing }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const archive = useMutation({
    mutationFn: () => archiveListing(listing.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: marketplaceKeys.all }),
  });
  const remove = useMutation({
    mutationFn: () => deleteListing(listing),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      await navigate({ to: "/marketplace/my" });
    },
  });
  if (auth.user?.id !== listing.seller_id) return null;
  return (
    <div className="owner-panel">
      <div>
        <strong>Управление объявлением</strong>
        <p>
          {listing.status === "published"
            ? "Изменение вернёт товар в черновик или отправит его на повторную проверку."
            : listing.status === "pending_review"
              ? "Товар ожидает решения администратора. Вы можете вернуть его в черновик."
              : "Черновики и архив видны только вам и администраторам."}
        </p>
      </div>
      <div className="community-actions">
        <Link
          to="/marketplace/$slug/edit"
          params={{ slug: listing.slug }}
          className="community-button-secondary"
        >
          <Pencil />
          Изменить
        </Link>
        {listing.status !== "archived" ? (
          <Button variant="outline" onClick={() => archive.mutate()}>
            <Archive />В архив
          </Button>
        ) : null}
        {listing.status !== "published" ? (
          <Button
            variant="destructive"
            onClick={() => window.confirm("Переместить объявление в корзину?") && remove.mutate()}
          >
            <Trash2 />
            Удалить
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function ListingImageManager({ listing }: { listing: MarketplaceListing }) {
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: deleteListingImage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: marketplaceKeys.all }),
  });
  if (!listing.marketplace_listing_images?.length || listing.status === "published") return null;
  return (
    <div className="listing-image-manager">
      {listing.marketplace_listing_images.map((image) => (
        <div key={image.id}>
          {image.signed_url ? (
            <img
              src={image.signed_url}
              alt={image.alt_text ?? ""}
              width={640}
              height={480}
              loading="lazy"
            />
          ) : null}
          <Button
            variant="destructive"
            size="icon"
            aria-label="Удалить изображение"
            onClick={() => remove.mutate(image)}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
    </div>
  );
}
