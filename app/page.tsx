"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, BookOpen, Bookmark, ChevronRight,
  CircleUserRound, Crosshair, Database, Gamepad2, Home, Image, Map,
  Search, Shirt, ShoppingBag, Sparkles, Users, Video, RefreshCw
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
          {active === "Armas" || active === "Skins" || active === "Loja" ? (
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
