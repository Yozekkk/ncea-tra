import type { MarketplaceListing } from "../community/types";

/**
 * Цены карточек NCEA в рублях. Расчёт, источники и обоснование: docs/MARKET_RESEARCH.md.
 *
 * `from` означает стартовую цену работы на заказ. `null` означает, что подтверждённых рыночных
 * предложений не хватило и стоимость называет менеджер.
 *
 * Цена, указанная у объявления в базе, всегда важнее этой таблицы.
 */
interface AgencyPrice {
  amount: number;
  from?: boolean;
}

const from = (amount: number): AgencyPrice => ({ amount, from: true });
const fixed = (amount: number): AgencyPrice => ({ amount });

export const AGENCY_PRICES: Readonly<Record<string, AgencyPrice | null>> = {
  // Работы на заказ
  "plugin-development-1a2b3c03": from(600),
  "mod-development": from(600),
  "custom-spawn-build-1a2b3c06": from(650),
  "turnkey-server-bundle": from(1700),
  "minecraft-server-creation-1a2b3c01": from(1700),
  "turnkey-website": from(2200),
  "turnkey-design": from(500),
  "community-design-1a2b3c04": from(500),
  "custom-bot": from(570),
  "server-installation": from(220),
  "turnkey-forum": null,
  "custom-landscape": null,
  "plugin-translation": null,
  "vds-vps-guide": null,
  copywriting: null,
  "targeted-advertising": null,
  "project-recreation-1a2b3c02": null,
  "promo-video-1a2b3c05": null,
  "configuration-training-1a2b3c07": null,
  "autodonation-setup-1a2b3c08": null,

  // Готовые плагины и прокси
  bestairchest: fixed(520),
  bestalchemist: fixed(250),
  bestgift: fixed(250),
  beststacker: fixed(250),
  "ncea-cutter": fixed(170),
  "ncea-casino": fixed(250),
  "ncea-stpvp": fixed(190),
  "proxy-default": fixed(690),
  "proxy-auth": fixed(850),
  "proxy-auth-2fa": fixed(1050),
  bestkassa: null,

  // Готовые сборки
  "funtime-plugin-bundle-2b3c4d01": fixed(2000),
  "premium-anarchy-v2": fixed(1100),
  "v4-ultimate-anarchy": fixed(2400),
  "anarchy-tntland-1-12-2": fixed(250),
  "anarchy-tntland-1-16-5": fixed(790),
  blazeanarchy: fixed(1050),
  "vanilla-plus": fixed(2190),
  "vanilla-plus-v2": fixed(2590),
  oneblock: fixed(1750),
  "reallyworld-plugin-bundle-2b3c4d02": null,
  "holyworld-plugin-bundle-2b3c4d03": null,
  "bedwars-plugin-bundle-2b3c4d04": null,
  "minigames-plugin-bundle-2b3c4d05": null,
};

export const PRICE_SOON = "Цена скоро будет добавлена";
export const PRICE_ON_REQUEST = "Цена по согласованию";

export interface ListingPrice {
  amount: number | null;
  currency: string;
  from: boolean;
  /** Готовая подпись для карточки и страницы объявления. */
  label: string;
}

type PricedListing = Pick<
  MarketplaceListing,
  "slug" | "listing_source" | "price_amount" | "price_text" | "currency_code"
>;

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getListingPrice(listing: PricedListing): ListingPrice {
  const { price_amount: amount, price_text: text, currency_code: currency } = listing;
  if (amount !== null)
    return { amount, currency, from: false, label: formatAmount(amount, currency) };

  const hasOwnText = Boolean(text) && text !== PRICE_SOON;
  const price = AGENCY_PRICES[listing.slug];
  if (listing.listing_source !== "agency" || hasOwnText || price === undefined)
    return { amount: null, currency, from: false, label: text || PRICE_SOON };
  if (price === null) return { amount: null, currency, from: false, label: PRICE_ON_REQUEST };

  const label = formatAmount(price.amount, "RUB");
  return {
    amount: price.amount,
    currency: "RUB",
    from: Boolean(price.from),
    label: price.from ? `от\u00a0${label}` : label,
  };
}
