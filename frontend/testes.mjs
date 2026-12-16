import assert from "node:assert/strict";
import { CATALOGO, CATEGORIAS } from "./src/catalogo.mjs";
import { escapeHtml, formataCentavos, paginaProdutos, somaCarrinho } from "./src/carrinho.mjs";

const casos = [
  ["formata centavos", () => assert.equal(formataCentavos(5990), "R$ 59,90")],
  ["formata zero", () => assert.equal(formataCentavos(0), "R$ 0,00")],
  ["formata milhar", () => assert.equal(formataCentavos(123456), "R$ 1.234,56")],
  ["soma vazia", () => assert.equal(somaCarrinho([]), 0)],
  ["soma itens", () => assert.equal(somaCarrinho([{ precoCentavos: 3450, qtd: 2 }, { precoCentavos: 7900, qtd: 1 }]), 14800)],
  ["pagina lista os skus", () => {
    const html = paginaProdutos([{ sku: "CAM-01", nome: "Camiseta", preco_centavos: 5990 }]);
    assert.match(html, /data-sku="CAM-01"/);
    assert.match(html, /R\$ 59,90/);
  }],
  ["escapeHtml protege contra XSS", () => {
    const escaped = escapeHtml('<script>"alert"</script>');
    assert.equal(escaped, "&lt;script&gt;&quot;alert&quot;&lt;/script&gt;");
  }],
  ["catalogo mantem SKUs e aplica 10% de desconto em todos os produtos", () => {
    const mapa = new Map(CATALOGO.map((p) => [p.sku, p]));
    assert.equal(mapa.get("CAM-01")?.preco_original_centavos, 5990);
    assert.equal(mapa.get("CAM-01")?.preco_centavos, 5391);
    assert.equal(mapa.get("CAN-02")?.preco_original_centavos, 3450);
    assert.equal(mapa.get("CAN-02")?.preco_centavos, 3105);
    assert.equal(mapa.get("BON-03")?.preco_original_centavos, 7900);
    assert.equal(mapa.get("BON-03")?.preco_centavos, 7110);
    assert.equal(mapa.get("MOC-04")?.preco_original_centavos, 12900);
    assert.equal(mapa.get("MOC-04")?.preco_centavos, 11610);
    assert.equal(mapa.get("CAD-05")?.preco_original_centavos, 4490);
    assert.equal(mapa.get("CAD-05")?.preco_centavos, 4041);
    assert.equal(mapa.get("GAR-06")?.preco_original_centavos, 8990);
    assert.equal(mapa.get("GAR-06")?.preco_centavos, 8091);
    for (const prod of CATALOGO) {
      assert.equal(prod.desconto_percentual, 10);
      assert.ok(CATEGORIAS.includes(prod.categoria), `Categoria inválida: ${prod.categoria}`);
      assert.ok(prod.descricao.length > 20, `Descrição curta em ${prod.sku}`);
      assert.ok(prod.imagem.startsWith("/assets/"), `Imagem inválida em ${prod.sku}`);
    }
  }],
  ["pagina completa possui banner, promocao, categorias e modais", () => {
    const html = paginaProdutos(CATALOGO);
    assert.match(html, /hero-banner\.jpg/);
    assert.match(html, /fetchpriority="high"/);
    assert.match(html, /10% OFF/);
    assert.match(html, /-10%/);
    assert.match(html, /R\$ 53,91/);
    assert.match(html, /<dialog id="modal-produto"[^>]*closedby="any"/);
    assert.match(html, /<dialog id="modal-carrinho"[^>]*closedby="any"/);
    assert.match(html, /Vestuário/);
    assert.match(html, /Acessórios/);
  }],
];

let falhas = 0;
for (const [nome, fn] of casos) {
  try { fn(); console.log(`ok   ${nome}`); } catch (e) { falhas++; console.log(`FALHA ${nome}: ${e.message}`); }
}
console.log(`${falhas} falha(s)`);
process.exit(falhas === 0 ? 0 : 1);
