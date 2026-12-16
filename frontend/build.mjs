import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { CATALOGO } from "./src/catalogo.mjs";
import { paginaProdutos } from "./src/carrinho.mjs";

mkdirSync("dist/assets", { recursive: true });
cpSync("src/assets", "dist/assets", { recursive: true });
writeFileSync("dist/index.html", paginaProdutos(CATALOGO));
console.log("dist/index.html e assets gerados");
