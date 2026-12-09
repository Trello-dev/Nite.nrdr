"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, BookOpen, Bookmark, ChevronRight,
  CircleUserRound, Crosshair, Database, Gamepad2, Home, Image, Map,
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
  { name: "Criadores", description: "Canais favoritos do TikTok", icon: Video, color: "coral" }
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


type LocalAsset = {
  id: string;
  file: File;
  name: string;
  extension: string;
  kind: "ppl" | "image";
  category: string;
  preview: string | null;
  downloadUrl: string;
};

function AssetsExplorer() {
  const [assets, setAssets] = useState<LocalAsset[]>([]);
  const [category, setCategory] = useState("Todos");
  const [format, setFormat] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Elementos");
  const [notice, setNotice] = useState("");
  const categories = ["Fundos", "Ícones", "Elementos", "Modelos", "Outros"];

  function addFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const accepted = selected.filter(file => ["ppl", "png", "jpg", "jpeg"].includes(file.name.split(".").pop()?.toLowerCase() ?? ""));
    const next: LocalAsset[] = accepted.map(file => {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      const url = URL.createObjectURL(file);
      const kind = extension === "ppl" ? "ppl" : "image";
      return {
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
        file, name: file.name, extension: extension.toUpperCase(), kind,
        category: selectedCategory, preview: kind === "image" ? url : null, downloadUrl: url
      };
    });
    setAssets(current => [...next, ...current]);
    setNotice(next.length ? `${next.length} arquivo(s) adicionado(s) como rascunho local.` : "Selecione arquivos .ppl, .png, .jpg ou .jpeg.");
    event.target.value = "";
  }

  function removeAsset(asset: LocalAsset) {
    URL.revokeObjectURL(asset.downloadUrl);
    setAssets(current => current.filter(item => item.id !== asset.id));
  }

  const visibleAssets = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    return assets.filter(asset =>
      (category === "Todos" || asset.category === category) &&
      (format === "Todos" || (format === "PPL" ? asset.kind === "ppl" : asset.kind === "image")) &&
      (!term || asset.name.toLocaleLowerCase("pt-BR").includes(term))
    );
  }, [assets, category, format, search]);

  return (
    <section className="explorer-page assets-page">
      <div className="explorer-heading">
        <div><span className="section-kicker">NITE.NRDR / RESOURCE LIBRARY</span><h1>Biblioteca de Assets</h1><p>Projetos para o Editor de Fotos e imagens comuns em um só lugar.</p></div>
        <label className="primary-button assets-upload"><FileUp size={16}/> Adicionar arquivos<input type="file" accept=".ppl,.png,.jpg,.jpeg,image/png,image/jpeg" multiple onChange={addFiles}/></label>
      </div>

      <div className="assets-format-strip">
        <article><div className="assets-format-icon ppl-icon"><FileArchive size={19}/></div><div><strong>Projetos PPL</strong><span>Arquivos originais para importar no Editor de Fotos.</span></div><b>.PPL</b></article>
        <article><div className="assets-format-icon image-icon"><FileImage size={19}/></div><div><strong>Imagens</strong><span>Pré-visualização de imagens PNG e JPG.</span></div><b>PNG / JPG</b></article>
      </div>

      <div className="assets-library-head"><div><span className="section-kicker">SUA BIBLIOTECA</span><h2>Arquivos adicionados</h2></div><span className="result-count">{assets.length} {assets.length === 1 ? "arquivo" : "arquivos"}</span></div>
      <div className="assets-toolbar">
        <label className="explorer-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar arquivos..."/></label>
        <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filtrar categoria"><option>Todos</option>{categories.map(item => <option key={item}>{item}</option>)}</select>
        <select value={format} onChange={e => setFormat(e.target.value)} aria-label="Filtrar formato"><option>Todos</option><option>PPL</option><option>Imagens</option></select>
      </div>
      <div className="assets-category-row">{categories.map(item => <button key={item} className={selectedCategory === item ? "asset-category active" : "asset-category"} onClick={() => setSelectedCategory(item)}>{item}</button>)}</div>
      {notice && <div className="assets-notice"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Fechar aviso">×</button></div>}

      {visibleAssets.length === 0 ? (
        <div className="assets-empty">
          <div className="assets-empty-icon"><FolderOpen size={29}/></div>
          <strong>{assets.length ? "Nenhum arquivo encontrado" : "Sua biblioteca está pronta para receber arquivos"}</strong>
          <p>{assets.length ? "Tente alterar a pesquisa ou os filtros." : "Adicione arquivos .ppl, PNG ou JPG. Imagens terão prévia; arquivos PPL serão mantidos no formato original."}</p>
          {!assets.length && <label className="primary-button assets-empty-upload"><FileUp size={15}/> Selecionar arquivos<input type="file" accept=".ppl,.png,.jpg,.jpeg,image/png,image/jpeg" multiple onChange={addFiles}/></label>}
        </div>
      ) : (
        <div className="assets-grid">{visibleAssets.map(asset => (
          <article className="asset-card" key={asset.id}>
            <div className={asset.kind === "ppl" ? "asset-preview asset-preview-ppl" : "asset-preview"}>
              {asset.preview ? <img src={asset.preview} alt={asset.name}/> : <div className="asset-file-symbol"><FileArchive size={34}/><strong>PPL</strong></div>}
              <span className={asset.kind === "ppl" ? "asset-type-tag ppl-tag" : "asset-type-tag image-tag"}>{asset.extension}</span>
            </div>
            <div className="asset-card-info">
              <strong title={asset.name}>{asset.name}</strong>
              <span>{asset.category} · {(asset.file.size / 1024).toFixed(asset.file.size < 1024 * 1024 ? 1 : 0)} {asset.file.size < 1024 * 1024 ? "KB" : "MB"}</span>
              <div className="asset-card-actions"><a href={asset.downloadUrl} download={asset.name}><Download size={14}/> Baixar original</a><button onClick={() => removeAsset(asset)} aria-label={`Remover ${asset.name}`}><Trash2 size={14}/></button></div>
              {asset.kind === "ppl" && <small>Para usar: importe o arquivo pela aba Arquivos do Editor de Fotos.</small>}
            </div>
          </article>
        ))}</div>
      )}
      <div className="assets-local-note"><strong>Rascunho local:</strong> nesta etapa, os arquivos adicionados ficam apenas nesta sessão do navegador. Ainda não são publicados para outros visitantes. O armazenamento compartilhado será conectado na etapa de publicação.</div>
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
          {showProfile && <div className="popover profile-pop"><strong>Sessão de demonstração</strong><p>O login Google será conectado na próxima etapa.</p></div>}
        </header>

        <div className="content">
          {active === "Assets" ? (
            <AssetsExplorer/>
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
                  <div className="panel-heading"><div><span className="section-kicker">ATUALIZAÇÕES</span><h2>Novidades</h2></div><span className="live-pill"><i/> HÍBRIDO</span></div>
                  <div className="news-list">
                    {initialNews.map((item, i) => <article className="news-item" key={item.tag}>
                      <div className={`news-mark mark-${i}`}><Database size={18}/></div>
                      <div className="news-copy"><span>{item.tag} · {item.time}</span><strong>{item.title}</strong><p>{item.detail}</p></div>
                      <ArrowUpRight size={16} className="news-arrow"/>
                    </article>)}
                  </div>
                  <p className="panel-footnote">Conteúdo demonstrativo. Integrações e publicações administrativas serão conectadas posteriormente.</p>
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
