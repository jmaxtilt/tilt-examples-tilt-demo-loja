//! API da Loja de exemplo (S-0260). `--auto-teste` roda os testes de dominio e sai com codigo:
//! e o que a etapa `teste-backend` do pipeline executa dentro da imagem construida.
use axum::{routing::get, Json, Router};
use serde::Serialize;

const DESCONTO_PROMOCAO_PCT: u32 = 10;

#[derive(Serialize, Clone)]
struct Produto {
    sku: String,
    nome: String,
    preco_original_centavos: u32,
    preco_centavos: u32,
}

fn aplicar_desconto(preco_centavos: u32) -> u32 {
    preco_centavos * (100 - DESCONTO_PROMOCAO_PCT) / 100
}

fn produto_em_promocao(sku: &str, nome: &str, preco_original_centavos: u32) -> Produto {
    Produto {
        sku: sku.into(),
        nome: nome.into(),
        preco_original_centavos,
        preco_centavos: aplicar_desconto(preco_original_centavos),
    }
}

fn catalogo() -> Vec<Produto> {
    vec![
        produto_em_promocao("CAM-01", "Camiseta", 5990),
        produto_em_promocao("CAN-02", "Caneca", 3450),
        produto_em_promocao("BON-03", "Bone", 7900),
        produto_em_promocao("MOC-04", "Mochila", 12900),
    ]
}

/// Total de um carrinho, em centavos. Inteiro de proposito: dinheiro nao e float.
fn total(itens: &[(String, u32)]) -> u32 {
    let cat = catalogo();
    itens
        .iter()
        .map(|(sku, qtd)| {
            cat.iter()
                .find(|p| &p.sku == sku)
                .map(|p| p.preco_centavos * qtd)
                .unwrap_or(0)
        })
        .sum()
}

async fn health() -> &'static str {
    "ok"
}

async fn produtos() -> Json<Vec<Produto>> {
    Json(catalogo())
}

fn auto_teste() -> i32 {
    type CasoTeste<'a> = (&'a str, Vec<(String, u32)>, u32);
    let mut falhas = 0;
    let casos: Vec<CasoTeste<'_>> = vec![
        ("carrinho vazio", vec![], 0),
        ("uma camiseta com 10% off", vec![("CAM-01".into(), 1)], 5391),
        (
            "duas canecas e um bone com 10% off",
            vec![("CAN-02".into(), 2), ("BON-03".into(), 1)],
            13320,
        ),
        ("sku inexistente vale zero", vec![("XXX-99".into(), 3)], 0),
        ("uma mochila com 10% off", vec![("MOC-04".into(), 1)], 11610),
    ];
    for (nome, itens, esperado) in casos {
        let obtido = total(&itens);
        if obtido == esperado {
            println!("ok   {nome}: {obtido}");
        } else {
            println!("FALHA {nome}: esperado {esperado}, obtido {obtido}");
            falhas += 1;
        }
    }
    if catalogo().len() != 4 {
        println!("FALHA catalogo: esperava 4 produtos");
        falhas += 1;
    }
    falhas
}

#[tokio::main]
async fn main() {
    if std::env::args().any(|a| a == "--auto-teste") {
        let falhas = auto_teste();
        println!("{} falha(s)", falhas);
        std::process::exit(if falhas == 0 { 0 } else { 1 });
    }
    let app = Router::new()
        .route("/health", get(health))
        .route("/produtos", get(produtos));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080")
        .await
        .expect("porta 8080");
    println!("loja-api em :8080");
    axum::serve(listener, app).await.expect("servidor");
}
