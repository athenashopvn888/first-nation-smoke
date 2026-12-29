export const SRL_STORE_IDS: string[] = ["FNS", "OB01", "first-nation-smoke"];

export const SRL_DEFAULT_HREF = "https://sixredleaf.com/delivery";

export type SixRedLeafBannerConfig = {
  visible: boolean;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
};

export const HIDDEN_SIX_RED_LEAF_BANNER: SixRedLeafBannerConfig = {
  visible: false,
  href: SRL_DEFAULT_HREF,
  desktopImage: null,
  mobileImage: null,
};

function nonEmpty(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function hiddenWithOverrides(row: Record<string, unknown> | null): SixRedLeafBannerConfig {
  if (!row) return HIDDEN_SIX_RED_LEAF_BANNER;
  return {
    visible: false,
    href: nonEmpty(row.href) ?? SRL_DEFAULT_HREF,
    desktopImage: nonEmpty(row.desktop_image),
    mobileImage: nonEmpty(row.mobile_image),
  };
}

export function resolveSixRedLeafBannerConfig(
  payload: unknown,
  storeIds: string[] = SRL_STORE_IDS,
): SixRedLeafBannerConfig {
  if (!Array.isArray(payload) || payload.length === 0) {
    return HIDDEN_SIX_RED_LEAF_BANNER;
  }

  const row = payload[0];
  if (!row || typeof row !== "object" || Array.isArray(row)) {
    return HIDDEN_SIX_RED_LEAF_BANNER;
  }

  const record = row as Record<string, unknown>;
  if (record.enabled !== true) {
    return hiddenWithOverrides(record);
  }

  if (record.disabled_stores != null && !Array.isArray(record.disabled_stores)) {
    return hiddenWithOverrides(record);
  }

  const disabled = Array.isArray(record.disabled_stores)
    ? record.disabled_stores.map((s) => String(s).trim().toLowerCase())
    : [];
  const mine = new Set(storeIds.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const offForThisStore = disabled.some((s) => mine.has(s));

  return {
    visible: !offForThisStore,
    href: nonEmpty(record.href) ?? SRL_DEFAULT_HREF,
    desktopImage: nonEmpty(record.desktop_image),
    mobileImage: nonEmpty(record.mobile_image),
  };
}
