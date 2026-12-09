import { NextResponse } from "next/server";

export const revalidate = 300;

export async function GET() {
  try {
    const response = await fetch("https://fortnite-api.com/v2/weapons", {
      next: { revalidate: 300 },
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "A Fortnite API não respondeu corretamente ao buscar as armas." },
        { status: 502 }
      );
    }

    const payload = await response.json();
    const source = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.data?.weapons)
        ? payload.data.weapons
        : [];

    const weapons = source.map((weapon: any) => ({
      id: String(weapon.id ?? weapon.name ?? ""),
      name: String(weapon.name ?? "Arma sem nome"),
      description: String(weapon.description ?? ""),
      type: String(weapon.type?.displayValue ?? weapon.type?.value ?? "Arma"),
      rarity: String(weapon.rarity?.displayValue ?? "Sem raridade"),
      rarityValue: String(weapon.rarity?.value ?? "unknown"),
      image: weapon.images?.icon ?? weapon.images?.featured ?? null,
      damage: Number.isFinite(weapon.mainStats?.DmgPB) ? weapon.mainStats.DmgPB : null,
      criticalDamage: Number.isFinite(weapon.mainStats?.DmgPB ? weapon.mainStats.DmgPB * (weapon.mainStats.CritDmgPB ?? 1) : NaN)
        ? Math.round(weapon.mainStats.DmgPB * (weapon.mainStats.CritDmgPB ?? 1) * 10) / 10
        : null,
      fireRate: Number.isFinite(weapon.mainStats?.FiringRate) ? weapon.mainStats.FiringRate : null,
      magazineSize: Number.isFinite(weapon.mainStats?.ClipSize) ? weapon.mainStats.ClipSize : null,
      reloadTime: Number.isFinite(weapon.mainStats?.ReloadTime) ? weapon.mainStats.ReloadTime : null
    }));

    return NextResponse.json({
      data: weapons,
      updatedAt: payload?.data?.date ?? new Date().toISOString(),
      total: weapons.length
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível conectar à Fortnite API agora." },
      { status: 500 }
    );
  }
}
