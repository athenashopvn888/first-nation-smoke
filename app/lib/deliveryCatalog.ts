export const DELIVERY_STORE_ID = "FNS";
export const DELIVERY_CATALOG_URL = `https://milestone-1-demo.vercel.app/api/catalog?store=${encodeURIComponent(DELIVERY_STORE_ID)}`;

export type DeliveryMenuProduct = {
  publicProductId: string;
  name: string;
  priceOptions: readonly unknown[];
};

export type DeliveryCatalogDecision<T extends DeliveryMenuProduct> = {
  products: T[];
  importedAt: string;
  source: "live" | "memory" | "snapshot";
};

type CachedMenu = { products: DeliveryMenuProduct[]; importedAt: string };

const memory = globalThis as typeof globalThis & { __fnsDeliveryLastGood?: CachedMenu };

/**
 * A non-empty priced catalog for this store is the menu.
 * A 50-product floor was rejecting the live 49-product catalog.
 * A read that cannot be used keeps the last good menu in this process, then the shipped snapshot.
 */
export function resetDeliveryCatalogCache(): void {
  memory.__fnsDeliveryLastGood = undefined;
}

export function validDeliveryProducts<T extends DeliveryMenuProduct>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((entry): entry is T => {
    if (!entry || typeof entry !== "object") return false;
    const product = entry as Partial<DeliveryMenuProduct>;
    return typeof product.publicProductId === "string"
      && product.publicProductId.length > 0
      && typeof product.name === "string"
      && product.name.trim().length > 0
      && Array.isArray(product.priceOptions)
      && product.priceOptions.length > 0;
  });
}

export function resolveDeliveryCatalog<T extends DeliveryMenuProduct>(input: {
  status: number;
  data: Record<string, unknown> | null;
  snapshot: T[];
  storeId?: string;
}): DeliveryCatalogDecision<T> {
  const storeId = input.storeId ?? DELIVERY_STORE_ID;
  const data = input.data;
  const usable = Boolean(
    data
    && input.status >= 200
    && input.status < 300
    && data.ok !== false
    && data.code !== "STORE_NOT_FOUND"
    && data.storeId === storeId,
  );
  const products = usable ? validDeliveryProducts<T>(data?.products) : [];
  if (products.length > 0) {
    const importedAt = String(data?.importedAt || "");
    memory.__fnsDeliveryLastGood = { products, importedAt };
    return { products, importedAt, source: "live" };
  }
  const saved = memory.__fnsDeliveryLastGood;
  if (saved && saved.products.length > 0) {
    return { products: saved.products as T[], importedAt: saved.importedAt, source: "memory" };
  }
  return { products: input.snapshot, importedAt: "", source: "snapshot" };
}

export async function getDeliveryCatalog<T extends DeliveryMenuProduct>(snapshot: T[]): Promise<DeliveryCatalogDecision<T>> {
  try {
    const response = await fetch(DELIVERY_CATALOG_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(15000),
    });
    const text = await response.text();
    let data: Record<string, unknown> | null = null;
    try { data = JSON.parse(text) as Record<string, unknown>; } catch { data = null; }
    return resolveDeliveryCatalog({ status: response.status, data, snapshot });
  } catch {
    return resolveDeliveryCatalog({ status: 0, data: null, snapshot });
  }
}
