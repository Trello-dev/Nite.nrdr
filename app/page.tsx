"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Activity, ArrowUpRight, Bell, BookOpen, Bookmark, ChevronRight,
  CircleUserRound, Crosshair, Database, Gamepad2, Newspaper, Home, Image, Map,
  Search, Shirt, ShoppingBag, Sparkles, Users, Video, RefreshCw,
  FileUp, FileImage, FileArchive, Download, Trash2, FolderOpen
} from "lucide-react";

type Section = {
  name: string;
  description: string;
  icon: typeof Crosshair;
  color: string;
};

const sections: Section[] = [
  { name: "Armas", description: "Arsenal e equipamentos", icon: Crosshair, color: "orange" },
  { name: "Skins", description: "Cosméticos e conjuntos", icon: Shirt, color: "pink" },
  { name: "Loja", description: "Ofertas atuais do Fortnite", icon: ShoppingBag, color: "gold" },
  { name: "Estatísticas", description: "Desempenho da temporada", icon: Activity, color: "blue" },
  { name: "Assets", description: "Biblioteca de recursos", icon: Image, color: "violet" },
  { name: "Lorebook", description: "História do Fortnite", icon: BookOpen, color: "gold" },
  { name: "Mapa", description: "Ilha e localizações", icon: Map, color: "green" },
  { name: "Perfis", description: "Jogadores e comunidade", icon: Users, color: "indigo" },
  { name: "Criadores", description: "Canais favoritos do TikTok", icon: Video, color: "coral" },
  { name: "Notícias", description: "Atualizações e publicações", icon: Newspaper, color: "blue" }
];

const initialNews = [
  { tag: "FORTNITE", title: "Novidades oficiais aparecerão aqui", detail: "Conecte uma fonte de notícias para preencher esta área automaticamente.", time: "DEMO" },
  { tag: "NITE.NRDR", title: "Espaço para suas publicações", detail: "Publicações adicionadas pelo painel administrativo também serão exibidas aqui.", time: "ADMIN" }
];

type Cosmetic = {
  id: string;
  name: string;
  description: string;
  type: string;
  typeValue: string;
  rarity: string;
  rarityValue: string;
  image: string | null;
  added: string | null;
  set: string | null;
};

type ShopOffer = {
  id: string;
  name: string;
  image: string | null;
  price: number | null;
  regularPrice: number | null;
  items: { id: string; name: string; type: string; rarity: string }[];
  layout: string;
};

type Weapon = {
  id: string;
  name: string;
  description: string;
  type: string;
  rarity: string;
  rarityValue: string;
  image: string | null;
  damage: number | null;
  criticalDamage: number | null;
  fireRate: number | null;
  magazineSize: number | null;
  reloadTime: number | null;
};

