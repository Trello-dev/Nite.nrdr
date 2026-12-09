import { NextResponse } from "next/server";

export const revalidate = 180;

export async function GET() {
  try {
    const response = await fetch("https://fortnite-api.com/v2/shop", {
      next: { revalidate: 180 },
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "A Fortnite API não respondeu corretamente." },
        { status: 502 }
      );
    }

    const payload = await response.json();
    const entries = Array.isArray(payload?.data?.entries)
      ? payload.data.entries
      : [];

    // Exibe apenas ofertas com cosméticos visuais permitidos nesta área.
    const allowedTypes = new Set([
      "outfit",
      "backpack",
      "emote",
      "glider",
      "contrail",
      "loadingscreen",
      "sidekick"
    ]);

    const offers = entries
      .map((entry: any, index: number) => {
        const items = Array.isArray(entry?.brItems) ? entry.brItems : [];
        const safeItems = items.filter((item: any) =>
          allowedTypes.has(item?.type?.value)
        );

        if (!safeItems.length || safeItems.length !== items.length) return null;

        const image =
          entry?.bundle?.image ||
          entry?.newDisplayAsset?.renderImages?.[0]?.image ||
          safeItems[0]?.images?.featured ||
          safeItems[0]?.images?.icon ||
          safeItems[0]?.images?.smallIcon ||
          null;

        const names = safeItems.map((item: any) => item?.name).filter(Boolean);
        const title =
          entry?.bundle?.name ||
          (names.length ? names.slice(0, 2).join(" + ") : "Oferta da loja");

        return {
          id: String(entry?.offerId ?? entry?.layoutId ?? index),
          name: String(title),
          image,
          price: Number.isFinite(entry?.finalPrice) ? entry.finalPrice : null,
          regularPrice: Number.isFinite(entry?.regularPrice) ? entry.regularPrice : null,
          items: safeItems.map((item: any) => ({
            id: String(item.id ?? ""),
            name: String(item.name ?? "Cosmético"),
            type: String(item.type?.displayValue ?? "Cosmético"),
            rarity: String(item.rarity?.displayValue ?? "Raridade não informada")
          })),
          layout: entry?.layout?.name ?? "Destaques"
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      data: offers,
      updatedAt: payload?.data?.date ?? null,
      vbuckIcon: payload?.data?.vbuckIcon ?? null,
      total: offers.length
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível conectar à Fortnite API agora." },
      { status: 500 }
    );
  }
}
