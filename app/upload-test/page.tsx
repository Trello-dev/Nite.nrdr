"use client";

import { useState } from "react";

export default function UploadTestPage() {
  const [message, setMessage] = useState("Aguardando seleção. Nenhum arquivo recebido.");

  return (
    <main style={{ minHeight: "100vh", padding: 24, background: "#0b0d18", color: "#f1eff8", fontFamily: "system-ui, sans-serif" }}>
      <section style={{ maxWidth: 520, margin: "8vh auto", padding: 24, border: "1px solid #393052", borderRadius: 14, background: "#14192a" }}>
        <h1>Teste do seletor de arquivos</h1>
        <p>Esta página verifica se o Chrome consegue devolver um arquivo escolhido no Android. Nenhum arquivo será enviado ou armazenado.</p>
        <label htmlFor="file-test">Escolha um PNG ou JPG:</label>
        <input
          id="file-test"
          type="file"
          accept="image/png,image/jpeg"
          style={{ display: "block", width: "100%", margin: "20px 0", padding: 14, color: "white" }}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            setMessage(file
              ? `SUCESSO: o navegador retornou o arquivo.\nNome: ${file.name}\nTamanho: ${file.size} bytes\nTipo: ${file.type || "(não informado)"}`
              : "O evento foi recebido, mas nenhum arquivo foi retornado.");
          }}
        />
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 14, background: "#0e1322", borderRadius: 8 }}>{message}</pre>
      </section>
    </main>
  );
}