function DataExplorer({ mode }: { mode: "Armas" | "Skins" | "Loja" }) {
  const [items, setItems] = useState<(Cosmetic | ShopOffer | Weapon)[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const isShop = mode === "Loja";
  const isWeapons = mode === "Armas";

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const endpoint = isShop
        ? "/api/fortnite/shop"
        : isWeapons
          ? "/api/fortnite/weapons"
          : "/api/fortnite/cosmetics";
      const response = await fetch(endpoint, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Não foi possível carregar os dados.");
      setItems(Array.isArray(payload.data) ? payload.data : []);
      setUpdatedAt(payload.updatedAt ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado ao carregar os dados.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [mode]);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    if (!term) return items;
    return items.filter((item) => {
      if ("items" in item) {
        return [item.name, item.layout, ...item.items.map((part) => part.name)]
          .join(" ").toLocaleLowerCase("pt-BR").includes(term);
      }
      if ("damage" in item) {
        return [item.name, item.description, item.type, item.rarity]
          .filter(Boolean).join(" ").toLocaleLowerCase("pt-BR").includes(term);
      }
      return [item.name, item.description, item.type, item.rarity, item.set]
        .filter(Boolean).join(" ").toLocaleLowerCase("pt-BR").includes(term);
    });
  }, [items, query]);

  return (
    <section className="explorer-page">
      <div className="explorer-heading">
        <div>
          <span className="section-kicker">FORTNITE DATABASE / {isShop ? "ITEM SHOP" : isWeapons ? "ARSENAL" : "COSMÉTICOS"}</span>
          <h1>{isShop ? "Loja de Itens" : isWeapons ? "Arsenal de armas" : "Cosméticos novos"}</h1>
          <p>{isShop
            ? "Confira as ofertas disponíveis na rotação atual."
            : isWeapons
              ? "Explore as armas do Fortnite e compare seus atributos."
              : "Veja os cosméticos adicionados recentemente ao Fortnite."}</p>
        </div>
        <button className="refresh-button" onClick={() => void loadData()} disabled={loading}>
          <RefreshCw size={15} className={loading ? "spin" : ""}/> Atualizar
        </button>
      </div>

      <div className="explorer-toolbar">
        <label className="explorer-search">
          <Search size={17}/>
          <input value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={isShop ? "Pesquisar ofertas..." : isWeapons ? "Pesquisar armas..." : "Pesquisar cosméticos..."}/>
        </label>
        <span className="result-count">{loading ? "Carregando..." : `${filtered.length} resultados`}</span>
      </div>

      {error && <div className="api-message api-error"><strong>Não foi possível carregar.</strong><span>{error}</span><button onClick={() => void loadData()}>Tentar novamente</button></div>}
      {loading && <div className="loading-grid">{Array.from({ length: 8 }).map((_, index) => <div className="skeleton-card" key={index}/>)}</div>}
      {!loading && !error && filtered.length === 0 && (
        <div className="api-message"><strong>Nenhum resultado encontrado.</strong><span>Tente outro termo de pesquisa.</span></div>
      )}

      {!loading && !error && (
        <div className="cosmetic-grid">
          {filtered.map((item) => {
            if ("items" in item) {
              return (
                <article className="cosmetic-card shop-card" key={item.id}>
                  <div className="cosmetic-art">
                    {item.image ? <img src={item.image} alt={item.name} loading="lazy"/> : <div className="no-art">NITE.NRDR</div>}
                    <span className="cosmetic-tag">{item.layout}</span>
                  </div>
                  <div className="cosmetic-info">
                    <strong>{item.name}</strong>
                    <div className="shop-card-bottom">
                      <span>{item.items.length} {item.items.length === 1 ? "item" : "itens"}</span>
                      {item.price !== null && <b>{item.price.toLocaleString("pt-BR")} <small>V-Bucks</small></b>}
                    </div>
                    <p>{item.items.slice(0, 3).map((part) => part.name).join(" • ")}</p>
                  </div>
                </article>
              );
            }
            if ("damage" in item) {
              return (
                <article className="cosmetic-card weapon-card" key={item.id}>
                  <div className="cosmetic-art weapon-art">
                    {item.image ? <img src={item.image} alt={item.name} loading="lazy"/> : <div className="no-art">NITE.NRDR</div>}
                    <span className={`rarity-tag rarity-${item.rarityValue}`}>{item.rarity}</span>
                  </div>
                  <div className="cosmetic-info">
                    <strong>{item.name}</strong>
                    <span>{item.type}</span>
                    <div className="weapon-stats">
                      {item.damage !== null && <span><b>{item.damage}</b><small>DANO</small></span>}
                      {item.fireRate !== null && <span><b>{item.fireRate}</b><small>CADÊNCIA</small></span>}
                      {item.magazineSize !== null && <span><b>{item.magazineSize}</b><small>CARREGADOR</small></span>}
                      {item.reloadTime !== null && <span><b>{item.reloadTime}s</b><small>RELOAD</small></span>}
                    </div>
                    {item.description && <p>{item.description}</p>}
                  </div>
                </article>
              );
            }
            return (
              <article className="cosmetic-card" key={item.id}>
                <div className="cosmetic-art">
                  {item.image ? <img src={item.image} alt={item.name} loading="lazy"/> : <div className="no-art">NITE.NRDR</div>}
                  <span className={`rarity-tag rarity-${item.rarityValue}`}>{item.rarity}</span>
                </div>
                <div className="cosmetic-info">
                  <strong>{item.name}</strong>
                  <span>{item.type}{item.set ? ` · ${item.set}` : ""}</span>
                  {item.description && <p>{item.description}</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="data-footnote">
        <span>Dados fornecidos pela Fortnite-API.com.</span>
        {updatedAt && <span>Atualização da fonte: {new Date(updatedAt).toLocaleString("pt-BR")}</span>}
      </div>
    </section>
  );
}


type PlayerStats = {
  account: { id?: string; name?: string };
  stats?: {
    all?: {
      overall?: Record<string, number | null>;
      solo?: Record<string, number | null>;
      duo?: Record<string, number | null>;
      squad?: Record<string, number | null>;
    };
  };
  battlePass?: { level?: number; progress?: number };
};

function StatsExplorer() {
  const [player, setPlayer] = useState("");
  const [accountType, setAccountType] = useState("epic");
  const [timeWindow, setTimeWindow] = useState("lifetime");
  const [data, setData] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchPlayer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!player.trim()) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const params = new URLSearchParams({
        name: player.trim(),
        accountType,
        timeWindow
      });
      const response = await fetch(`/api/fortnite/stats?${params.toString()}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Não foi possível consultar este jogador.");
      setData(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado ao consultar o jogador.");
    } finally {
      setLoading(false);
    }
  }

  const overall = data?.stats?.all?.overall ?? {};
  const metrics = [
    { key: "wins", label: "Vitórias", format: (v: number) => v.toLocaleString("pt-BR") },
    { key: "winRate", label: "Taxa de vitória", format: (v: number) => `${v.toFixed(1)}%` },
    { key: "kills", label: "Eliminações", format: (v: number) => v.toLocaleString("pt-BR") },
    { key: "kd", label: "K/D", format: (v: number) => v.toFixed(2) },
    { key: "matches", label: "Partidas", format: (v: number) => v.toLocaleString("pt-BR") },
    { key: "minutesPlayed", label: "Minutos jogados", format: (v: number) => v.toLocaleString("pt-BR") },
    { key: "score", label: "Pontuação", format: (v: number) => v.toLocaleString("pt-BR") },
    { key: "killsPerMatch", label: "Eliminações/partida", format: (v: number) => v.toFixed(2) }
  ];

  return (
    <section className="explorer-page stats-page">
      <div className="explorer-heading">
        <div>
          <span className="section-kicker">FORTNITE DATABASE / PLAYER TRACKER</span>
          <h1>Estatísticas de jogadores</h1>
          <p>Consulte o desempenho de uma conta no Battle Royale.</p>
        </div>
      </div>
      <form className="stats-form" onSubmit={searchPlayer}>
        <label className="stats-name">
          <span>Nome de usuário</span>
          <input value={player} onChange={e => setPlayer(e.target.value)} placeholder="Digite o nome Epic do jogador" required />
        </label>
        <label className="stats-select">
          <span>Plataforma</span>
          <select value={accountType} onChange={e => setAccountType(e.target.value)}>
            <option value="epic">Epic Games</option>
            <option value="psn">PlayStation</option>
            <option value="xbl">Xbox</option>
          </select>
        </label>
        <label className="stats-select">
          <span>Período</span>
          <select value={timeWindow} onChange={e => setTimeWindow(e.target.value)}>
            <option value="lifetime">Carreira</option>
            <option value="season">Temporada atual</option>
          </select>
        </label>
        <button className="primary-button stats-submit" type="submit" disabled={loading}>
          {loading ? "Consultando..." : "Consultar jogador"} <Search size={15}/>
        </button>
      </form>

      {error && <div className="api-message api-error stats-feedback"><strong>Consulta não concluída</strong><span>{error}</span></div>}
      {!data && !loading && !error && (
        <div className="api-message stats-empty">
          <Activity size={27}/>
          <strong>Pronto para consultar</strong>
          <span>Digite o nome de uma conta pública para visualizar as estatísticas disponíveis.</span>
        </div>
      )}
      {loading && <div className="api-message"><RefreshCw size={22} className="spin"/><strong>Buscando estatísticas...</strong></div>}
      {data && (
        <div className="stats-result">
          <div className="stats-player-head">
            <div className="stats-avatar"><Gamepad2 size={25}/></div>
            <div><span className="section-kicker">JOGADOR ENCONTRADO</span><h2>{data.account?.name || player}</h2><p>{timeWindow === "season" ? "Temporada atual" : "Estatísticas da carreira"} · {accountType.toUpperCase()}</p></div>
            {data.battlePass?.level != null && <div className="battlepass-level"><small>NÍVEL</small><strong>{data.battlePass.level}</strong></div>}
          </div>
          <div className="stats-metric-grid">
            {metrics.map(metric => {
              const value = overall[metric.key];
              return <article className="stats-metric" key={metric.key}><span>{metric.label}</span><strong>{typeof value === "number" ? metric.format(value) : "—"}</strong></article>;
            })}
          </div>
          <div className="stats-mode-grid">
            {(["solo", "duo", "squad"] as const).map(mode => {
              const values = data.stats?.all?.[mode] ?? {};
              return <article className="stats-mode" key={mode}><span>{mode === "solo" ? "SOLO" : mode === "duo" ? "DUPLAS" : "ESQUADRÕES"}</span><strong>{typeof values.wins === "number" ? values.wins.toLocaleString("pt-BR") : "—"}</strong><small>Vitórias</small><p>{typeof values.matches === "number" ? values.matches.toLocaleString("pt-BR") : "—"} partidas</p></article>;
            })}
          </div>
        </div>
      )}
      <div className="data-footnote"><span>Dados fornecidos pela Fortnite-API.com. Algumas contas podem não ter estatísticas públicas.</span></div>
    </section>
  );
}


type AssetRecord = {
  id: string;
  name: string;
  description: string;
  category: string;
  file_name: string;
  file_ext: string;
  object_path: string;
  content_type: string;
  file_size: number;
  created_at: string;
  previewUrl: string | null;
  downloadUrl: string;
};

function AssetsExplorer() {
  const supabase = useMemo(() => createClient(), []);
  const bucket = useMemo(() => supabase.storage.from("nite-assets"), [supabase]);
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [category, setCategory] = useState("Todos");
  const [format, setFormat] = useState("Todos");
  const [search, setSearch] = useState("");
  const [uploadCategory, setUploadCategory] = useState("Elementos");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const categories = ["Fundos", "Ícones", "Elementos", "Modelos", "Outros"];

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError("");
    const [userResult, assetResult] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from("assets").select("*").order("created_at", { ascending: false })
    ]);
    const user = userResult.data.user;
    setUserId(user?.id ?? null);
    setIsAdmin(user?.app_metadata?.role === "admin");

    if (assetResult.error) {
      setError("Não foi possível carregar a biblioteca. Tente novamente mais tarde.");
      setAssets([]);
    } else {
      const rows = (assetResult.data ?? []) as Omit<AssetRecord, "previewUrl" | "downloadUrl">[];
      setAssets(rows.map(asset => {
        const publicUrl = bucket.getPublicUrl(asset.object_path).data.publicUrl;
        const isImage = ["png", "jpg", "jpeg"].includes(asset.file_ext.toLowerCase());
        return {
          ...asset,
          previewUrl: isImage ? publicUrl : null,
          downloadUrl: `${publicUrl}?download=${encodeURIComponent(asset.file_name)}`
        };
      }));
    }
    setLoading(false);
  }, [supabase, bucket]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  async function addFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!isAdmin || !userId) {
      setError("Somente a conta administradora pode adicionar arquivos.");
      return;
    }
    const valid = selected.filter(file => ["ppl", "png", "jpg", "jpeg"].includes(file.name.split(".").pop()?.toLowerCase() ?? ""));
    if (valid.length !== selected.length) setError("Alguns arquivos foram ignorados. Use apenas PPL, PNG ou JPG.");
    else setError("");
    if (!valid.length) return;

    setUploading(true);
    setNotice("");
    let added = 0;
    try {
      for (const file of valid) {
        if (file.size > 50 * 1024 * 1024) throw new Error(`${file.name} ultrapassa o limite de 50 MB.`);
        const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
        const contentType = extension === "ppl" ? "application/octet-stream" : (file.type || (extension === "png" ? "image/png" : "image/jpeg"));
        const objectPath = `${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await bucket.upload(objectPath, file, { contentType, cacheControl: "3600", upsert: false });
        if (uploadError) throw uploadError;

        const { error: metadataError } = await supabase.from("assets").insert({
          name: file.name.replace(/\.[^.]+$/, ""),
          category: uploadCategory,
          file_name: file.name,
          file_ext: extension,
          object_path: objectPath,
          content_type: contentType,
          file_size: file.size,
          created_by: userId
        });
        if (metadataError) {
          await bucket.remove([objectPath]);
          throw metadataError;
        }
        added += 1;
      }
      await loadAssets();
      setNotice(`${added} arquivo(s) publicado(s) na biblioteca.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Não foi possível enviar os arquivos.");
    } finally {
      setUploading(false);
    }
  }

  async function removeAsset(asset: AssetRecord) {
    if (!isAdmin) return;
    const { error: storageError } = await bucket.remove([asset.object_path]);
    if (storageError) {
      setError("Não foi possível remover o arquivo do armazenamento.");
      return;
    }
    const { error: rowError } = await supabase.from("assets").delete().eq("id", asset.id);
    if (rowError) {
      setError("O arquivo foi removido, mas não foi possível atualizar o catálogo.");
      return;
    }
    await loadAssets();
    setNotice("Asset removido da biblioteca.");
  }

  const visibleAssets = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    return assets.filter(asset =>
      (category === "Todos" || asset.category === category) &&
      (format === "Todos" || (format === "PPL" ? asset.file_ext.toLowerCase() === "ppl" : asset.file_ext.toLowerCase() !== "ppl")) &&
      (!term || asset.name.toLocaleLowerCase("pt-BR").includes(term) || asset.file_name.toLocaleLowerCase("pt-BR").includes(term))
    );
  }, [assets, category, format, search]);

  return (
    <section className="explorer-page assets-page">
      <div className="explorer-heading">
        <div><span className="section-kicker">NITE.NRDR / RESOURCE LIBRARY</span><h1>Biblioteca de Assets</h1><p>Projetos para o Editor de Fotos e imagens comuns em um só lugar.</p></div>
        {isAdmin ? (
          <label className="primary-button assets-upload"><FileUp size={16}/> {uploading ? "Enviando..." : "Adicionar arquivos"}
            <input type="file" accept=".ppl,.png,.jpg,.jpeg,image/png,image/jpeg" multiple onChange={addFiles} disabled={uploading}/>
          </label>
        ) : (
          <a className="primary-button assets-login" href="/login"><CircleUserRound size={16}/> Entrar como administrador</a>
        )}
      </div>

      <div className="assets-format-strip">
        <article><div className="assets-format-icon ppl-icon"><FileArchive size={19}/></div><div><strong>Projetos PPL</strong><span>Arquivos originais para importar no Editor de Fotos.</span></div><b>.PPL</b></article>
        <article><div className="assets-format-icon image-icon"><FileImage size={19}/></div><div><strong>Imagens</strong><span>Pré-visualização de imagens PNG e JPG.</span></div><b>PNG / JPG</b></article>
      </div>

      {isAdmin && <div className="assets-admin-tools">
        <label>Categoria do envio
          <select value={uploadCategory} onChange={e => setUploadCategory(e.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select>
        </label>
        <span><strong>Modo administrador</strong> · você pode publicar e remover arquivos.</span>
      </div>}
      {!isAdmin && <div className="assets-access-note">
        <strong>{userId ? "Conta conectada sem permissão administrativa" : "Biblioteca pública"}</strong>
        <span>{userId ? "Sua conta pode visualizar e baixar, mas somente a conta administradora pode alterar os arquivos." : "Qualquer visitante pode visualizar e baixar. O envio é reservado à conta administradora."}</span>
      </div>}

      <div className="assets-library-head"><div><span className="section-kicker">BIBLIOTECA COMPARTILHADA</span><h2>Assets publicados</h2></div><span className="result-count">{assets.length} {assets.length === 1 ? "arquivo" : "arquivos"}</span></div>
      <div className="assets-toolbar">
        <label className="explorer-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar arquivos..."/></label>
        <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filtrar categoria"><option>Todos</option>{categories.map(item => <option key={item}>{item}</option>)}</select>
        <select value={format} onChange={e => setFormat(e.target.value)} aria-label="Filtrar formato"><option>Todos</option><option>PPL</option><option>Imagens</option></select>
      </div>
      <div className="assets-category-row">
        {["Todos", ...categories].map(item => <button key={item} className={category === item ? "asset-category active" : "asset-category"} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      {notice && <div className="assets-notice"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Fechar aviso">×</button></div>}
      {error && <div className="api-message api-error assets-error"><strong>Não foi possível concluir</strong><span>{error}</span></div>}

      {loading ? (
        <div className="assets-empty"><RefreshCw size={25} className="spin"/><strong>Carregando biblioteca...</strong></div>
      ) : visibleAssets.length === 0 ? (
        <div className="assets-empty">
          <div className="assets-empty-icon"><FolderOpen size={29}/></div>
          <strong>{assets.length ? "Nenhum arquivo encontrado" : "Ainda não há assets publicados"}</strong>
          <p>{assets.length ? "Tente alterar a pesquisa ou os filtros." : "Quando a conta administradora publicar arquivos PPL, PNG ou JPG, eles aparecerão aqui para todos os visitantes."}</p>
          {isAdmin && <label className="primary-button assets-empty-upload"><FileUp size={15}/> Selecionar arquivos<input type="file" accept=".ppl,.png,.jpg,.jpeg,image/png,image/jpeg" multiple onChange={addFiles} disabled={uploading}/></label>}
        </div>
      ) : (
        <div className="assets-grid">{visibleAssets.map(asset => {
          const isPpl = asset.file_ext.toLowerCase() === "ppl";
          return (
            <article className="asset-card" key={asset.id}>
              <div className={isPpl ? "asset-preview asset-preview-ppl" : "asset-preview"}>
                {asset.previewUrl ? <img src={asset.previewUrl} alt={asset.name} loading="lazy"/> : <div className="asset-file-symbol"><FileArchive size={34}/><strong>PPL</strong></div>}
                <span className={isPpl ? "asset-type-tag ppl-tag" : "asset-type-tag image-tag"}>{asset.file_ext.toUpperCase()}</span>
              </div>
              <div className="asset-card-info">
                <strong title={asset.file_name}>{asset.name}</strong>
                <span>{asset.category} · {(Number(asset.file_size) / 1024).toFixed(Number(asset.file_size) < 1024 * 1024 ? 1 : 0)} {Number(asset.file_size) < 1024 * 1024 ? "KB" : "MB"}</span>
                <div className="asset-card-actions">
                  <a href={asset.downloadUrl}><Download size={14}/> Baixar original</a>
                  {isAdmin && <button onClick={() => removeAsset(asset)} aria-label={`Remover ${asset.file_name}`}><Trash2 size={14}/></button>}
                </div>
                {isPpl && <small>Para usar: baixe e importe pela aba Arquivos do Editor de Fotos.</small>}
              </div>
            </article>
          );
        })}</div>
      )}
      <div className="assets-local-note"><strong>Biblioteca compartilhada:</strong> os arquivos são armazenados no Supabase e ficam disponíveis para todos. O controle de envio e remoção é validado pelo banco de dados.</div>
    </section>
  );
}



type NewsPost = { id:string; title:string; body:string; source_url:string|null; published:boolean; created_at:string; updated_at:string };

function NewsExplorer() {
  const supabase = useMemo(() => createClient(), []);
  const [posts,setPosts] = useState<NewsPost[]>([]);
  const [isAdmin,setIsAdmin] = useState(false);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [editingId,setEditingId] = useState<string|null>(null);
  const [title,setTitle] = useState("");
  const [body,setBody] = useState("");
  const [sourceUrl,setSourceUrl] = useState("");
  const [published,setPublished] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true); setError("");
    const [userResult,postsResult] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from("news_posts").select("id,title,body,source_url,published,created_at,updated_at").order("created_at",{ascending:false})
    ]);
    setIsAdmin(userResult.data.user?.app_metadata?.role === "admin");
    if(postsResult.error){setError("Não foi possível carregar as notícias. Tente novamente.");setPosts([]);}
    else setPosts((postsResult.data ?? []) as NewsPost[]);
    setLoading(false);
  },[supabase]);
  useEffect(()=>{void loadPosts();},[loadPosts]);

  function resetEditor(){setEditingId(null);setTitle("");setBody("");setSourceUrl("");setPublished(false);}
  function startEditing(post:NewsPost){
    setEditingId(post.id);setTitle(post.title);setBody(post.body);setSourceUrl(post.source_url ?? "");setPublished(post.published);
    setNotice("");setError("");window.scrollTo({top:0,behavior:"smooth"});
  }
  async function savePost(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();if(!isAdmin || saving)return;
    const cleanTitle=title.trim(),cleanBody=body.trim(),cleanSource=sourceUrl.trim();
    if(!cleanTitle || !cleanBody){setError("Preencha o título e o conteúdo da notícia.");return;}
    if(cleanSource){try{const parsed=new URL(cleanSource);if(parsed.protocol!=="https:")throw new Error();}catch{setError("A fonte precisa ser um endereço HTTPS válido.");return;}}
    setSaving(true);setError("");setNotice("");
    const payload={title:cleanTitle,body:cleanBody,source_url:cleanSource||null,published,updated_at:new Date().toISOString()};
    const result=editingId ? await supabase.from("news_posts").update(payload).eq("id",editingId) : await supabase.from("news_posts").insert(payload);
    if(result.error)setError("Não foi possível salvar. Confirme se sua conta possui acesso administrativo.");
    else{setNotice(editingId?"Notícia atualizada.":published?"Notícia publicada.":"Rascunho salvo.");resetEditor();await loadPosts();}
    setSaving(false);
  }
  async function deletePost(post:NewsPost){
    if(!isAdmin || !window.confirm(`Excluir permanentemente "${post.title}"?`))return;
    setError("");const {error:deleteError}=await supabase.from("news_posts").delete().eq("id",post.id);
    if(deleteError){setError("Não foi possível excluir esta notícia.");return;}
    if(editingId===post.id)resetEditor();setNotice("Notícia excluída.");await loadPosts();
  }

  return <section className="explorer-page news-page">
    <div className="explorer-heading"><div><span className="section-kicker">NITE.NRDR / NEWSROOM</span><h1>Notícias</h1><p>Atualizações e publicações selecionadas para a comunidade Fortnite.</p></div>{!isAdmin && <a className="primary-button assets-login" href="/login"><CircleUserRound size={16}/> Acesso administrativo</a>}</div>
    {isAdmin ? <form className="news-admin-form" onSubmit={savePost}>
      <div className="creator-form-heading"><div><span className="section-kicker">PAINEL ADMINISTRATIVO</span><strong>{editingId?"Editar publicação":"Nova publicação"}</strong></div><span>Somente administrador</span></div>
      <label>Título<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={150} placeholder="Título da notícia" required/></label>
      <label>Conteúdo<textarea value={body} onChange={e=>setBody(e.target.value)} rows={7} maxLength={12000} placeholder="Escreva a notícia..." required/></label>
      <label>Link da fonte (opcional)<input type="url" value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} placeholder="https://..."/></label>
      <label className="news-publish-toggle"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/><span><strong>Publicar agora</strong><small>Desmarcado: salvar como rascunho, visível apenas para você.</small></span></label>
      <div className="news-form-actions"><button className="primary-button" type="submit" disabled={saving}>{saving?"Salvando...":editingId?"Salvar alterações":"Salvar notícia"} <ArrowUpRight size={15}/></button>{editingId && <button className="secondary-button" type="button" onClick={resetEditor}>Cancelar edição</button>}</div>
    </form> : <div className="assets-access-note"><strong>Feed público</strong><span>As notícias publicadas ficam disponíveis para todos. Apenas a administração pode criar, editar ou excluir publicações.</span></div>}
    {notice && <div className="assets-notice"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Fechar aviso">×</button></div>}
    {error && <div className="api-message api-error"><strong>Não foi possível concluir</strong><span>{error}</span></div>}
    <div className="assets-library-head"><div><span className="section-kicker">CENTRAL DE ATUALIZAÇÕES</span><h2>{isAdmin?"Publicações e rascunhos":"Últimas notícias"}</h2></div><span className="result-count">{posts.length} {posts.length===1?"publicação":"publicações"}</span></div>
    {loading ? <div className="assets-empty"><RefreshCw size={24} className="spin"/><strong>Carregando notícias...</strong></div> : posts.length===0 ? <div className="assets-empty"><div className="assets-empty-icon"><Newspaper size={28}/></div><strong>Nenhuma notícia por enquanto</strong><p>As publicações aparecerão aqui assim que forem cadastradas pela administração.</p></div> : <div className="news-cards">
      {posts.map(post=><article className="news-card" key={post.id}>
        <div className="news-card-top"><span>{new Date(post.created_at).toLocaleDateString("pt-BR")}</span>{isAdmin && <span className={post.published?"news-status is-published":"news-status"}>{post.published?"PUBLICADA":"RASCUNHO"}</span>}</div>
        <h3>{post.title}</h3><p className="news-card-body">{post.body}</p>
        {post.source_url && <a className="news-source-link" href={post.source_url} target="_blank" rel="noopener noreferrer">Acessar fonte original <ArrowUpRight size={14}/></a>}
        {isAdmin && <div className="news-card-actions"><button className="secondary-button" onClick={()=>startEditing(post)}>Editar</button><button className="danger-button" onClick={()=>void deletePost(post)}><Trash2 size={14}/> Excluir</button></div>}
      </article>)}
    </div>}
    <div className="assets-local-note"><strong>Controle editorial:</strong> rascunhos ficam privados. Visitantes veem somente notícias publicadas; permissões de edição e exclusão são verificadas pelo banco de dados.</div>
  </section>;
}

function NewsHomePreview({onOpen}:{onOpen:()=>void}){
  const supabase=useMemo(()=>createClient(),[]);
  const [posts,setPosts]=useState<NewsPost[]>([]);
  useEffect(()=>{let active=true;void supabase.from("news_posts").select("id,title,body,source_url,published,created_at,updated_at").eq("published",true).order("created_at",{ascending:false}).limit(2).then(({data})=>{if(active)setPosts((data??[]) as NewsPost[]);});return()=>{active=false;};},[supabase]);
  return <><div className="news-list">{posts.length?posts.map((post,index)=><article className="news-item" key={post.id}><div className={`news-mark mark-${index}`}><Database size={18}/></div><div className="news-copy"><span>NITE.NRDR · {new Date(post.created_at).toLocaleDateString("pt-BR")}</span><strong>{post.title}</strong><p>{post.body.slice(0,115)}{post.body.length>115?"…":""}</p></div><ArrowUpRight size={16} className="news-arrow"/></article>):<div className="news-home-empty">As próximas publicações aparecerão aqui.</div>}</div><button className="text-button news-home-link" onClick={onOpen}>Ver todas as notícias <ArrowUpRight size={15}/></button></>;
}

type CreatorLink = {
  id: string;
  title: string;
  url: string;
  platform: string;
  created_at: string;
};

function CreatorsExplorer() {
  const supabase = useMemo(() => createClient(), []);
  const [creators, setCreators] = useState<CreatorLink[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState("TikTok");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCreators = useCallback(async () => {
    setLoading(true);
    setError("");
    const [userResult, rowsResult] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from("creator_links").select("id,title,url,platform,created_at").order("created_at", { ascending: false })
    ]);
    setIsAdmin(userResult.data.user?.app_metadata?.role === "admin");
    if (rowsResult.error) {
      setError("Não foi possível carregar os criadores. Tente novamente.");
      setCreators([]);
    } else {
      setCreators((rowsResult.data ?? []) as CreatorLink[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadCreators();
  }, [loadCreators]);

  async function addCreator(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isAdmin || saving) return;
    const cleanTitle = title.trim();
    const cleanUrl = url.trim();
    if (!cleanTitle || !cleanUrl) return;
    try {
      const parsed = new URL(cleanUrl);
      if (parsed.protocol !== "https:") throw new Error("Use um endereço HTTPS válido.");
    } catch (validationError) {
      setError(validationError instanceof Error ? validationError.message : "Endereço inválido.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    const { error: insertError } = await supabase.from("creator_links").insert({
      title: cleanTitle,
      url: cleanUrl,
      platform
    });
    if (insertError) {
      setError("Não foi possível publicar o criador. Verifique sua permissão administrativa.");
    } else {
      setTitle("");
      setUrl("");
      setNotice("Criador adicionado à lista pública.");
      await loadCreators();
    }
    setSaving(false);
  }

  async function removeCreator(creator: CreatorLink) {
    if (!isAdmin || !window.confirm(`Remover "${creator.title}" da lista?`)) return;
    setError("");
    const { error: deleteError } = await supabase.from("creator_links").delete().eq("id", creator.id);
    if (deleteError) {
      setError("Não foi possível remover este criador.");
      return;
    }
    setNotice("Criador removido.");
    await loadCreators();
  }

  return (
    <section className="explorer-page creators-page">
      <div className="explorer-heading">
        <div>
          <span className="section-kicker">NITE.NRDR / COMMUNITY</span>
          <h1>Criadores favoritos</h1>
          <p>Canais e referências selecionados para acompanhar a comunidade Fortnite.</p>
        </div>
        {!isAdmin && <a className="primary-button assets-login" href="/login"><CircleUserRound size={16}/> Acesso administrativo</a>}
      </div>

      {isAdmin ? (
        <form className="creator-admin-form" onSubmit={addCreator}>
          <div className="creator-form-heading">
            <div><span className="section-kicker">PAINEL ADMINISTRATIVO</span><strong>Adicionar criador</strong></div>
            <span>Somente administrador</span>
          </div>
          <label>Nome do canal<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Nome do criador" maxLength={80} required/></label>
          <label>Link do canal<input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." required/></label>
          <label>Plataforma<select value={platform} onChange={e => setPlatform(e.target.value)}><option>TikTok</option><option>YouTube</option><option>Instagram</option><option>Twitch</option></select></label>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? "Publicando..." : "Adicionar à lista"} <ArrowUpRight size={15}/></button>
        </form>
      ) : (
        <div className="assets-access-note">
          <strong>Lista pública</strong>
          <span>Qualquer visitante pode consultar os canais. A inclusão e remoção são reservadas à conta administradora.</span>
        </div>
      )}

      {notice && <div className="assets-notice"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Fechar aviso">×</button></div>}
      {error && <div className="api-message api-error"><strong>Não foi possível concluir</strong><span>{error}</span></div>}

      <div className="assets-library-head">
        <div><span className="section-kicker">SELEÇÃO NITE.NRDR</span><h2>Canais cadastrados</h2></div>
        <span className="result-count">{creators.length} {creators.length === 1 ? "criador" : "criadores"}</span>
      </div>

      {loading ? (
        <div className="assets-empty"><RefreshCw size={24} className="spin"/><strong>Carregando criadores...</strong></div>
      ) : creators.length === 0 ? (
        <div className="assets-empty">
          <div className="assets-empty-icon"><Users size={28}/></div>
          <strong>Nenhum criador cadastrado</strong>
          <p>Os canais adicionados pelo administrador aparecerão aqui para todos os visitantes.</p>
        </div>
      ) : (
        <div className="creator-links-grid">
          {creators.map(creator => (
            <article className="creator-link-card" key={creator.id}>
              <div className="creator-link-avatar"><Video size={22}/></div>
              <div className="creator-link-copy"><span>{creator.platform}</span><strong>{creator.title}</strong><small>{creator.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</small></div>
              <a href={creator.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${creator.title}`}><ArrowUpRight size={17}/></a>
              {isAdmin && <button className="creator-remove" onClick={() => void removeCreator(creator)} aria-label={`Remover ${creator.title}`}><Trash2 size={15}/></button>}
            </article>
          ))}
        </div>
      )}
      <div className="assets-local-note"><strong>Curadoria manual:</strong> os canais são cadastrados pela administração do NITE.NRDR. A lista é pública e não permite envios por visitantes.</div>
    </section>
  );
}

export default function HomePage() {
  const [active, setActive] = useState("Início");
  const [query, setQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("pt-BR");
    if (!q) return sections;
    return sections.filter(s => `${s.name} ${s.description}`.toLocaleLowerCase("pt-BR").includes(q));
  }, [query]);

  const navigate = (name: string) => {
    setActive(name);
    setQuery("");
    setShowNotifications(false);
    setShowProfile(false);
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate("Início")} aria-label="Voltar ao início">
          <span className="brand-word">NITE<span>.NRDR</span></span>
          <span className="brand-caption">FORTNITE DATABASE</span>
        </button>
        <div className="side-label">MENU PRINCIPAL</div>
        <nav className="side-nav">
          <button className={`nav-link ${active === "Início" ? "selected" : ""}`} onClick={() => navigate("Início")}><Home size={18}/> Início</button>
          {sections.map(({ name, icon: Icon, color }) => (
            <button key={name} className={`nav-link ${active === name ? "selected" : ""}`} onClick={() => navigate(name)}>
              <Icon size={18} className={`icon-${color}`}/>{name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="status-dot"/><span>DATABASE • CONCEITO V1</span></div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="mobile-brand">NITE<span>.NRDR</span></div>
          <label className="search-box">
            <Search size={18}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar categorias..."/>
            <kbd>⌘ K</kbd>
          </label>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notificações" onClick={() => {setShowNotifications(!showNotifications); setShowProfile(false);}}><Bell size={19}/></button>
            <button className="profile-button" onClick={() => {setShowProfile(!showProfile); setShowNotifications(false);}}>
              <span className="avatar">T</span><span className="profile-label">Visitante</span>
            </button>
          </div>
          {showNotifications && <div className="popover"><strong>Notificações</strong><p>As atualizações importantes aparecerão aqui.</p></div>}
          {showProfile && <div className="popover profile-pop"><strong>Acesso administrativo</strong><p>Entre com a conta Google autorizada para gerenciar conteúdos e Assets.</p><a href="/login" className="text-button">Entrar com Google <ArrowUpRight size={14}/></a></div>}
        </header>

        <div className="content">
          {active === "Assets" ? (
            <AssetsExplorer/>
          ) : active === "Notícias" ? (\n            <NewsExplorer/>\n          ) : active === "Criadores" ? (
            <CreatorsExplorer/>
          ) : active === "Estatísticas" ? (
            <StatsExplorer/>
          ) : active === "Armas" || active === "Skins" || active === "Loja" ? (
            <DataExplorer mode={active}/>
          ) : active === "Início" ? (
            <>
              <section className="hero">
                <div className="hero-grid"/>
                <div className="hero-content">
                  <div className="eyebrow"><Sparkles size={13}/> FORTNITE DATABASE</div>
                  <h1>Explore o universo<br/><span>Fortnite.</span></h1>
                  <p>Informações, estatísticas, história e conteúdos em um só lugar.</p>
                  <button className="primary-button" onClick={() => navigate("Skins")}>Explorar cosméticos <ArrowUpRight size={16}/></button>
                </div>
                <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
                <div className="hero-season">NITE<span>.NRDR</span><small>SEASON HUB</small></div>
                <div className="hero-foot">TEMPORADA EM DESTAQUE <span>•</span> ARTE PROMOCIONAL A DEFINIR</div>
              </section>

              <div className="section-heading">
                <div><span className="section-kicker">NAVEGAÇÃO</span><h2>Explore</h2></div>
                <span className="muted">{sections.length} categorias</span>
              </div>
              {query && <div className="search-status">Resultados para <strong>“{query}”</strong></div>}
              <div className="category-grid">
                {filtered.map(({ name, description, icon: Icon, color }) => (
                  <button className="category-card" key={name} onClick={() => navigate(name)}>
                    <span className={`category-icon ${color}`}><Icon size={21}/></span>
                    <span className="category-copy"><strong>{name}</strong><small>{description}</small></span>
                    <ChevronRight size={17} className="card-arrow"/>
                  </button>
                ))}
                {filtered.length === 0 && <div className="empty-state">Nenhuma categoria encontrada.</div>}
              </div>

              <div className="lower-grid">
                <section className="panel news-panel">
                  <div className="panel-heading"><div><span className="section-kicker">ATUALIZAÇÕES</span><h2>Novidades</h2></div><span className="live-pill"><i/> AO VIVO</span></div>
                  <NewsHomePreview onOpen={() => navigate("Notícias")}/>
                </section>
                <section className="panel creators-panel">
                  <div className="panel-heading"><div><span className="section-kicker">COMUNIDADE</span><h2>Criadores</h2></div><span className="creator-count">TIKTOK</span></div>
                  <div className="creator-placeholder"><div className="creator-stack"><span>01</span><span>02</span><span>03</span></div><strong>Suas referências, reunidas.</strong><p>Os canais favoritos selecionados pelo criador ficarão acessíveis nesta área.</p></div>
                  <button className="text-button" onClick={() => navigate("Criadores")}>Ver criadores <ArrowUpRight size={15}/></button>
                </section>
              </div>
              <footer className="footer">NITE.NRDR <span>•</span> FORTNITE DATABASE <span className="footer-right">PROJETO EM DESENVOLVIMENTO</span></footer>
            </>
          ) : (
            <section className="placeholder-page">
              <div className="placeholder-icon"><Gamepad2 size={28}/></div>
              <span className="section-kicker">ÁREA DO APLICATIVO</span>
              <h1>{active}</h1>
              <p>Esta seção já está conectada à navegação. O próximo passo será implementar seu catálogo, filtros e integração de dados.</p>
              <button className="primary-button" onClick={() => navigate("Início")}>Voltar para Home</button>
            </section>
          )}
        </div>
      </section>

      <nav className="mobile-nav">
        <button className={active === "Início" ? "mobile-selected" : ""} onClick={() => navigate("Início")}><Home size={19}/><span>Home</span></button>
        <button onClick={() => navigate("Skins")}><Shirt size={19}/><span>Skins</span></button>
        <button onClick={() => navigate("Loja")}><ShoppingBag size={19}/><span>Loja</span></button>
        <button onClick={() => setShowProfile(!showProfile)}><CircleUserRound size={19}/><span>Perfil</span></button>
      </nav>
    </main>
  );
}
