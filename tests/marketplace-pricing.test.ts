import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { getShowcaseListing, SHOWCASE } from "../src/features/marketplace/catalog.ts";
import { AGENCY_PRICES, getListingPrice } from "../src/features/marketplace/pricing.ts";

interface Offer {
  group: string;
  segment: "ru" | "int";
  studio: string;
  item: string;
  amount: number;
  currency: "RUB" | "USD" | "EUR";
  same?: string;
}
interface Group {
  cards: string[];
  base: "mean" | "same";
}
const research = JSON.parse(readFileSync("docs/market-research/offers.json", "utf8")) as {
  groups: Record<string, Group>;
  offers: Offer[];
};

const agency = getShowcaseListing("bestgift")!;
const plain = (label: string) => label.replace(/\s/g, " ");

describe("marketplace prices", () => {
  it("covers every showcase card", () => {
    for (const { slug } of SHOWCASE) assert(slug in AGENCY_PRICES, slug);
  });

  it("shows fixed, starting and negotiable agency prices", () => {
    const label = (slug: string) => plain(getListingPrice({ ...agency, slug }).label);
    assert.equal(label("premium-anarchy-v2"), "1 100 ₽");
    assert.equal(label("turnkey-website"), "от 2 200 ₽");
    assert.equal(label("copywriting"), "Цена по согласованию");
    assert.equal(label("unknown-card"), "Цена скоро будет добавлена");
  });

  it("never prices user listings", () => {
    const price = getListingPrice({ ...agency, listing_source: "user" });
    assert.equal(price.amount, null);
    assert.equal(price.label, "Цена скоро будет добавлена");
  });

  it("prefers the price and text saved in the database", () => {
    const saved = getListingPrice({ ...agency, price_amount: 12.5, currency_code: "EUR" });
    assert.equal(plain(saved.label), "12,50 €");
    assert.equal(getListingPrice({ ...agency, price_text: "Бесплатно" }).label, "Бесплатно");
  });

  it("keeps prices about 10–15% below the documented market base", () => {
    const priced = new Set<string>();
    for (const [id, group] of Object.entries(research.groups)) {
      const offers = research.offers.filter(
        (offer) => offer.group === id && offer.segment === "ru",
      );
      const mean = offers.reduce((sum, offer) => sum + offer.amount, 0) / offers.length;
      for (const slug of group.cards) {
        const amount = AGENCY_PRICES[slug]?.amount;
        assert(amount, slug);
        priced.add(slug);
        const base =
          group.base === "mean" ? mean : offers.find((offer) => offer.same === slug)?.amount;
        assert(base, `${slug}: нет базы сравнения`);
        const discount = 1 - amount / base;
        assert(discount > 0.09 && discount < 0.155, `${slug}: ${(discount * 100).toFixed(1)}%`);
      }
    }
    for (const [slug, price] of Object.entries(AGENCY_PRICES))
      assert.equal(price !== null, priced.has(slug), slug);
  });
});
