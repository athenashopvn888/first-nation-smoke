import { loadFleetArticles } from "./lib/fleet/articles";
import { getLiveMenu } from "./lib/liveMenu";
import type { MetadataRoute } from "next";
import { DELIVERY_GUIDE_REGISTRY } from "./lib/deliveryGuideRegistry";
import {
  TIER_CONFIG,
  CATEGORY_CONFIG
} from "./lib/products";
import { SEO_PAGES } from "./lib/seoPages";
import { RESOURCE_PAGES } from "./resources/resourceData";
import { GUIDE_REGISTRY } from "./lib/guideRegistry";
import { storeClaimsOpen24Hours } from "./lib/storeIdentity";
import { SHOW_CIGARETTES, isCigaretteResourceSlug, isExemptGuideSlug, isHiddenCigaretteItem } from "./lib/showCigarettes";

// Products come from the same loader as /api/tv-data on every request.
export const dynamic = "force-dynamic";

// ONE product loader (same as /api/tv-data), filled per request by __loadMenuData(). Grok 2026-10-09.
let __menu!: Awaited<ReturnType<typeof getLiveMenu>>;
async function __loadMenuData(): Promise<void> {
  __menu = await getLiveMenu();

}

const BASE = "https://www.firstnationsmokez.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    await __loadMenuData();
  const now = new Date().toISOString();

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/weed-dispensary-toronto`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE}/careers/budtender`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    {
      url: `${BASE}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${BASE}/hours`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    {
      url: `${BASE}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE}/visit`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...(storeClaimsOpen24Hours()
      ? [
          {
            url: `${BASE}/24-hour-eglinton-west-dispensary`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.85,
          },
        ]
      : []),
    {
      url: `${BASE}/cannabis-delivery-eglinton-west`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...(SHOW_CIGARETTES
      ? [
          {
            url: `${BASE}/native-cigarettes-eglinton-west`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.85,
          },
        ]
      : []),
    {
      url: `${BASE}/nicotine-vape-eglinton-west`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE}/vape-shop-eglinton-west`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE}/weed-dispensary-eglinton-west`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE}/weed-delivery-toronto`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  /* Tier pages */
  const tierPages: MetadataRoute.Sitemap = Object.values(TIER_CONFIG).map(
    (t) => ({
      url: `${BASE}/${t.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    }),
  );

  /* Item category pages */
  const itemPages: MetadataRoute.Sitemap = Object.values(CATEGORY_CONFIG)
    .filter((c) => SHOW_CIGARETTES || c.slug !== "cigarettes")
    .map(
    (c) => ({
      url: `${BASE}/items/${c.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }),
  );

  /* Flower detail pages */
  const flowerPages: MetadataRoute.Sitemap = __menu.flowers.map((f) => ({
    url: `${BASE}/flower/${f.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /* Item detail pages */
  const itemDetailPages: MetadataRoute.Sitemap = __menu.items.filter((i) => !isHiddenCigaretteItem(i)).map((i) => ({
    url: `${BASE}/item/${i.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /* SEO landing pages */
  const seoPages: MetadataRoute.Sitemap = SEO_PAGES.filter(
    (p) => p.robots?.index !== false && (SHOW_CIGARETTES || p.slug !== "native-cigarettes-toronto"),
  ).map((p) => ({
    url: `${BASE}/info/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  /* Resource pages */
  const resourcePages: MetadataRoute.Sitemap = RESOURCE_PAGES.filter(
    (page) => SHOW_CIGARETTES || !isCigaretteResourceSlug(page.slug),
  ).map((page) => ({
    url: page.slug ? `${BASE}/resources/${page.slug}` : `${BASE}/resources`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: page.slug ? 0.6 : 0.7,
  }));

  const guideEntry = (guide: { slug: string; lane: string }) => {
    if (!SHOW_CIGARETTES && guide.lane === "native_cig" && !isExemptGuideSlug(guide.slug)) return null;
    return {
      url: `${BASE}/guides/${guide.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    };
  };
  const guidePages: MetadataRoute.Sitemap = [
    ...GUIDE_REGISTRY.map(guideEntry),
    ...DELIVERY_GUIDE_REGISTRY.map(guideEntry),
  ].filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const guideIndex: MetadataRoute.Sitemap = [
    { url: `${BASE}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  let fleetArticlePages: MetadataRoute.Sitemap = [];
  try {
    const loaded = await loadFleetArticles();
    if (loaded.ok) {
      const codedSlugs = new Set(RESOURCE_PAGES.map((page) => page.slug));
      fleetArticlePages = loaded.articles.filter((article) => !codedSlugs.has(article.slug)).map((article) => ({
        url: `${BASE}/articles/${article.slug}`,
        lastModified: article.publishedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }));
    }
  } catch {
    fleetArticlePages = [];
  }

  return [
    ...guideIndex,
    ...guidePages,
    ...staticPages,
    ...tierPages,
    ...itemPages,
    ...flowerPages,
    ...itemDetailPages,
    ...resourcePages,
    {
      url: `${BASE}/resources/pre-rolls-explained-toronto`,
      lastModified: "2026-10-27",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/resources/cannabis-bud-anatomy-cola-calyx-pistils`,
      lastModified: "2026-11-03",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/resources/how-to-use-a-rolling-machine`,
      lastModified: "2026-11-17",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/resources/what-does-toke-mean`,
      lastModified: "2026-12-07",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/resources/why-is-it-called-a-joint`,
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/resources/what-is-a-crutch-joint`,
      lastModified: "2026-12-23",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/resources/why-does-my-joint-keep-going-out`,
      lastModified: "2026-12-30",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...seoPages,
    ...fleetArticlePages,
  ];
}
