import type { MarketplaceListing } from "../community/types";
import type { SceneId } from "../interactive/scenes";
import type { CardPalette } from "./palette";

/**
 * Витрина агентства: обложки и закреплённый порядок карточек.
 *
 * Группа 1 (FIRST) всегда идёт перед группой 2 (SECOND), а обе они перед остальными
 * предложениями агентства. Порядок внутри группы равен порядку строк в списке.
 *
 * Запись без `listing` относится к объявлению, которое уже есть в Supabase: из каталога
 * берутся только обложка и место в выдаче. Запись с `listing` выводится из каталога, пока
 * объявления с таким же slug нет в базе; после его создания в админке приоритет у базы.
 */
type Category = { id: number; slug: string; name: string };

const PLUGINS: Category = { id: 8, slug: "plugins", name: "Плагины" };
const DEVELOPMENT: Category = { id: 2, slug: "development", name: "Разработка" };
const DESIGN: Category = { id: 3, slug: "design", name: "Дизайн" };
const CONTENT: Category = { id: 4, slug: "content", name: "Контент" };
const SERVER: Category = { id: 5, slug: "server-services", name: "Серверные услуги" };
const BUNDLES: Category = { id: 6, slug: "plugin-bundles", name: "Сборки плагинов" };

export type ServicePath =
  | "/plugins"
  | "/modpacks"
  | "/server-setup"
  | "/websites"
  | "/maps"
  | "/design"
  | "/services";

interface ShowcaseEntry {
  slug: string;
  /** Имя файла в /images/marketplace без суффикса ширины; хеш меняется вместе с картинкой. */
  art: string;
  /** Предмет на обложке, который можно вращать, и слои этой обложки без него. */
  item?: { scene: SceneId; underlay: string; overlay?: string };
  /** Цвета карточки, посчитанные по этой обложке функцией `paletteFromPixels`. */
  palette: CardPalette;
  /** Надпись на обложке для alt-текста. */
  alt: string;
  service: ServicePath;
  listing?: {
    title: string;
    category: Category;
    summary: string;
    version?: string;
  };
}

