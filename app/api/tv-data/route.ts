import { NextResponse } from "next/server";
import { getCigaretteSnapshot, reconcileSurfaceItems, snapshotHeaders } from "../../lib/cigaretteFeed";
import { allFlowers, allItems } from "../../lib/products";
import { getTvData } from "../../lib/fullPos";

export const runtime = "nodejs";

// The server reads POS independently of the cigarette schedule.
export const revalidate = 0;

export async function GET(request: Request) {
  const type = new URL(request.url).searchParams.get("type") || "flowers";
  const { body, headers } = await getTvData({
    type,
    staticFlowers: allFlowers,
    staticItems: allItems,
  });
  const snap = await getCigaretteSnapshot();
  const responseHeaders: Record<string, string> = { ...headers };
  let payload: unknown = body;
  if (type === "items" && Array.isArray(body)) {
    const items = reconcileSurfaceItems(
      body as Array<{ category?: string; name?: string; slug?: string; sku?: string }>,
      snap.items,
      snap.tv.show,
    );
    payload = items;
    responseHeaders["x-tv-data-item-count"] = String(items.length);
  }

  return NextResponse.json(payload, { headers: { ...responseHeaders, ...snapshotHeaders(snap) } });
}
