import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getDeliveryCatalog, resetDeliveryCatalogCache, resolveDeliveryCatalog } from "../app/lib/deliveryCatalog.ts";

const STORE = "FNS";
const IMPORTED_AT = "2026-11-25T00:00:13.239Z";

function product(id: string) {
  return {
    publicProductId: id,
    name: `Strain ${id}`,
    tier: "Exotics",
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}) {
  return {
    ok: true,
    storeId: STORE,
    versionId: "fl-20261125000032-203af103",
    importedAt: IMPORTED_AT,
    products: Array.from({ length: count }, (_, index) => product(String(index + 1))),
    ...extra,
  };
}

const snapshot = [product("snapshot")];

function mockFetch(body: unknown, status = 200) {
  return async () => new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("a 49-product same-store catalog is the live menu", () => {
  resetDeliveryCatalogCache();
  const decided = resolveDeliveryCatalog({ status: 200, data: catalog(49), snapshot });
  assert.equal(decided.source, "live");
  assert.equal(decided.products.length, 49);
  assert.equal(decided.importedAt, IMPORTED_AT);
  assert.equal(decided.products[0]?.publicProductId, "1");
  resetDeliveryCatalogCache();
});

test("a failed fetch keeps the last good menu, otherwise the shipped snapshot", async () => {
  resetDeliveryCatalogCache();
  const original = globalThis.fetch;
  try {
    globalThis.fetch = mockFetch(catalog(49)) as typeof fetch;
    const live = await getDeliveryCatalog(snapshot);
    assert.equal(live.source, "live");
    assert.equal(live.products.length, 49);

    globalThis.fetch = (async () => { throw new Error("network"); }) as typeof fetch;
    const kept = await getDeliveryCatalog(snapshot);
    assert.equal(kept.source, "memory");
    assert.equal(kept.products.length, 49);
    assert.equal(kept.products[0]?.publicProductId, "1");

    resetDeliveryCatalogCache();
    const shipped = await getDeliveryCatalog(snapshot);
    assert.equal(shipped.source, "snapshot");
    assert.equal(shipped.products.length, 1);
    assert.equal(shipped.products[0]?.publicProductId, "snapshot");
  } finally {
    globalThis.fetch = original;
    resetDeliveryCatalogCache();
  }
});

test("an unusable payload does not replace the last good menu", () => {
  resetDeliveryCatalogCache();
  const live = resolveDeliveryCatalog({ status: 200, data: catalog(49), snapshot });
  assert.equal(live.products.length, 49);
  const wrongStore = resolveDeliveryCatalog({
    status: 200,
    data: catalog(4, { storeId: "OTHER" }),
    snapshot,
  });
  assert.equal(wrongStore.source, "memory");
  assert.equal(wrongStore.products.length, 49);
  const empty = resolveDeliveryCatalog({
    status: 200,
    data: catalog(0),
    snapshot,
  });
  assert.equal(empty.source, "memory");
  assert.equal(empty.products.length, 49);
  resetDeliveryCatalogCache();
  const cold = resolveDeliveryCatalog({ status: 200, data: { ok: false, storeId: STORE }, snapshot });
  assert.equal(cold.source, "snapshot");
  resetDeliveryCatalogCache();
});

test("the delivery page no longer rejects a catalog under 50 products", () => {
  const content = readFileSync("app/delivery/DeliveryContent.tsx", "utf8");
  const loader = readFileSync("app/lib/deliveryCatalog.ts", "utf8");
  assert.match(content, /resolveDeliveryCatalog/);
  assert.match(content, /delivery-menu\.json/);
  assert.doesNotMatch(content, /length\s*>=\s*50/);
  assert.doesNotMatch(loader, /MIN_PRODUCTS|length\s*>=\s*50/);
});