const FIRST: ShowcaseEntry[] = [
  {
    slug: "plugin-development-1a2b3c03",
    art: "plugin-development.19ec1ec4",
    item: { scene: "robot", underlay: "plugin-development-back.f95495c6" },
    palette: { surface: "oklch(0.300 0.053 50)", accent: "oklch(0.830 0.115 54)" },
    alt: "Плагин на Java: обложка услуги с роботом из блоков",
    service: "/plugins",
  },
  {
    slug: "custom-spawn-build-1a2b3c06",
    art: "custom-build.6c880bc5",
    item: { scene: "buildorder", underlay: "custom-build-back.2e554d83" },
    palette: { surface: "oklch(0.300 0.056 50)", accent: "oklch(0.830 0.115 46)" },
    alt: "Постройка на заказ: обложка услуги с блочной постройкой",
    service: "/maps",
  },
  {
    slug: "turnkey-server-bundle",
    art: "turnkey-server-bundle.b07cb8ca",
    item: { scene: "backpack", underlay: "turnkey-server-bundle-back.f1303604" },
    palette: { surface: "oklch(0.300 0.084 265)", accent: "oklch(0.830 0.115 267)" },
    alt: "Сборка под ключ: обложка услуги с рюкзаком из блоков",
    service: "/server-setup",
    listing: {
      title: "Сборка под ключ",
      category: SERVER,
      summary: "Сборка Minecraft-сервера под ключ от команды NCEA.",
    },
  },
  {
    slug: "turnkey-website",
    art: "turnkey-website.ab782c21",
    item: { scene: "website", underlay: "turnkey-website-back.7741ee72" },
    palette: { surface: "oklch(0.300 0.065 48)", accent: "oklch(0.830 0.115 48)" },
    alt: "Сайт под ключ: обложка услуги с монитором из блоков",
    service: "/websites",
    listing: {
      title: "Сайт под ключ",
      category: DEVELOPMENT,
      summary: "Сайт для Minecraft-проекта под ключ от команды NCEA.",
    },
  },
  {
    slug: "mod-development",
    art: "mod-development.e6c9e560",
    item: { scene: "robot", underlay: "mod-development-back.0cd47913" },
    palette: { surface: "oklch(0.300 0.054 50)", accent: "oklch(0.830 0.115 53)" },
    alt: "Мод на Java: обложка услуги с роботом из блоков",
    service: "/modpacks",
    listing: {
      title: "Разработка мода",
      category: DEVELOPMENT,
      summary: "Разработка мода для Minecraft на Java.",
    },
  },
  {
    slug: "turnkey-design",
    art: "turnkey-design.ba3998fe",
    item: { scene: "brushes", underlay: "turnkey-design-back.66a2904d" },
    palette: { surface: "oklch(0.300 0.083 264)", accent: "oklch(0.830 0.115 262)" },
    alt: "Дизайн под ключ: обложка услуги с кистями из блоков",
    service: "/design",
    listing: {
      title: "Дизайн под ключ",
      category: DESIGN,
      summary: "Дизайн для Minecraft-проекта под ключ от команды NCEA.",
    },
  },
  {
    slug: "custom-bot",
    art: "custom-bot.158fe321",
    item: { scene: "bot", underlay: "custom-bot-back.e7d4ff05" },
    palette: { surface: "oklch(0.300 0.072 141)", accent: "oklch(0.830 0.110 150)" },
    alt: "Бот на заказ: обложка услуги с зелёным роботом из блоков",
    service: "/services",
    listing: {
      title: "Бот на заказ",
      category: DEVELOPMENT,
      summary: "Разработка бота на заказ под задачу вашего проекта.",
    },
  },
  {
    slug: "turnkey-forum",
    art: "turnkey-forum.6c26aee8",
    item: { scene: "forum", underlay: "turnkey-forum-back.71d883c5" },
    palette: { surface: "oklch(0.300 0.072 136)", accent: "oklch(0.830 0.106 163)" },
    alt: "Форум под ключ: обложка услуги с зелёным монитором из блоков",
    service: "/websites",
    listing: {
      title: "Форум под ключ",
      category: DEVELOPMENT,
      summary: "Форум для Minecraft-проекта под ключ от команды NCEA.",
    },
  },
  {
    slug: "custom-landscape",
    art: "custom-landscape.2561c675",
    item: { scene: "landscape", underlay: "custom-landscape-back.a80ede02" },
    palette: { surface: "oklch(0.300 0.071 138)", accent: "oklch(0.830 0.115 137)" },
    alt: "Ландшафт на заказ: обложка услуги с блоками земли и травы",
    service: "/maps",
    listing: {
      title: "Ландшафт на заказ",
      category: CONTENT,
      summary: "Создание ландшафта для Minecraft на заказ.",
    },
  },
  {
    slug: "server-installation",
    art: "server-installation.0ef4dafb",
    item: { scene: "server", underlay: "server-installation-back.65c353ec" },
    palette: { surface: "oklch(0.300 0.085 323)", accent: "oklch(0.830 0.115 324)" },
    alt: "Установка сервера: обложка услуги с компьютером из блоков",
    service: "/server-setup",
    listing: {
      title: "Установка сервера",
      category: SERVER,
      summary: "Установка Minecraft-сервера командой NCEA.",
    },
  },
  {
    slug: "plugin-translation",
    art: "plugin-translation.015f2c16",
    item: { scene: "translate", underlay: "plugin-translation-back.04356c4e" },
    palette: { surface: "oklch(0.300 0.071 260)", accent: "oklch(0.830 0.115 260)" },
    alt: "Перевод плагина: обложка услуги с вывеской Translate",
    service: "/plugins",
    listing: {
      title: "Перевод плагина",
      category: PLUGINS,
      summary: "Перевод плагина для вашего Minecraft-сервера.",
    },
  },
  {
    slug: "vds-vps-guide",
    art: "vds-vps-guide.57ba5ede",
    item: { scene: "phone", underlay: "vds-vps-guide-back.ccc59016" },
    palette: { surface: "oklch(0.300 0.085 328)", accent: "oklch(0.830 0.115 325)" },
    alt: "Инструкция VDS и VPS: обложка с планшетом из блоков",
    service: "/server-setup",
    listing: {
      title: "Инструкция VDS/VPS",
      category: SERVER,
      summary: "Инструкция по VDS и VPS для Minecraft-сервера.",
    },
  },
  {
    slug: "copywriting",
    art: "copywriting.b37bd186",
    item: { scene: "keyboard", underlay: "copywriting-back.a9828f99" },
    palette: { surface: "oklch(0.300 0.085 325)", accent: "oklch(0.830 0.115 328)" },
    alt: "Копирайтинг для вас: обложка услуги с клавиатурой из блоков",
    service: "/services",
    listing: {
      title: "Копирайтинг",
      category: CONTENT,
      summary: "Тексты для вашего Minecraft-проекта.",
    },
  },
  {
    slug: "targeted-advertising",
    art: "targeted-advertising.b264498b",
    item: { scene: "board", underlay: "targeted-advertising-back.547b1943" },
    palette: { surface: "oklch(0.300 0.074 12)", accent: "oklch(0.830 0.115 14)" },
    alt: "Таргет, реклама: обложка услуги с доской объявлений из блоков",
    service: "/services",
    listing: {
      title: "Таргетированная реклама",
      category: CONTENT,
      summary: "Таргетированная реклама для вашего проекта.",
    },
  },
  {
    slug: "bestkassa",
    art: "bestkassa.9ec1e505",
    item: {
      scene: "kassa",
      underlay: "bestkassa-back.e3e3e2a4",
      overlay: "bestkassa-text.f697598b",
    },
    palette: { surface: "oklch(0.220 0.025 59)", accent: "oklch(0.830 0.056 62)" },
    alt: "BestKassa, оплата доната в игре: обложка с кассовым аппаратом",
    service: "/plugins",
    listing: {
      title: "BestKassa",
      category: PLUGINS,
      summary: "Плагин BestKassa: оплата доната в игре.",
    },
  },
  {
    slug: "bestairchest",
    art: "bestairchest.03151384",
    item: {
      scene: "airchest",
      underlay: "bestairchest-back.044a4300",
      overlay: "bestairchest-text.5ce31aff",
    },
    palette: { surface: "oklch(0.220 0.033 64)", accent: "oklch(0.830 0.061 65)" },
    alt: "BestAirChest, мистики: обложка с сундуками Minecraft",
    service: "/plugins",
    listing: {
      title: "BestAirChest",
      category: PLUGINS,
      summary: "Плагин BestAirChest: мистики для Minecraft-сервера.",
    },
  },
  {
    slug: "bestalchemist",
    art: "bestalchemist.794df26f",
    item: {
      scene: "alchemist",
      underlay: "bestalchemist-back.3ec2a9fc",
      overlay: "bestalchemist-text.21d039fe",
    },
    palette: { surface: "oklch(0.220 0.036 59)", accent: "oklch(0.830 0.088 62)" },
    alt: "BestAlchemist, плагин на алхимика: обложка с колбой из блоков",
    service: "/plugins",
    listing: {
      title: "BestAlchemist",
      category: PLUGINS,
      summary: "Плагин на алхимика для Minecraft-сервера.",
    },
  },
  {
    slug: "bestgift",
    art: "bestgift.daef5092",
    item: { scene: "gift", underlay: "bestgift-back.ef9aab0a", overlay: "bestgift-text.a346b0a6" },
    palette: { surface: "oklch(0.220 0.045 54)", accent: "oklch(0.830 0.106 37)" },
    alt: "BestGift, подарки: обложка с подарочной коробкой из блоков",
    service: "/plugins",
    listing: {
      title: "BestGift",
      category: PLUGINS,
      summary: "Плагин BestGift: подарки на Minecraft-сервере.",
    },
  },
  {
    slug: "beststacker",
    art: "beststacker.2b7db7ad",
    item: {
      scene: "stacker",
      underlay: "beststacker-back.2aca9fb1",
      overlay: "beststacker-text.41a90ae8",
    },
    palette: { surface: "oklch(0.220 0.031 61)", accent: "oklch(0.830 0.054 64)" },
    alt: "BestStacker, плагин на стакера: обложка с коробками из блоков",
    service: "/plugins",
    listing: {
      title: "BestStacker",
      category: PLUGINS,
      summary: "Плагин на стакера для Minecraft-сервера.",
    },
  },
];

