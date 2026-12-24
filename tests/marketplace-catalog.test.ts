import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import type { MarketplaceListing } from "../src/features/community/types.ts";
import {
  filterListings,
  getShowcaseListing,
  SHOWCASE,
  showcaseImage,
  withShowcaseListings,
} from "../src/features/marketplace/catalog.ts";
import { rankMarketplaceListings } from "../src/features/streak/model.ts";

const sample = getShowcaseListing("bestkassa")!;
const database = (values: Partial<MarketplaceListing>) => ({ ...sample, ...values });

describe("marketplace showcase", () => {
  it("has 19 first-tier and 15 second-tier cards with unique slugs and art", () => {
    assert.equal(SHOWCASE.filter((item) => item.tier === 1).length, 19);
    assert.equal(SHOWCASE.filter((item) => item.tier === 2).length, 15);
    assert.equal(new Set(SHOWCASE.map((item) => item.slug)).size, SHOWCASE.length);
    assert.equal(new Set(SHOWCASE.map((item) => item.art)).size, SHOWCASE.length);
  });

  it("keeps first tier, then second tier, then other agency cards, then users", () => {
    const ranked = rankMarketplaceListings(
      withShowcaseListings([
        database({ id: "user", slug: "user", listing_source: "user", effective_streak: 99 }),
        database({ id: "other", slug: "other-agency", sort_order: 1 }),
        database({ id: "funtime", slug: "funtime-plugin-bundle-2b3c4d01", sort_order: 90 }),
        database({ id: "plugin", slug: "plugin-development-1a2b3c03", sort_order: 30 }),
        database({ id: "spawn", slug: "custom-spawn-build-1a2b3c06", sort_order: 60 }),
      ]),
    ).map((item) => item.slug);
    assert.deepEqual(ranked, [...SHOWCASE.map((item) => item.slug), "other-agency", "user"]);
  });

  it("prefers a database listing over the catalog entry with the same slug", () => {
    const merged = withShowcaseListings([database({ id: "db", price_amount: 5 })]);
    const same = merged.filter((item) => item.slug === "bestkassa");
    assert.equal(same.length, 1);
    assert.equal(same[0].id, "db");
  });

  it("respects source and category filters", () => {
    assert.equal(withShowcaseListings([], undefined, "user").length, 0);
    assert(withShowcaseListings([], 3, "agency").every((item) => item.category_id === 3));
  });

  it("searches by title, category and version without case sensitivity", () => {
    const all = withShowcaseListings([]);
    assert.deepEqual(
      filterListings(all, "bestKASSA").map((item) => item.slug),
      ["bestkassa"],
    );
    assert.equal(filterListings(all, "анархии 1.16.5").length, 2);
    assert.equal(filterListings(all, "нет такого").length, 0);
    assert.equal(filterListings(all, "  ").length, all.length);
  });

  it("ships every referenced image, nothing extra, and lists cards in the sitemap", () => {
    const expected = new Set(
      SHOWCASE.flatMap((item) =>
        showcaseImage(item.art)
          .srcSet.split(", ")
          .map((source) => source.split(" ")[0]),
      ),
    );
    for (const path of expected) assert(existsSync(`public${path}`), path);
    assert.equal(readdirSync("public/images/marketplace").length, expected.size);
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    for (const item of SHOWCASE) assert(sitemap.includes(`/marketplace/${item.slug}</loc>`));
  });
});
