import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const apiKey = process.env.FORTNITE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "A chave da Fortnite API ainda não foi configurada no servidor. Adicione FORTNITE_API_KEY nas variáveis de ambiente do projeto." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name")?.trim();
  const accountType = searchParams.get("accountType") || "epic";
  const timeWindow = searchParams.get("timeWindow") || "lifetime";

  if (!name) {
    return NextResponse.json({ error: "Informe o nome do jogador." }, { status: 400 });
  }
  if (!["epic", "psn", "xbl"].includes(accountType) || !["season", "lifetime"].includes(timeWindow)) {
    return NextResponse.json({ error: "Parâmetros de consulta inválidos." }, { status: 400 });
  }

  try {
    const endpoint = new URL("https://fortnite-api.com/v2/stats/br/v2");
    endpoint.searchParams.set("name", name);
    endpoint.searchParams.set("accountType", accountType);
    endpoint.searchParams.set("timeWindow", timeWindow);

    const response = await fetch(endpoint.toString(), {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: apiKey
      }
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = response.status === 403
        ? "A chave da API foi recusada. Confira a configuração no servidor."
        : response.status === 404
          ? "Jogador não encontrado ou sem estatísticas públicas."
          : response.status === 400
            ? "A consulta foi rejeitada. Confira o nome e a plataforma."
            : "A Fortnite API não conseguiu concluir a consulta.";
      return NextResponse.json({ error: message }, { status: response.status === 404 ? 404 : 502 });
    }

    return NextResponse.json({ data: payload.data });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível conectar à Fortnite API agora." },
      { status: 500 }
    );
  }
}