const SECOND: ShowcaseEntry[] = [
  {
    slug: "funtime-plugin-bundle-2b3c4d01",
    art: "funtime.2f43ef33",
    palette: { surface: "oklch(0.300 0.071 271)", accent: "oklch(0.830 0.104 267)" },
    alt: "Сборка FunTime: логотип на фоне зимнего спавна",
    service: "/server-setup",
  },
  {
    slug: "premium-anarchy-v2",
    art: "premium-anarchy-v2.ebd049f8",
    palette: { surface: "oklch(0.300 0.039 250)", accent: "oklch(0.830 0.091 276)" },
    alt: "Premium Anarchy V2 1.16.5: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "Premium Anarchy V2",
      category: BUNDLES,
      summary: "Сборка анархии Premium Anarchy V2 для Minecraft 1.16.5.",
      version: "1.16.5",
    },
  },
  {
    slug: "v4-ultimate-anarchy",
    art: "v4-ultimate-anarchy.504d0f03",
    palette: { surface: "oklch(0.292 0.060 294)", accent: "oklch(0.830 0.090 284)" },
    alt: "V4 Ultimate Anarchy 1.21.4: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "V4 Ultimate Anarchy",
      category: BUNDLES,
      summary: "Сборка анархии V4 Ultimate для Minecraft 1.21.4.",
      version: "1.21.4",
    },
  },
  {
    slug: "vanilla-plus-v2",
    art: "vanilla-plus-v2.0f524888",
    palette: { surface: "oklch(0.300 0.043 53)", accent: "oklch(0.830 0.115 125)" },
    alt: "Vanilla+ V2, выживание 1.21.11: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "Vanilla+ V2",
      category: BUNDLES,
      summary: "Сборка для выживания Vanilla+ V2 для Minecraft 1.21.11.",
      version: "1.21.11",
    },
  },
  {
    slug: "vanilla-plus",
    art: "vanilla-plus.4a8b45c7",
    palette: { surface: "oklch(0.300 0.041 53)", accent: "oklch(0.830 0.115 126)" },
    alt: "Vanilla+, выживание 1.21.4: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "Vanilla+",
      category: BUNDLES,
      summary: "Сборка для выживания Vanilla+ для Minecraft 1.21.4.",
      version: "1.21.4",
    },
  },
  {
    slug: "oneblock",
    art: "oneblock.11242e2b",
    palette: { surface: "oklch(0.300 0.067 141)", accent: "oklch(0.830 0.074 245)" },
    alt: "OneBlock 1.20.1: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "OneBlock",
      category: BUNDLES,
      summary: "Сборка OneBlock для Minecraft 1.20.1.",
      version: "1.20.1",
    },
  },
  {
    slug: "anarchy-tntland-1-12-2",
    art: "anarchy-tntland-1-12-2.dd60fc48",
    palette: { surface: "oklch(0.220 0.029 138)", accent: "oklch(0.830 0.064 246)" },
    alt: "Anarchy TNTLand 1.12.2: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "Anarchy TNTLand 1.12.2",
      category: BUNDLES,
      summary: "Сборка анархии TNTLand для Minecraft 1.12.2.",
      version: "1.12.2",
    },
  },
  {
    slug: "anarchy-tntland-1-16-5",
    art: "anarchy-tntland-1-16-5.68a33679",
    palette: { surface: "oklch(0.225 0.045 248)", accent: "oklch(0.830 0.059 248)" },
    alt: "Anarchy TNTLand 1.16.5: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "Anarchy TNTLand 1.16.5",
      category: BUNDLES,
      summary: "Сборка анархии TNTLand для Minecraft 1.16.5.",
      version: "1.16.5",
    },
  },
  {
    slug: "blazeanarchy",
    art: "blazeanarchy.280249fe",
    palette: { surface: "oklch(0.220 0.029 238)", accent: "oklch(0.830 0.065 197)" },
    alt: "BlazeAnarchy 1.19.4: логотип сборки NCEA",
    service: "/server-setup",
    listing: {
      title: "BlazeAnarchy",
      category: BUNDLES,
      summary: "Сборка анархии BlazeAnarchy для Minecraft 1.19.4.",
      version: "1.19.4",
    },
  },
  {
    slug: "proxy-default",
    art: "proxy-default.f41abd6d",
    palette: { surface: "oklch(0.220 0.036 260)", accent: "oklch(0.830 0.071 208)" },
    alt: "Proxy Default, защити свой сервер: логотип NCEA",
    service: "/server-setup",
    listing: {
      title: "Proxy Default",
      category: SERVER,
      summary: "Proxy Default: защита вашего Minecraft-сервера.",
    },
  },
  {
    slug: "proxy-auth",
    art: "proxy-auth.7cd3a408",
    palette: { surface: "oklch(0.220 0.034 260)", accent: "oklch(0.830 0.073 211)" },
    alt: "Proxy Auth, защита и авторизация: логотип NCEA",
    service: "/server-setup",
    listing: {
      title: "Proxy Auth",
      category: SERVER,
      summary: "Proxy Auth: защита и авторизация для Minecraft-сервера.",
    },
  },
  {
    slug: "proxy-auth-2fa",
    art: "proxy-auth-2fa.06e632fb",
    palette: { surface: "oklch(0.220 0.035 260)", accent: "oklch(0.830 0.070 207)" },
    alt: "Proxy Auth 2FA, максимальная защита: логотип NCEA",
    service: "/server-setup",
    listing: {
      title: "Proxy Auth 2FA",
      category: SERVER,
      summary: "Proxy Auth 2FA: защита сервера и двухфакторная авторизация.",
    },
  },
  {
    slug: "ncea-cutter",
    art: "ncea-cutter.2a34da8e",
    palette: { surface: "oklch(0.300 0.069 136)", accent: "oklch(0.830 0.115 142)" },
    alt: "NCEA Cutter, будь самым богатым лесорубом: логотип на фоне леса",
    service: "/plugins",
    listing: {
      title: "NCEA Cutter",
      category: PLUGINS,
      summary: "NCEA Cutter: лесоруб для Minecraft-сервера.",
    },
  },
  {
    slug: "ncea-casino",
    art: "ncea-casino.d59b5095",
    palette: { surface: "oklch(0.300 0.070 56)", accent: "oklch(0.830 0.115 62)" },
    alt: "NCEA Casino, казино как из FunTime: логотип NCEA",
    service: "/plugins",
    listing: {
      title: "NCEA Casino",
      category: PLUGINS,
      summary: "NCEA Casino: внутриигровое казино как на FunTime.",
    },
  },
  {
    slug: "ncea-stpvp",
    art: "ncea-stpvp.ed82b13c",
    palette: { surface: "oklch(0.300 0.085 27)", accent: "oklch(0.830 0.115 27)" },
    alt: "NCEA StPvP, найди себе достойного противника: логотип NCEA",
    service: "/plugins",
    listing: {
      title: "NCEA StPvP",
      category: PLUGINS,
      summary: "NCEA StPvP: поиск противника для PvP на сервере.",
    },
  },
];

