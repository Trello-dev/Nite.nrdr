import { NextResponse } from "next/server";

export const revalidate = 300;

export async function GET() {
  try {
    const response = await fetch("https://fortnite-api.com/v2/cosmetics/new", {
      next: { revalidate: 300 },
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "A Fortnite API não respondeu corretamente." },
        { status: 502 }
      );
    }

    const payload = await response.json();
    const items = Array.isArray(payload?.data?.items?.br)
      ? payload.data.items.br
      : [];

    // O catálogo inicial prioriza cosméticos visuais não relacionados a armas.
    const allowedTypes = new Set([
      "outfit",
      "backpack",
      "emote",
      "glider",
      "contrail",
      "loadingscreen",
      "sidekick"
    ]);

    const cosmetics = items
      .filter((item: any) => allowedTypes.has(item?.type?.value))
      .map((item: any) => ({
        id: String(item.id ?? ""),
        name: String(item.name ?? "Cosmético sem nome"),
        description: String(item.description ?? ""),
        type: String(item.type?.displayValue ?? "Cosmético"),
        typeValue: String(item.type?.value ?? ""),
        rarity: String(item.rarity?.displayValue ?? "Raridade não informada"),
        rarityValue: String(item.rarity?.value ?? "unknown"),
        image: item.images?.featured || item.images?.icon || item.images?.smallIcon || null,
        added: item.added ?? null,
        set: item.set?.value ?? null
      }));

    return NextResponse.json({
      data: cosmetics,
      updatedAt: payload?.data?.date ?? null,
      total: cosmetics.length
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível conectar à Fortnite API agora." },
      { status: 500 }
    );
  }
}
