 "use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, BookOpen, Bookmark, ChevronRight,
  CircleUserRound, Crosshair, Database, ExternalLink, Gamepad2,
  Home, Image, Map, Menu, Search, Shirt, Sparkles, Users, Video, X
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
        <div className="sidebar-bottom">
          <div className="status-dot"/>
          <span>DATABASE • CONCEITO V1</span>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="mobile-brand">NITE<span>.NRDR</span></div>
          <label className="search-box">
            <Search size={18}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar armas, skins, jogadores..." />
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
          {active === "Início" ? (
            <>
              <section className="hero">
                <div className="hero-grid"/>
                <div className="hero-content">
                  <div className="eyebrow"><Sparkles size={13}/> FORTNITE DATABASE</div>
                  <h1>Explore o universo<br/><span>Fortnite.</span></h1>
                  <p>Informações, estatísticas, história e conteúdos em um só lugar.</p>
                  <button className="primary-button" onClick={() => navigate("Armas")}>Explorar banco de dados <ArrowUpRight size={16}/></button>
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
        <button onClick={() => navigate("Armas")}><Crosshair size={19}/><span>Explorar</span></button>
        <button onClick={() => navigate("Assets")}><Bookmark size={19}/><span>Salvos</span></button>
        <button onClick={() => setShowProfile(!showProfile)}><CircleUserRound size={19}/><span>Perfil</span></button>
      </nav>
    </main>
  );
}