export interface Showcase extends ShowcaseEntry {
  tier: 1 | 2;
  /** Сквозная позиция: все карточки FIRST меньше любой карточки SECOND. */
  position: number;
}

export const SHOWCASE: Showcase[] = [
  ...FIRST.map((entry) => ({ ...entry, tier: 1 as const })),
  ...SECOND.map((entry) => ({ ...entry, tier: 2 as const })),
].map((entry, position) => ({ ...entry, position }));

const bySlug = new Map(SHOWCASE.map((entry) => [entry.slug, entry]));

export function getShowcase(slug: string | undefined) {
  return slug ? bySlug.get(slug) : undefined;
}

const ART_WIDTHS = [360, 560, 960] as const;

const imageSet = (path: string) => {
  const url = (width: number) => `${path}-${width}.webp`;
  return {
    src: url(560),
    large: url(960),
    srcSet: ART_WIDTHS.map((width) => `${url(width)} ${width}w`).join(", "),
  };
};
export const showcaseImage = (art: string) => imageSet(`/images/marketplace/${art}`);

/** Фон обложки без предмета и надпись, которая лежит поверх предмета. */
export const showcaseLayers = ({ underlay, overlay }: NonNullable<ShowcaseEntry["item"]>) => ({
  underlay: imageSet(`/images/models/covers/${underlay}`),
  overlay: overlay ? imageSet(`/images/models/covers/${overlay}`) : undefined,
});

