"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://epleqcgfutyotvaxplfj.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_gQf2uTyP5F6TBBPlcDoaRA_kx0aXg3h",
  { auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } }
);

type Asset = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  file_name: string;
  file_ext: string;
  object_path: string;
  file_size: number;
  created_at: string;
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function AssetsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filterCategory, setFilterCategory] = useState("Todos");
  const [filterFormat, setFilterFormat] = useState("Todos");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Selecione arquivos para começar.");
  const [busy, setBusy] = useState(false);
  const [loadingAssets, setLoadingAssets] = useState(true);

  const refreshAssets = useCallback(async () => {
    setLoadingAssets(true);
    const { data, error } = await supabase
      .from("assets")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      setStatus("Não foi possível carregar a biblioteca: " + error.message);
    } else {
      setAssets((data || []) as Asset[]);
    }
    setLoadingAssets(false);
  }, []);

  useEffect(() => {
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!alive) return;
      const current = data.user;
      setUser(current);
      setIsAdmin(current?.app_metadata?.role === "admin");
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      const current = session?.user ?? null;
      setUser(current);
      setIsAdmin(current?.app_metadata?.role === "admin");
      setAuthReady(true);
    });
    refreshAssets();
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshAssets]);

  const visibleAssets = useMemo(() => assets.filter((asset) => {
    const matchesCategory = filterCategory === "Todos" || asset.category === filterCategory;
    const ext = (asset.file_ext || "").toUpperCase();
    const matchesFormat = filterFormat === "Todos" || ext === filterFormat;
    const haystack = [asset.name, asset.description, asset.file_name].join(" ").toLocaleLowerCase("pt-BR");
    return matchesCategory && matchesFormat && haystack.includes(search.toLocaleLowerCase("pt-BR"));
  }), [assets, filterCategory, filterFormat, search]);

  async function deleteAsset(asset: Asset) {
    if (!isAdmin || !window.confirm(`Excluir "${asset.file_name}" da biblioteca?`)) return;
    setBusy(true);
    const { error: storageError } = await supabase.storage.from("nite-assets").remove([asset.object_path]);
    if (storageError) {
      setStatus("Não foi possível remover o arquivo: " + storageError.message);
      setBusy(false);
      return;
    }
    const { error: rowError } = await supabase.from("assets").delete().eq("id", asset.id);
    if (rowError) {
      setStatus("O arquivo foi removido do armazenamento, mas o registro não pôde ser excluído: " + rowError.message);
    } else {
      setStatus("Asset excluído.");
    }
    await refreshAssets();
    setBusy(false);
  }

  return (
    <main className="assets-shell">
      <header className="assets-top">
        <a href="/nite.html" className="brand"><span className="brand-mark">N</span><span><b>NITE.NRDR</b><small>FORTNITE DATABASE</small></span></a>
        <a href="/nite.html" className="back-link">← Voltar ao site</a>
      </header>

      <section className="assets-main">
        <div className="eyebrow">FORTNITE DATABASE / RESOURCE LIBRARY</div>
        <div className="heading-row">
          <div><h1>Biblioteca de Assets</h1><p>Arquivos compartilhados para criação de conteúdo.</p></div>
          <span className="version-pill">UPLOAD INDEPENDENTE</span>
        </div>

        <div className="format-grid">
          <article><b>IMAGENS</b><span>PNG, JPG e JPEG para fundos, ícones e elementos.</span></article>
          <article><b>PROJETOS</b><span>Arquivos PPL disponíveis para baixar e abrir em um editor compatível.</span></article>
        </div>

        <section className="upload-panel">
          <div className="panel-title"><div><span className="eyebrow">BIBLIOTECA DE RECURSOS</span><h2>Novos arquivos</h2></div><span className="role">GERENCIADO PELA EQUIPE</span></div>
          <p className="muted">Os novos assets são adicionados pela equipe NITE.NRDR. Consulte e baixe os arquivos disponíveis na biblioteca abaixo.</p>
        </section>

        <section className="library-panel">
          <div className="library-heading"><div><span className="eyebrow">ARQUIVOS DISPONÍVEIS</span><h2>Biblioteca</h2></div><span className="count">{visibleAssets.length} itens</span></div>
          <div className="filters">
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar assets..." aria-label="Pesquisar assets" />
            <select value={filterCategory} onChange={(event) => setFilterCategory(event.target.value)} aria-label="Filtrar por categoria"><option>Todos</option><option>Fundos</option><option>Ícones</option><option>Elementos</option><option>Modelos</option><option>Outros</option></select>
            <select value={filterFormat} onChange={(event) => setFilterFormat(event.target.value)} aria-label="Filtrar por formato"><option>Todos</option><option>PNG</option><option>JPG</option><option>JPEG</option><option>PPL</option></select>
          </div>
          {loadingAssets ? <div className="empty">Carregando biblioteca...</div> : visibleAssets.length === 0 ? <div className="empty">Nenhum asset encontrado. Os arquivos adicionados aparecerão aqui.</div> : (
            <div className="asset-grid">{visibleAssets.map((asset) => {
              const url = supabase.storage.from("nite-assets").getPublicUrl(asset.object_path).data.publicUrl;
              const isImage = ["png", "jpg", "jpeg"].includes(asset.file_ext.toLowerCase());
              return <article className="asset-card" key={asset.id}>
                <div className="asset-preview">{isImage ? <img src={url} alt="" loading="lazy" /> : <strong>{asset.file_ext.toUpperCase()}</strong>}</div>
                <div className="asset-info"><b>{asset.name}</b><small>{asset.category} · {formatSize(asset.file_size)}</small>
                  <div className="asset-actions"><a href={`${url}?download=${encodeURIComponent(asset.file_name)}`} download>↓ Baixar</a>{isAdmin && <button onClick={() => deleteAsset(asset)} disabled={busy}>Excluir</button>}</div>
                </div>
              </article>;
            })}</div>
          )}
          <p className="footnote">Os arquivos PPL são baixados para abrir em um editor compatível. A abertura depende dos aplicativos instalados no dispositivo.</p>
        </section>
      </section>

      <style jsx>{`
        :global(*){box-sizing:border-box}
        :global(body){margin:0;background:#0b0d18;color:#f1eff8;font-family:Arial,Helvetica,sans-serif}
        .assets-shell{min-height:100vh;background:radial-gradient(ellipse at 85% 0%,#292044 0,transparent 35%),#0b0d18}
        .assets-top{height:68px;padding:0 max(18px,calc((100vw - 1120px)/2));display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #292e43;background:#0e1120}
        .brand{display:flex;align-items:center;gap:11px;color:inherit;text-decoration:none}.brand-mark{width:38px;height:38px;border:1px solid #8068c6;border-radius:10px;display:grid;place-items:center;background:#211b3c;color:#d9ccff;font-size:21px;font-weight:800}.brand b,.brand small{display:block}.brand b{font-size:14px;letter-spacing:1px}.brand small{margin-top:3px;color:#8c83a9;font-size:8px;letter-spacing:1.5px}
        .back-link{color:#cbbaff;text-decoration:none;font-size:12px}.assets-main{width:min(100% - 32px,1000px);margin:36px auto 70px}.eyebrow{color:#9c8acb;font-size:9px;font-weight:700;letter-spacing:1.5px}.heading-row,.panel-title,.library-heading{display:flex;justify-content:space-between;align-items:center;gap:14px}.heading-row{margin:10px 0 22px}.heading-row h1{margin:0;font-size:clamp(25px,5vw,36px);letter-spacing:-1px}.heading-row p{margin:8px 0 0;color:#9ba2b8;font-size:13px}.version-pill,.role{padding:7px 10px;border:1px solid #393052;border-radius:20px;color:#c7b6ff;font-size:8px;letter-spacing:1px;white-space:nowrap}.role.admin{border-color:#35664f;color:#83e2ae}
        .format-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}.format-grid article,.upload-panel,.library-panel{border:1px solid #292e43;border-radius:13px;background:#14192a}.format-grid article{padding:16px}.format-grid b,.format-grid span{display:block}.format-grid b{font-size:10px;letter-spacing:1px;color:#cbbaff}.format-grid span{margin-top:7px;color:#9ba2b8;font-size:11px;line-height:1.5}
        .upload-panel,.library-panel{padding:20px;margin-top:14px}.panel-title h2,.library-heading h2{margin:6px 0 0;font-size:19px}.field-label{display:block;margin:19px 0 8px;color:#c6c8d5;font-size:11px;font-weight:600}.upload-panel select,.filters select,.filters input{width:100%;min-height:43px;padding:10px 12px;border:1px solid #343b52;border-radius:8px;background:#0e1322;color:#f1eff8;font-size:12px}.native-file-input{display:block;width:100%;min-height:54px;padding:10px;border:1px dashed #7661b5;border-radius:9px;background:#0e1322;color:#f1eff8;font-size:12px}.native-file-input::file-selector-button{margin-right:12px;padding:9px 12px;border:0;border-radius:6px;background:#342653;color:#fff;font-weight:700}.hint,.muted{color:#8f98af;font-size:10px;line-height:1.5}.selected-list{display:grid;gap:7px;margin:12px 0}.selected-list div{display:flex;justify-content:space-between;gap:12px;padding:10px;border:1px solid #30364d;border-radius:7px;background:#101526;font-size:11px}.selected-list span{overflow-wrap:anywhere}.selected-list small{flex-shrink:0;color:#a9a0c9}.primary{padding:11px 15px;border:1px solid #a58bff;border-radius:8px;background:#9275e8;color:white;font-size:11px;font-weight:700}.primary:disabled{opacity:.45}.upload-button{width:100%;margin-top:10px;min-height:44px}.status-line{display:flex;align-items:center;gap:9px;min-height:38px;margin-top:13px;padding:10px;border-radius:7px;background:#0e1322;color:#c5b8e9;font-size:10px;line-height:1.5;overflow-wrap:anywhere}.spinner{width:13px;height:13px;flex-shrink:0;border:2px solid #554879;border-top-color:#d1c1ff;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.restricted p{color:#aab1c5;font-size:12px}
        .count{color:#9ba2b8;font-size:10px}.filters{display:grid;grid-template-columns:1fr 180px 140px;gap:9px;margin:16px 0}.asset-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.asset-card{overflow:hidden;border:1px solid #292e43;border-radius:10px;background:#101526}.asset-preview{height:160px;display:grid;place-items:center;background:radial-gradient(ellipse,#343052,#111524)}.asset-preview img{width:100%;height:100%;object-fit:contain;padding:8px}.asset-preview strong{color:#c2aaff;letter-spacing:2px;font-size:17px}.asset-info{display:grid;gap:6px;padding:12px}.asset-info>b{font-size:12px;overflow-wrap:anywhere}.asset-info>small{color:#9299b1;font-size:9px}.asset-actions{display:flex;gap:8px;margin-top:5px}.asset-actions a,.asset-actions button{padding:8px 10px;border:1px solid #43365f;border-radius:6px;background:#211b3c;color:#d6caff;text-decoration:none;font-size:10px}.asset-actions button{border-color:#623b4b;background:#321d2b;color:#ffb4c5}.asset-actions button:disabled{opacity:.5}.empty{padding:35px 12px;border:1px dashed #393052;border-radius:9px;text-align:center;color:#9ba2b8;font-size:11px}.footnote{margin:17px 0 0;color:#737c95;font-size:9px;line-height:1.5}
        @media(max-width:650px){.assets-main{margin-top:24px}.heading-row{align-items:flex-start;flex-direction:column}.format-grid{grid-template-columns:1fr}.upload-panel,.library-panel{padding:15px}.filters{grid-template-columns:1fr 1fr}.filters input{grid-column:1/-1}.asset-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.asset-preview{height:125px}.version-pill{display:none}}
        @media(max-width:380px){.asset-grid{grid-template-columns:1fr}.asset-preview{height:160px}.back-link{font-size:10px}}
      `}</style>
    </main>
  );
}
