// Dominio e gerador estatico da Tilt Store. Sem dependencias externas.

export function escapeHtml(valor) {
  return String(valor)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formataCentavos(centavos) {
  const negativo = centavos < 0;
  const abs = Math.abs(Math.trunc(centavos));
  const reais = Math.floor(abs / 100);
  const cents = String(abs % 100).padStart(2, "0");
  const formatado = `R$ ${reais.toLocaleString("pt-BR")},${cents}`;
  return negativo ? `-${formatado}` : formatado;
}

export function somaCarrinho(itens) {
  return itens.reduce((acc, { precoCentavos, qtd }) => acc + precoCentavos * qtd, 0);
}

function renderCardProduto(p) {
  const sku = escapeHtml(p.sku);
  const nome = escapeHtml(p.nome);
  const categoria = escapeHtml(p.categoria ?? "Geral");
  const badge = p.badge ? `<span class="badge">${escapeHtml(p.badge)}</span>` : "";
  const imagem = escapeHtml(p.imagem ?? "/assets/prod-camiseta.jpg");
  const alt = escapeHtml(p.alt ?? p.nome);
  const resumo = escapeHtml(
    p.resumo ?? "Produto selecionado do catálogo oficial Tilt Store.",
  );
  const specs = Array.isArray(p.especificacoes) ? p.especificacoes.slice(0, 2) : [];
  const specsHtml = specs
    .map((s) => `<span class="spec-chip">${escapeHtml(s.valor)}</span>`)
    .join("");

  const temPromocao =
    Number.isFinite(p.preco_original_centavos) && p.preco_original_centavos > p.preco_centavos;
  const descontoPct =
    p.desconto_percentual ??
    (temPromocao
      ? Math.round(((p.preco_original_centavos - p.preco_centavos) / p.preco_original_centavos) * 100)
      : 0);
  const precoHtml = temPromocao
    ? `<span class="card-price-label">Promoção <span class="promo-tag">-${descontoPct}%</span></span>
            <div class="card-price-row">
              <s class="card-price-old">${formataCentavos(p.preco_original_centavos)}</s>
              <strong class="card-price card-price-promo">${formataCentavos(p.preco_centavos)}</strong>
            </div>`
    : `<span class="card-price-label">À vista</span>
            <strong class="card-price">${formataCentavos(p.preco_centavos)}</strong>`;

  return `
      <article class="card" data-sku="${sku}" data-categoria="${categoria}">
        <div class="card-media">
          <img src="${imagem}" alt="${alt}" width="800" height="600" loading="lazy" decoding="async" />
          ${badge}
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-cat">${categoria}</span>
            <span class="card-sku">${sku}</span>
          </div>
          <h3 class="card-title">${nome}</h3>
          <p class="card-desc">${resumo}</p>
          ${specsHtml ? `<div class="card-specs">${specsHtml}</div>` : ""}
        </div>
        <div class="card-footer">
          <div class="card-price-wrap">
            ${precoHtml}
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-action="detalhes" data-sku="${sku}">
              Detalhes
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-action="adicionar" data-sku="${sku}">
              Adicionar
            </button>
          </div>
        </div>
      </article>`;
}

export function paginaProdutos(produtos) {
  const categoriasUnicas = [
    "Todos",
    ...new Set(produtos.map((p) => p.categoria).filter(Boolean)),
  ];
  const cardsHtml = produtos.map(renderCardProduto).join("\n");
  const filtrosHtml = categoriasUnicas
    .map(
      (cat, idx) =>
        `<button type="button" class="filter-pill${idx === 0 ? " is-active" : ""}" data-filter="${escapeHtml(cat)}" aria-pressed="${idx === 0 ? "true" : "false"}">${escapeHtml(cat)}</button>`,
    )
    .join("");

  const catalogoJson = JSON.stringify(produtos).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Tilt Store — Essenciais de Design &amp; Cotidiano</title>
  <meta name="description" content="Loja oficial Tilt Store: vestuário, acessórios e objetos de design minimalista com preços exatos em centavos." />
  <style>
    :root {
      --bg: #faf8f5;
      --surface: #ffffff;
      --surface-muted: #f3efea;
      --ink: #16161a;
      --ink-muted: #5c5b63;
      --border: #e6e0d8;
      --accent: #c85a32;
      --accent-hover: #ad4925;
      --accent-soft: #f9ebe5;
      --success: #1f6f4a;
      --radius-sm: 8px;
      --radius-md: 14px;
      --radius-lg: 22px;
      --shadow-sm: 0 1px 2px rgba(22, 22, 26, 0.05);
      --shadow-md: 0 10px 30px rgba(22, 22, 26, 0.08);
      --shadow-lg: 0 24px 60px rgba(22, 22, 26, 0.16);
      --container: 1200px;
    }

    *, *::before, *::after { box-sizing: border-box; }

    html {
      scroll-behavior: smooth;
      color-scheme: light;
    }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }

    img { display: block; max-inline-size: 100%; height: auto; }
    button, input, select { font: inherit; color: inherit; }

    .container {
      inline-size: min(100% - 2rem, var(--container));
      margin-inline: auto;
    }

    /* Barra de aviso */
    .topbar {
      background: var(--ink);
      color: #f6f3ee;
      font-size: 0.8125rem;
      text-align: center;
      padding-block: 0.45rem;
      padding-inline: 1rem;
      letter-spacing: 0.01em;
    }

    /* Header */
    .site-header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(250, 248, 245, 0.88);
      backdrop-filter: blur(12px);
      border-block-end: 1px solid var(--border);
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-block: 0.85rem;
      flex-wrap: wrap;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      text-decoration: none;
      color: var(--ink);
      font-weight: 800;
      font-size: 1.2rem;
      letter-spacing: -0.03em;
    }

    .brand-mark {
      display: grid;
      place-items: center;
      inline-size: 2rem;
      block-size: 2rem;
      border-radius: 9px;
      background: var(--ink);
      color: var(--bg);
      font-size: 0.95rem;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .nav-links a {
      text-decoration: none;
      color: var(--ink-muted);
      font-size: 0.9375rem;
      font-weight: 500;
      transition: color 0.15s ease;
    }

    .nav-links a:hover, .nav-links a:focus-visible {
      color: var(--ink);
    }

    .header-tools {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-inline-start: auto;
    }

    .search-box {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-box input {
      inline-size: clamp(10rem, 18vw, 15rem);
      padding-block: 0.5rem;
      padding-inline: 2.1rem 0.75rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 0.875rem;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .search-box input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    .search-icon {
      position: absolute;
      inset-inline-start: 0.75rem;
      color: var(--ink-muted);
      pointer-events: none;
    }

    .cart-trigger {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding-block: 0.5rem;
      padding-inline: 0.95rem;
      border-radius: 999px;
      border: 1px solid var(--ink);
      background: var(--ink);
      color: var(--surface);
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.12s ease;
    }

    .cart-trigger:hover { background: #2b2b33; }
    .cart-trigger:active { transform: scale(0.98); }

    .cart-count {
      display: inline-grid;
      place-items: center;
      min-inline-size: 1.35rem;
      block-size: 1.35rem;
      padding-inline: 0.35rem;
      border-radius: 999px;
      background: var(--accent);
      color: #fff;
      font-size: 0.75rem;
      font-variant-numeric: tabular-nums;
    }

    @media (max-width: 780px) {
      .nav-links { display: none; }
      .search-box input { inline-size: 9.5rem; }
    }

    /* Botões */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding-block: 0.7rem;
      padding-inline: 1.25rem;
      border-radius: 999px;
      border: 1px solid transparent;
      font-weight: 600;
      font-size: 0.9375rem;
      text-decoration: none;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
    }

    .btn:active { transform: scale(0.98); }

    .btn-primary {
      background: var(--accent);
      color: #ffffff;
    }

    .btn-primary:hover { background: var(--accent-hover); }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.35);
      backdrop-filter: blur(6px);
    }

    .btn-secondary:hover { background: rgba(255, 255, 255, 0.24); }

    .btn-ghost {
      background: transparent;
      border-color: var(--border);
      color: var(--ink);
    }

    .btn-ghost:hover {
      background: var(--surface-muted);
      border-color: #cfc7bc;
    }

    .btn-sm {
      padding-block: 0.48rem;
      padding-inline: 0.9rem;
      font-size: 0.84rem;
    }

    /* Hero Banner */
    .hero-wrap {
      padding-block: 1.5rem 2.5rem;
    }

    .hero {
      position: relative;
      border-radius: var(--radius-lg);
      overflow: clip;
      min-block-size: clamp(24rem, 52vw, 34rem);
      display: grid;
      align-items: center;
      background: #23201e;
      box-shadow: var(--shadow-md);
    }

    .hero-img {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      object-position: center;
    }

    .hero-scrim {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        100deg,
        rgba(18, 17, 20, 0.88) 0%,
        rgba(18, 17, 20, 0.65) 45%,
        rgba(18, 17, 20, 0.18) 100%
      );
    }

    .hero-content {
      position: relative;
      z-index: 1;
      max-inline-size: 36rem;
      padding: clamp(1.75rem, 5vw, 3.75rem);
      color: #faf8f5;
    }

    .hero-eyebrow {
      display: inline-block;
      padding-block: 0.28rem;
      padding-inline: 0.75rem;
      border-radius: 999px;
      background: rgba(200, 90, 50, 0.92);
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      margin-block-end: 1rem;
    }

    .hero h1 {
      margin: 0 0 0.9rem;
      font-size: clamp(2rem, 4.2vw, 3.25rem);
      line-height: 1.08;
      letter-spacing: -0.03em;
    }

    .hero p {
      margin: 0 0 1.65rem;
      color: rgba(250, 248, 245, 0.88);
      font-size: clamp(1rem, 1.5vw, 1.125rem);
      max-inline-size: 32rem;
    }

    .hero-ctas {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    /* Categorias em destaque */
    .categories-strip {
      padding-block: 0.5rem 2.75rem;
    }

    .section-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-block-end: 1.25rem;
      flex-wrap: wrap;
    }

    .section-head h2 {
      margin: 0;
      font-size: clamp(1.35rem, 2.5vw, 1.85rem);
      letter-spacing: -0.02em;
    }

    .section-sub {
      margin: 0.2rem 0 0;
      color: var(--ink-muted);
      font-size: 0.95rem;
    }

    .cat-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
      gap: 1rem;
    }

    .cat-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.1rem 1.25rem;
      border-radius: var(--radius-md);
      background: var(--surface);
      border: 1px solid var(--border);
      text-align: start;
      cursor: pointer;
      transition: border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
    }

    .cat-card:hover {
      border-color: var(--accent);
      transform: translateY(-2px);
      box-shadow: var(--shadow-sm);
    }

    .cat-card strong {
      display: block;
      font-size: 1rem;
      margin-block-end: 0.15rem;
    }

    .cat-card span {
      color: var(--ink-muted);
      font-size: 0.84rem;
    }

    .cat-arrow {
      inline-size: 2rem;
      block-size: 2rem;
      border-radius: 999px;
      background: var(--surface-muted);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      font-weight: 700;
    }

    /* Catálogo */
    .catalog-section {
      padding-block: 1rem 3.5rem;
    }

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      margin-block-end: 1.5rem;
      padding-block: 0.75rem;
      border-block: 1px solid var(--border);
    }

    .filter-pills {
      display: flex;
      flex-wrap: wrap;
      flex-wrap: balance;
      gap: 0.5rem;
    }

    .filter-pill {
      padding-block: 0.45rem;
      padding-inline: 0.95rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink-muted);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .filter-pill:hover {
      border-color: var(--ink);
      color: var(--ink);
    }

    .filter-pill.is-active {
      background: var(--ink);
      border-color: var(--ink);
      color: var(--surface);
    }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      margin-inline-start: auto;
    }

    .result-count {
      font-size: 0.875rem;
      color: var(--ink-muted);
      font-variant-numeric: tabular-nums;
    }

    .sort-select {
      padding-block: 0.45rem;
      padding-inline: 0.85rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 0.875rem;
      cursor: pointer;
    }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
      gap: 1.5rem;
    }

    .card {
      display: flex;
      flex-direction: column;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      overflow: clip;
      box-shadow: var(--shadow-sm);
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }

    .card:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow-md);
      border-color: #d6cec3;
    }

    .card[hidden] { display: none; }

    .card-media {
      position: relative;
      aspect-ratio: 4 / 3;
      background: var(--surface-muted);
      overflow: clip;
    }

    .card-media img {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      transition: transform 0.35s ease;
    }

    .card:hover .card-media img {
      transform: scale(1.03);
    }

    .badge {
      position: absolute;
      inset-block-start: 0.75rem;
      inset-inline-start: 0.75rem;
      padding-block: 0.25rem;
      padding-inline: 0.65rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(6px);
      color: var(--ink);
      font-size: 0.75rem;
      font-weight: 700;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .card-body {
      padding: 1.15rem 1.25rem 0.9rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .card-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-block-end: 0.4rem;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .card-cat {
      color: var(--accent);
      font-weight: 700;
    }

    .card-sku {
      color: var(--ink-muted);
      font-variant-numeric: tabular-nums;
    }

    .card-title {
      margin: 0 0 0.45rem;
      font-size: 1.125rem;
      line-height: 1.3;
      letter-spacing: -0.01em;
    }

    .card-desc {
      margin: 0 0 0.9rem;
      color: var(--ink-muted);
      font-size: 0.9rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      line-clamp: 2;
      overflow: clip;
    }

    .card-specs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-block-start: auto;
    }

    .spec-chip {
      padding-block: 0.22rem;
      padding-inline: 0.55rem;
      border-radius: 6px;
      background: var(--surface-muted);
      color: var(--ink-muted);
      font-size: 0.75rem;
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.95rem 1.25rem 1.15rem;
      border-block-start: 1px solid var(--surface-muted);
    }

    .card-price-label {
      display: block;
      font-size: 0.72rem;
      color: var(--ink-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .card-price {
      font-size: 1.18rem;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
    }

    .card-price-row {
      display: flex;
      align-items: baseline;
      gap: 0.45rem;
      flex-wrap: wrap;
    }

    .card-price-old {
      font-size: 0.84rem;
      color: var(--ink-muted);
      font-variant-numeric: tabular-nums;
    }

    .card-price-promo {
      color: var(--accent);
    }

    .promo-tag {
      display: inline-block;
      margin-inline-start: 0.25rem;
      padding: 0.1rem 0.4rem;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      vertical-align: middle;
    }

    .card-actions {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }

    .empty-state {
      text-align: center;
      padding: 3.5rem 1rem;
      background: var(--surface);
      border: 1px dashed var(--border);
      border-radius: var(--radius-md);
      color: var(--ink-muted);
    }

    /* Pilares / Sobre */
    .pillars-section {
      padding-block: 3rem;
      background: var(--surface);
      border-block: 1px solid var(--border);
    }

    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 1.5rem;
    }

    .pillar {
      padding: 1.25rem;
      border-radius: var(--radius-md);
      background: var(--bg);
      border: 1px solid var(--border);
    }

    .pillar-icon {
      display: inline-grid;
      place-items: center;
      inline-size: 2.4rem;
      block-size: 2.4rem;
      border-radius: 10px;
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 800;
      margin-block-end: 0.8rem;
    }

    .pillar h3 {
      margin: 0 0 0.35rem;
      font-size: 1.05rem;
    }

    .pillar p {
      margin: 0;
      color: var(--ink-muted);
      font-size: 0.9rem;
    }

    /* Footer */
    .site-footer {
      padding-block: 2.75rem 2rem;
      color: var(--ink-muted);
      font-size: 0.875rem;
    }

    .footer-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
      gap: 2rem;
      margin-block-end: 2rem;
    }

    .footer-grid h4 {
      margin: 0 0 0.75rem;
      color: var(--ink);
      font-size: 0.95rem;
    }

    .footer-links {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.45rem;
    }

    .footer-links a, .footer-links button {
      background: none;
      border: 0;
      padding: 0;
      color: var(--ink-muted);
      text-decoration: none;
      cursor: pointer;
      text-align: start;
    }

    .footer-links a:hover, .footer-links button:hover {
      color: var(--ink);
      text-decoration: underline;
    }

    .footer-bottom {
      padding-block-start: 1.25rem;
      border-block-start: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    /* Dialogs nativos (Produto & Carrinho) */
    dialog:modal {
      overscroll-behavior: contain;
      border: 1px solid var(--border);
      padding: 0;
      background: var(--surface);
      color: var(--ink);
      box-shadow: var(--shadow-lg);
      max-inline-size: calc(100vw - 2rem);
      max-block-size: calc(100dvb - 2rem);
      opacity: 0;
      transform: translateY(10px) scale(0.98);
      transition: opacity 0.2s ease, transform 0.2s ease, display 0.2s allow-discrete, overlay 0.2s allow-discrete;
    }

    dialog[open]:modal {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    @starting-style {
      dialog[open]:modal {
        opacity: 0;
        transform: translateY(10px) scale(0.98);
      }
    }

    dialog::backdrop {
      overflow: hidden;
      overscroll-behavior: contain;
      background: rgba(22, 22, 26, 0.56);
      backdrop-filter: blur(4px);
    }

    .modal-product {
      border-radius: var(--radius-lg);
      inline-size: min(100% - 2rem, 52rem);
      margin: auto;
      overflow: hidden auto;
    }

    .modal-product-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }

    .modal-media {
      background: var(--surface-muted);
      aspect-ratio: 4 / 3;
      inline-size: 100%;
      overflow: clip;
    }

    @media (min-width: 680px) {
      .modal-product-grid {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      }

      .modal-media {
        aspect-ratio: auto;
        block-size: 100%;
        min-block-size: 22rem;
      }
    }

    .modal-media img {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }

    .modal-body {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      min-inline-size: 0;
    }

    .modal-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }

    .modal-header > div {
      flex: 1;
      min-inline-size: 0;
    }

    .modal-header h1 {
      margin: 0;
      font-size: 1.35rem;
      line-height: 1.25;
    }

    .icon-close {
      display: grid;
      place-items: center;
      inline-size: 2.1rem;
      block-size: 2.1rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      cursor: pointer;
      flex-shrink: 0;
    }

    .icon-close:hover { background: var(--surface-muted); }

    .spec-list {
      margin: 0;
      padding: 0.75rem 0;
      border-block: 1px solid var(--border);
      display: grid;
      gap: 0.45rem;
      font-size: 0.875rem;
    }

    .spec-row {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
    }

    .spec-row dt { color: var(--ink-muted); }
    .spec-row dd { margin: 0; font-weight: 600; text-align: end; }

    /* Drawer do Carrinho */
    .cart-drawer {
      margin: 0 0 0 auto;
      inline-size: min(100vw, 27rem);
      block-size: 100dvb;
      max-block-size: 100dvb;
      max-inline-size: 100vw;
      border-radius: var(--radius-md) 0 0 var(--radius-md);
      transform: translateX(24px);
    }

    dialog[open].cart-drawer {
      display: flex;
      flex-direction: column;
      transform: translateX(0);
    }

    @starting-style {
      dialog[open].cart-drawer {
        transform: translateX(24px);
      }
    }

    .drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.15rem 1.25rem;
      border-block-end: 1px solid var(--border);
    }

    .drawer-head h1 {
      margin: 0;
      font-size: 1.15rem;
    }

    .shipping-bar {
      padding: 0.75rem 1.25rem;
      background: var(--surface-muted);
      font-size: 0.84rem;
    }

    .progress-track {
      margin-block-start: 0.4rem;
      block-size: 6px;
      border-radius: 999px;
      background: #dfd8cf;
      overflow: clip;
    }

    .progress-fill {
      block-size: 100%;
      background: var(--success);
      inline-size: 0%;
      transition: inline-size 0.25s ease;
    }

    .drawer-items {
      flex: 1;
      overflow-y: auto;
      scrollbar-gutter: stable;
      overscroll-behavior: contain;
      padding: 1rem 1.25rem;
      display: grid;
      gap: 0.9rem;
      align-content: start;
    }

    .cart-item {
      display: grid;
      grid-template-columns: 4.25rem 1fr auto;
      gap: 0.75rem;
      align-items: center;
      padding-block-end: 0.9rem;
      border-block-end: 1px solid var(--surface-muted);
    }

    .cart-item img {
      inline-size: 4.25rem;
      block-size: 3.4rem;
      object-fit: cover;
      border-radius: var(--radius-sm);
      background: var(--surface-muted);
    }

    .cart-item-title {
      margin: 0 0 0.2rem;
      font-size: 0.92rem;
      font-weight: 600;
    }

    .cart-item-price {
      font-size: 0.85rem;
      color: var(--ink-muted);
      font-variant-numeric: tabular-nums;
    }

    .qty-control {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border);
      border-radius: 999px;
      overflow: clip;
    }

    .qty-control button {
      border: 0;
      background: transparent;
      padding: 0.25rem 0.6rem;
      cursor: pointer;
    }

    .qty-control button:hover { background: var(--surface-muted); }

    .qty-control span {
      padding-inline: 0.35rem;
      font-size: 0.85rem;
      font-variant-numeric: tabular-nums;
    }

    .drawer-foot {
      padding: 1.15rem 1.25rem;
      border-block-start: 1px solid var(--border);
      background: var(--bg);
      display: grid;
      gap: 0.75rem;
    }

    .subtotal-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 1.05rem;
    }

    .subtotal-row strong {
      font-size: 1.25rem;
      font-variant-numeric: tabular-nums;
    }

    .toast {
      position: fixed;
      inset-block-end: 1.25rem;
      inset-inline-end: 1.25rem;
      z-index: 50;
      padding: 0.75rem 1.1rem;
      border-radius: 999px;
      background: var(--ink);
      color: #fff;
      font-size: 0.875rem;
      font-weight: 500;
      box-shadow: var(--shadow-md);
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }

    .toast.is-visible {
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body>
  <div class="topbar">
    <strong>Promoção especial:</strong> 10% OFF em todos os produtos · Frete grátis para todo o Brasil acima de <strong>R$ 199,00</strong>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="#topo" aria-label="Tilt Store - Página inicial">
        <span class="brand-mark" aria-hidden="true">T</span>
        <span>TILT.</span>
      </a>

      <nav aria-label="Navegação principal">
        <ul class="nav-links">
          <li><a href="#categorias">Categorias</a></li>
          <li><a href="#catalogo">Catálogo</a></li>
          <li><a href="#sobre">Diferenciais</a></li>
        </ul>
      </nav>

      <div class="header-tools">
        <label class="search-box" aria-label="Buscar produtos">
          <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </svg>
          <input id="busca-produto" type="search" placeholder="Buscar produto..." autocomplete="off" />
        </label>

        <button type="button" id="btn-abrir-carrinho" class="cart-trigger" aria-label="Abrir carrinho de compras">
          <span>Carrinho</span>
          <span id="cart-count" class="cart-count">0</span>
        </button>
      </div>
    </div>
  </header>

  <main id="topo">
    <section class="container hero-wrap" aria-label="Banner principal">
      <div class="hero">
        <img
          class="hero-img"
          src="/assets/hero-banner.jpg"
          alt="Coleção Tilt Store com mochila urbana, caneca de cerâmica artesanal e vestuário minimalista"
          width="1600"
          height="900"
          fetchpriority="high"
        />
        <div class="hero-scrim" aria-hidden="true"></div>
        <div class="hero-content">
          <span class="hero-eyebrow">Promoção · 10% OFF em toda a loja</span>
          <h1>Objetos essenciais feitos para durar.</h1>
          <p>
            Vestuário em algodão encorpado, cerâmica artesanal e acessórios urbanos com estética atemporal e transparência no valor.
          </p>
          <div class="hero-ctas">
            <a class="btn btn-primary" href="#catalogo">Explorar catálogo</a>
            <a class="btn btn-secondary" href="#sobre">Nossos materiais</a>
          </div>
        </div>
      </div>
    </section>

    <section id="categorias" class="container categories-strip" aria-labelledby="titulo-categorias">
      <div class="section-head">
        <div>
          <h2 id="titulo-categorias">Navegue por categoria</h2>
          <p class="section-sub">Selecione uma linha para filtrar o catálogo instantaneamente.</p>
        </div>
      </div>
      <div class="cat-cards">
        <button type="button" class="cat-card" data-jump-cat="Vestuário">
          <div>
            <strong>Vestuário</strong>
            <span>Algodão orgânico &amp; sarja pesada</span>
          </div>
          <span class="cat-arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" class="cat-card" data-jump-cat="Acessórios">
          <div>
            <strong>Acessórios</strong>
            <span>Mochila impermeável &amp; garrafa inox</span>
          </div>
          <span class="cat-arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" class="cat-card" data-jump-cat="Casa &amp; Escritório">
          <div>
            <strong>Casa &amp; Escritório</strong>
            <span>Cerâmica artesanal &amp; papelaria em linho</span>
          </div>
          <span class="cat-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </section>

    <section id="catalogo" class="container catalog-section" aria-labelledby="titulo-catalogo">
      <div class="section-head">
        <div>
          <h2 id="titulo-catalogo">Catálogo completo</h2>
          <p class="section-sub">Clique em qualquer item para ver especificações técnicas ou adicionar ao carrinho.</p>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="Filtrar por categoria">
          ${filtrosHtml}
        </div>
        <div class="toolbar-right">
          <span id="result-count" class="result-count">${produtos.length} produto(s)</span>
          <select id="ordenar-produtos" class="sort-select" aria-label="Ordenar produtos">
            <option value="padrao">Ordenar: Destaques</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="nome">Nome (A–Z)</option>
          </select>
        </div>
      </div>

      <div id="product-grid" class="product-grid">
        ${cardsHtml}
      </div>

      <div id="empty-state" class="empty-state" hidden>
        <p>Nenhum produto encontrado para esse filtro ou termo de busca.</p>
        <button type="button" id="btn-limpar-filtros" class="btn btn-ghost btn-sm">Limpar filtros</button>
      </div>
    </section>

    <section id="sobre" class="pillars-section" aria-labelledby="titulo-sobre">
      <div class="container">
        <div class="section-head">
          <div>
            <h2 id="titulo-sobre">Por que escolher a Tilt Store</h2>
            <p class="section-sub">Curadoria enxuta com foco em durabilidade, ergonomia e cálculo exato.</p>
          </div>
        </div>
        <div class="pillars-grid">
          <article class="pillar">
            <div class="pillar-icon" aria-hidden="true">01</div>
            <h3>Materiais de alta gramatura</h3>
            <p>Algodão 240g/m², lona encerada 16oz, aço inox 18/8 e cerâmica queimada a 1.240 °C.</p>
          </article>
          <article class="pillar">
            <div class="pillar-icon" aria-hidden="true">02</div>
            <h3>Precisão em centavos</h3>
            <p>Totais e subtotais calculados em inteiros sem arredondamentos de ponto flutuante.</p>
          </article>
          <article class="pillar">
            <div class="pillar-icon" aria-hidden="true">03</div>
            <h3>Envio ágil e protegido</h3>
            <p>Embalagem reciclável sob medida e frete grátis acima de R$ 199,00 para todo o país.</p>
          </article>
        </div>
      </div>
    </section>
  </main>

  <footer class="container site-footer">
    <div class="footer-grid">
      <div>
        <h4>TILT STORE</h4>
        <p>Essenciais de design minimalista para o trabalho, a casa e o trajeto diário.</p>
      </div>
      <div>
        <h4>Categorias</h4>
        <ul class="footer-links">
          <li><button type="button" data-jump-cat="Vestuário">Vestuário</button></li>
          <li><button type="button" data-jump-cat="Acessórios">Acessórios</button></li>
          <li><button type="button" data-jump-cat="Casa &amp; Escritório">Casa &amp; Escritório</button></li>
        </ul>
      </div>
      <div>
        <h4>Navegação</h4>
        <ul class="footer-links">
          <li><a href="#topo">Início</a></li>
          <li><a href="#catalogo">Catálogo completo</a></li>
          <li><a href="#sobre">Materiais e garantia</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Tilt Store · Demonstração estática</span>
      <span>Valores em Real (BRL)</span>
    </div>
  </footer>

  <!-- Modal de detalhes do produto -->
  <dialog id="modal-produto" class="modal-product" closedby="any" aria-labelledby="modal-produto-titulo">
    <div class="modal-product-grid">
      <div class="modal-media">
        <img id="modal-img" src="" alt="" width="800" height="600" />
      </div>
      <div class="modal-body">
        <div class="modal-header">
          <div>
            <div class="card-meta">
              <span id="modal-cat" class="card-cat"></span>
              <span id="modal-sku" class="card-sku"></span>
            </div>
            <h1 id="modal-produto-titulo"></h1>
          </div>
          <button type="button" class="icon-close" data-close-dialog="modal-produto" aria-label="Fechar detalhes">✕</button>
        </div>
        <p id="modal-desc" class="section-sub"></p>
        <dl id="modal-specs" class="spec-list"></dl>
        <div class="card-footer" style="padding: 0.75rem 0 0; border-block-start: 0;">
          <div>
            <span class="card-price-label">Preço unitário <span id="modal-promo-tag" class="promo-tag" hidden></span></span>
            <div class="card-price-row">
              <s id="modal-preco-old" class="card-price-old" hidden></s>
              <strong id="modal-preco" class="card-price"></strong>
            </div>
          </div>
          <button type="button" id="modal-btn-adicionar" class="btn btn-primary">Adicionar ao carrinho</button>
        </div>
      </div>
    </div>
  </dialog>

  <!-- Drawer do Carrinho -->
  <dialog id="modal-carrinho" class="cart-drawer" closedby="any" aria-labelledby="modal-carrinho-titulo">
    <div class="drawer-head">
      <h1 id="modal-carrinho-titulo">Seu Carrinho</h1>
      <button type="button" class="icon-close" data-close-dialog="modal-carrinho" aria-label="Fechar carrinho">✕</button>
    </div>
    <div id="shipping-bar" class="shipping-bar">
      <span id="shipping-msg">Adicione R$ 199,00 para ganhar frete grátis.</span>
      <div class="progress-track"><div id="shipping-fill" class="progress-fill"></div></div>
    </div>
    <div id="cart-items" class="drawer-items"></div>
    <div class="drawer-foot">
      <div class="subtotal-row">
        <span>Subtotal</span>
        <strong id="cart-subtotal">R$ 0,00</strong>
      </div>
      <button type="button" id="btn-finalizar" class="btn btn-primary" disabled>Finalizar pedido (simulação)</button>
    </div>
  </dialog>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script type="module">
    const PRODUTOS = ${catalogoJson};
    const FRETE_GRATIS_CENTAVOS = 19900;

    function formataCentavos(centavos) {
      const abs = Math.abs(Math.trunc(centavos));
      const reais = Math.floor(abs / 100);
      const cents = String(abs % 100).padStart(2, "0");
      return "R$ " + reais.toLocaleString("pt-BR") + "," + cents;
    }

    function somaCarrinho(itens) {
      return itens.reduce((acc, item) => acc + item.preco_centavos * item.qtd, 0);
    }

    const estado = {
      categoria: "Todos",
      busca: "",
      ordem: "padrao",
      carrinho: new Map(),
      skuModal: null,
    };

    const grid = document.getElementById("product-grid");
    const emptyState = document.getElementById("empty-state");
    const resultCount = document.getElementById("result-count");
    const searchInput = document.getElementById("busca-produto");
    const sortSelect = document.getElementById("ordenar-produtos");
    const modalProduto = document.getElementById("modal-produto");
    const modalCarrinho = document.getElementById("modal-carrinho");
    const toast = document.getElementById("toast");

    let toastTimer = null;
    function mostrarToast(msg) {
      toast.textContent = msg;
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
    }

    function aplicarFiltros() {
      const termo = estado.busca.trim().toLowerCase();
      const cards = Array.from(grid.querySelectorAll(".card"));

      const visiveis = [];
      for (const card of cards) {
        const sku = card.dataset.sku;
        const prod = PRODUTOS.find((p) => p.sku === sku);
        if (!prod) continue;
        const matchCat = estado.categoria === "Todos" || prod.categoria === estado.categoria;
        const matchBusca =
          !termo ||
          prod.nome.toLowerCase().includes(termo) ||
          prod.sku.toLowerCase().includes(termo) ||
          (prod.resumo ?? "").toLowerCase().includes(termo) ||
          (prod.categoria ?? "").toLowerCase().includes(termo);

        const mostrar = matchCat && matchBusca;
        card.hidden = !mostrar;
        if (mostrar) visiveis.push({ card, prod });
      }

      visiveis.sort((a, b) => {
        if (estado.ordem === "menor-preco") return a.prod.preco_centavos - b.prod.preco_centavos;
        if (estado.ordem === "maior-preco") return b.prod.preco_centavos - a.prod.preco_centavos;
        if (estado.ordem === "nome") return a.prod.nome.localeCompare(b.prod.nome, "pt-BR");
        return PRODUTOS.indexOf(a.prod) - PRODUTOS.indexOf(b.prod);
      });

      for (const { card } of visiveis) {
        grid.appendChild(card);
      }

      resultCount.textContent = visiveis.length + " produto(s)";
      emptyState.hidden = visiveis.length > 0;
    }

    function atualizarCarrinhoUI() {
      const itens = Array.from(estado.carrinho.values());
      const totalQtd = itens.reduce((acc, i) => acc + i.qtd, 0);
      const subtotal = somaCarrinho(itens);

      document.getElementById("cart-count").textContent = String(totalQtd);
      document.getElementById("cart-subtotal").textContent = formataCentavos(subtotal);
      document.getElementById("btn-finalizar").disabled = totalQtd === 0;

      const falta = Math.max(0, FRETE_GRATIS_CENTAVOS - subtotal);
      const pct = Math.min(100, Math.round((subtotal / FRETE_GRATIS_CENTAVOS) * 100));
      document.getElementById("shipping-fill").style.inlineSize = pct + "%";
      document.getElementById("shipping-msg").textContent =
        falta === 0 && subtotal > 0
          ? "Parabéns! Você desbloqueou frete grátis."
          : "Faltam " + formataCentavos(falta) + " para frete grátis.";

      const container = document.getElementById("cart-items");
      container.replaceChildren();

      if (itens.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "section-sub";
        vazio.textContent = "Seu carrinho está vazio. Explore o catálogo e adicione itens.";
        container.appendChild(vazio);
        return;
      }

      for (const item of itens) {
        const row = document.createElement("div");
        row.className = "cart-item";

        const img = document.createElement("img");
        img.src = item.imagem ?? "/assets/prod-camiseta.jpg";
        img.alt = item.nome;

        const info = document.createElement("div");
        const title = document.createElement("p");
        title.className = "cart-item-title";
        title.textContent = item.nome;
        const price = document.createElement("span");
        price.className = "cart-item-price";
        price.textContent = formataCentavos(item.preco_centavos * item.qtd);
        info.append(title, price);

        const ctrl = document.createElement("div");
        ctrl.className = "qty-control";
        const btnDec = document.createElement("button");
        btnDec.type = "button";
        btnDec.textContent = "−";
        btnDec.ariaLabel = "Diminuir quantidade de " + item.nome;
        btnDec.addEventListener("click", () => alterarQtd(item.sku, -1));

        const qtdSpan = document.createElement("span");
        qtdSpan.textContent = String(item.qtd);

        const btnInc = document.createElement("button");
        btnInc.type = "button";
        btnInc.textContent = "+";
        btnInc.ariaLabel = "Aumentar quantidade de " + item.nome;
        btnInc.addEventListener("click", () => alterarQtd(item.sku, 1));

        ctrl.append(btnDec, qtdSpan, btnInc);
        row.append(img, info, ctrl);
        container.appendChild(row);
      }
    }

    function adicionarAoCarrinho(sku) {
      const prod = PRODUTOS.find((p) => p.sku === sku);
      if (!prod) return;
      const atual = estado.carrinho.get(sku);
      if (atual) {
        atual.qtd += 1;
      } else {
        estado.carrinho.set(sku, { ...prod, qtd: 1 });
      }
      atualizarCarrinhoUI();
      mostrarToast(prod.nome + " adicionado ao carrinho");
    }

    function alterarQtd(sku, delta) {
      const atual = estado.carrinho.get(sku);
      if (!atual) return;
      atual.qtd += delta;
      if (atual.qtd <= 0) {
        estado.carrinho.delete(sku);
      }
      atualizarCarrinhoUI();
    }

    function abrirDetalhes(sku) {
      const prod = PRODUTOS.find((p) => p.sku === sku);
      if (!prod) return;
      estado.skuModal = sku;

      document.getElementById("modal-img").src = prod.imagem ?? "/assets/prod-camiseta.jpg";
      document.getElementById("modal-img").alt = prod.alt ?? prod.nome;
      document.getElementById("modal-cat").textContent = prod.categoria ?? "Geral";
      document.getElementById("modal-sku").textContent = prod.sku;
      document.getElementById("modal-produto-titulo").textContent = prod.nome;
      document.getElementById("modal-desc").textContent = prod.descricao ?? prod.resumo ?? "";
      const precoEl = document.getElementById("modal-preco");
      const precoOldEl = document.getElementById("modal-preco-old");
      const promoTagEl = document.getElementById("modal-promo-tag");
      const temPromocao =
        Number.isFinite(prod.preco_original_centavos) && prod.preco_original_centavos > prod.preco_centavos;
      precoEl.textContent = formataCentavos(prod.preco_centavos);
      precoEl.classList.toggle("card-price-promo", temPromocao);
      if (temPromocao) {
        const pct = prod.desconto_percentual ?? Math.round(((prod.preco_original_centavos - prod.preco_centavos) / prod.preco_original_centavos) * 100);
        precoOldEl.textContent = formataCentavos(prod.preco_original_centavos);
        precoOldEl.hidden = false;
        promoTagEl.textContent = "-" + pct + "%";
        promoTagEl.hidden = false;
      } else {
        precoOldEl.hidden = true;
        promoTagEl.hidden = true;
      }

      const specsEl = document.getElementById("modal-specs");
      specsEl.replaceChildren();
      for (const spec of prod.especificacoes ?? []) {
        const row = document.createElement("div");
        row.className = "spec-row";
        const dt = document.createElement("dt");
        dt.textContent = spec.label;
        const dd = document.createElement("dd");
        dd.textContent = spec.valor;
        row.append(dt, dd);
        specsEl.appendChild(row);
      }

      modalProduto.showModal();
    }

    function selecionarCategoria(cat) {
      estado.categoria = cat;
      for (const btn of document.querySelectorAll(".filter-pill")) {
        const ativo = btn.dataset.filter === cat;
        btn.classList.toggle("is-active", ativo);
        btn.setAttribute("aria-pressed", String(ativo));
      }
      aplicarFiltros();
    }

    // Eventos
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, sku } = btn.dataset;
      if (action === "adicionar") adicionarAoCarrinho(sku);
      if (action === "detalhes") abrirDetalhes(sku);
    });

    document.querySelector(".filter-pills").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (btn) selecionarCategoria(btn.dataset.filter);
    });

    for (const btn of document.querySelectorAll("[data-jump-cat]")) {
      btn.addEventListener("click", () => {
        selecionarCategoria(btn.dataset.jumpCat);
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
      });
    }

    searchInput.addEventListener("input", () => {
      estado.busca = searchInput.value;
      aplicarFiltros();
    });

    sortSelect.addEventListener("change", () => {
      estado.ordem = sortSelect.value;
      aplicarFiltros();
    });

    document.getElementById("btn-limpar-filtros").addEventListener("click", () => {
      searchInput.value = "";
      estado.busca = "";
      sortSelect.value = "padrao";
      estado.ordem = "padrao";
      selecionarCategoria("Todos");
    });

    document.getElementById("btn-abrir-carrinho").addEventListener("click", () => {
      atualizarCarrinhoUI();
      modalCarrinho.showModal();
    });

    document.getElementById("modal-btn-adicionar").addEventListener("click", () => {
      if (estado.skuModal) {
        adicionarAoCarrinho(estado.skuModal);
        modalProduto.close();
      }
    });

    document.getElementById("btn-finalizar").addEventListener("click", () => {
      estado.carrinho.clear();
      atualizarCarrinhoUI();
      modalCarrinho.close();
      mostrarToast("Pedido simulado com sucesso! Obrigado pela visita.");
    });

    for (const btn of document.querySelectorAll("[data-close-dialog]")) {
      btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.closeDialog)?.close();
      });
    }

    // Fallback de light-dismiss para navegadores sem suporte a <dialog closedby="any">
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, dialog); });
        dialog.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
      }
    }

    atualizarCarrinhoUI();
  </script>
</body>
</html>`;
}