const PUBLISHED_AT = "2026-12-24T00:00:00.000Z";

function toListing({ slug, listing }: ShowcaseEntry): MarketplaceListing | null {
  if (!listing) return null;
  return {
    id: `showcase:${slug}`,
    category_id: listing.category.id,
    seller_id: "",
    title: listing.title,
    slug,
    short_description: listing.summary,
    description: "Состав работы, сроки и стоимость уточняйте у менеджера NCEA.",
    price_amount: null,
    price_text: "Цена скоро будет добавлена",
    image_url: null,
    currency_code: "RUB",
    minecraft_version: listing.version ?? null,
    platform: null,
    status: "published",
    listing_source: "agency",
    sort_order: null,
    submitted_at: null,
    published_at: PUBLISHED_AT,
    archived_at: null,
    deleted_at: null,
    deleted_by: null,
    deletion_reason: null,
    created_at: PUBLISHED_AT,
    updated_at: PUBLISHED_AT,
    effective_streak: 0,
    promotion_eligible: false,
    last_streak_renewed_at: null,
    profiles: { username: "NCEA", avatar_url: null },
    marketplace_categories: { name: listing.category.name, slug: listing.category.slug },
    marketplace_listing_images: [],
  };
}

const showcaseListings = SHOWCASE.map(toListing).filter((item) => item !== null);

export function getShowcaseListing(slug: string) {
  return showcaseListings.find((item) => item.slug === slug) ?? null;
}

/** Дополняет выдачу Supabase карточками витрины, не дублируя уже существующие slug. */
export function withShowcaseListings(
  listings: MarketplaceListing[],
  categoryId?: number,
  source: "all" | "agency" | "user" = "all",
) {
  if (source === "user") return listings;
  const known = new Set(listings.map((item) => item.slug));
  return [
    ...listings,
    ...showcaseListings.filter(
      (item) => !known.has(item.slug) && (!categoryId || item.category_id === categoryId),
    ),
  ];
}

export function filterListings(listings: MarketplaceListing[], query: string) {
  const words = query.toLocaleLowerCase("ru").split(/\s+/).filter(Boolean);
  if (!words.length) return listings;
  return listings.filter((item) => {
    const text = [
      item.title,
      item.short_description,
      item.marketplace_categories?.name,
      item.minecraft_version,
      item.platform,
    ]
      .join(" ")
      .toLocaleLowerCase("ru");
    return words.every((word) => text.includes(word));
  });
}
