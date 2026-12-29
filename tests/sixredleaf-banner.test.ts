import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  HIDDEN_SIX_RED_LEAF_BANNER,
  SRL_DEFAULT_HREF,
  SRL_STORE_IDS,
  resolveSixRedLeafBannerConfig,
} from "../app/lib/sixRedLeafBannerConfig.ts";

const banner = readFileSync("app/components/SixRedLeafTopBanner.tsx", "utf8");
const hook = readFileSync("app/components/useSixRedLeafBannerConfig.ts", "utf8");
const home = readFileSync("app/HomePageClient.tsx", "utf8");
const navbar = readFileSync("app/components/Navbar.tsx", "utf8");
const owner = readFileSync("app/components/WeedOwnerPage.tsx", "utf8");

test("SRL banner stays hidden until config explicitly enables this store", () => {
  assert.equal(HIDDEN_SIX_RED_LEAF_BANNER.visible, false);
  assert.deepEqual(resolveSixRedLeafBannerConfig(null), HIDDEN_SIX_RED_LEAF_BANNER);
  assert.deepEqual(resolveSixRedLeafBannerConfig([]), HIDDEN_SIX_RED_LEAF_BANNER);
  assert.deepEqual(resolveSixRedLeafBannerConfig([{ enabled: false }]).visible, false);
  assert.deepEqual(resolveSixRedLeafBannerConfig([{ enabled: "true" }]).visible, false);
  assert.deepEqual(resolveSixRedLeafBannerConfig([{ href: SRL_DEFAULT_HREF }]).visible, false);
  assert.equal(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["FNS"] }]).visible,
    false,
  );
  assert.equal(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: "FNS" }]).visible,
    false,
  );
});

test("SRL banner shows only after a successful explicit enable, keeping href and image overrides", () => {
  const shown = resolveSixRedLeafBannerConfig(
    [
      {
        enabled: true,
        disabled_stores: ["other-store"],
        href: " https://sixredleaf.com/custom ",
        desktop_image: " https://cdn.example/desktop.webp ",
        mobile_image: "https://cdn.example/mobile.webp",
      },
    ],
    SRL_STORE_IDS,
  );
  assert.equal(shown.visible, true);
  assert.equal(shown.href, "https://sixredleaf.com/custom");
  assert.equal(shown.desktopImage, "https://cdn.example/desktop.webp");
  assert.equal(shown.mobileImage, "https://cdn.example/mobile.webp");

  const defaults = resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: [] }]);
  assert.equal(defaults.visible, true);
  assert.equal(defaults.href, SRL_DEFAULT_HREF);
  assert.equal(defaults.desktopImage, null);
  assert.equal(defaults.mobileImage, null);
});

test("every SRL placement uses the fail-closed banner hook", () => {
  assert.match(hook, /HIDDEN_SIX_RED_LEAF_BANNER/);
  assert.match(hook, /resolveSixRedLeafBannerConfig/);
  assert.match(banner, /if \(isTvBoardPath\(pathname\) \|\| !srl\.visible\) return null;/);
  assert.match(home, /<SixRedLeafTopBanner \/>/);
  assert.match(navbar, /pathname !== "\/" \? <SixRedLeafTopBanner \/> : null/);
  assert.match(owner, /<SixRedLeafTopBanner \/>/);
});
