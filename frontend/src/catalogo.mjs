export const DESCONTO_PROMOCAO_PCT = 10;

export function aplicarDesconto(precoCentavos, descontoPct = DESCONTO_PROMOCAO_PCT) {
  return Math.round((precoCentavos * (100 - descontoPct)) / 100);
}

export const CATEGORIAS = [
  "Todos",
  "Vestuário",
  "Acessórios",
  "Casa & Escritório",
];

const CATALOGO_BASE = [
  {
    sku: "CAM-01",
    nome: "Camiseta Heavyweight Algodão",
    preco_centavos: 5990,
    categoria: "Vestuário",
    badge: "Mais vendido",
    destaque: true,
    imagem: "/assets/prod-camiseta.jpg",
    alt: "Camiseta preta minimalista em algodão orgânico encorpado",
    resumo: "Malha 100% algodão orgânico 240g/m² com caimento reto e gola estruturada.",
    descricao:
      "Desenvolvida para durar várias estações sem perder a forma. Nossa camiseta essencial combina algodão orgânico penteado de alta gramatura (240g/m²), toque macio e ribana reforçada na gola para uso diário versátil.",
    especificacoes: [
      { label: "Material", valor: "100% Algodão Orgânico (240g/m²)" },
      { label: "Modelagem", valor: "Regular unissex" },
      { label: "Acabamento", valor: "Pré-encolhida e lavagem amaciada" },
    ],
  },
  {
    sku: "CAN-02",
    nome: "Caneca Cerâmica Artesanal",
    preco_centavos: 3450,
    categoria: "Casa & Escritório",
    badge: "Edição Estúdio",
    destaque: true,
    imagem: "/assets/prod-caneca.jpg",
    alt: "Caneca de cerâmica fosca em terracota e esmalte creme",
    resumo: "Grés de alta temperatura com esmaltação bicolor em terracota e creme fosco.",
    descricao:
      "Moldada em grés cerâmico de alta queima (1.240 °C), mantém a temperatura do café por mais tempo com parede espessa e base sem esmalte que valoriza a textura natural da argila.",
    especificacoes: [
      { label: "Capacidade", valor: "320 ml" },
      { label: "Material", valor: "Cerâmica grés queimada a 1.240 °C" },
      { label: "Cuidados", valor: "Segura para micro-ondas e lava-louças" },
    ],
  },
  {
    sku: "BON-03",
    nome: "Boné Sarja Estruturado",
    preco_centavos: 7900,
    categoria: "Vestuário",
    badge: "Essencial",
    destaque: false,
    imagem: "/assets/prod-bone.jpg",
    alt: "Boné estruturado em sarja de algodão tom areia",
    resumo: "Sarja de algodão 6 gomos com aba curva e fecho metálico ajustável.",
    descricao:
      "Construção clássica de 6 painéis em sarja 100% algodão com entretela frontal leve, ilhós bordados para respirabilidade e fivela traseira em latão escovado.",
    especificacoes: [
      { label: "Tecido", valor: "Sarja pesada 100% algodão" },
      { label: "Ajuste", valor: "54 cm a 61 cm (fivela metálica)" },
      { label: "Cor", valor: "Areia mineral" },
    ],
  },
  {
    sku: "MOC-04",
    nome: "Mochila Urbana Impermeável",
    preco_centavos: 12900,
    categoria: "Acessórios",
    badge: "Destaque",
    destaque: true,
    imagem: "/assets/prod-mochila.jpg",
    alt: "Mochila urbana minimalista em lona encerada carvão com detalhes em couro",
    resumo: "Lona encerada resistente à água, compartimento acolchoado para notebook de 16\".",
    descricao:
      "Projetada para o trajeto diário entre casa, escritório e viagens curtas. Traz lona de algodão encerada repelente à água, zíperes selados com puxadores em couro legítimo e costas respiráveis.",
    especificacoes: [
      { label: "Capacidade", valor: "22 litros (notebook até 16\")" },
      { label: "Material", valor: "Lona encerada 16oz + couro" },
      { label: "Dimensões", valor: "45 × 30 × 15 cm" },
    ],
  },
  {
    sku: "CAD-05",
    nome: "Caderno Linho Pontilhado A5",
    preco_centavos: 4490,
    categoria: "Casa & Escritório",
    badge: "Novo",
    destaque: false,
    imagem: "/assets/prod-caderno.jpg",
    alt: "Caderno capa dura revestido em linho bege com elástico",
    resumo: "192 páginas pontilhadas em papel pólen 100g/m² com capa dura revestida em linho.",
    descricao:
      "Abertura plana 180° para escrita confortável sem marcar o pulso. Papel marfim de 100g/m² que evita transferência de tinta, ideal para anotações, wireframes e planejamento diário.",
    especificacoes: [
      { label: "Miolo", valor: "192 páginas pontilhadas (100g/m²)" },
      { label: "Formato", valor: "A5 (14,8 × 21 cm)" },
      { label: "Extras", valor: "Fita marcadora e bolso interno" },
    ],
  },
  {
    sku: "GAR-06",
    nome: "Garrafa Térmica Inox 600ml",
    preco_centavos: 8990,
    categoria: "Acessórios",
    badge: "Novo",
    destaque: true,
    imagem: "/assets/prod-garrafa.jpg",
    alt: "Garrafa térmica fosca em aço inox na cor terracota",
    resumo: "Parede dupla com isolamento a vácuo: 24h gelada ou 12h quente sem condensar.",
    descricao:
      "Acabamento em pintura eletrostática fosca resistente a riscos e aço inoxidável 18/8 livre de BPA que não retém odores. Tampa rosqueável com vedação em silicone.",
    especificacoes: [
      { label: "Capacidade", valor: "600 ml" },
      { label: "Isolamento", valor: "24h frio / 12h quente" },
      { label: "Material", valor: "Aço inox 18/8 livre de BPA" },
    ],
  },
];

export const CATALOGO = CATALOGO_BASE.map((produto) => ({
  ...produto,
  preco_original_centavos: produto.preco_centavos,
  preco_centavos: aplicarDesconto(produto.preco_centavos),
  desconto_percentual: DESCONTO_PROMOCAO_PCT,
}));
