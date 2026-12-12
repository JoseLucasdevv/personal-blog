import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createGlossary } from "@/lib/glossary";
import { Article } from "@/components/article";
import { emptyPost, postSchema } from "@/lib/post";

describe("Glossário do artigo", () => {
  it("marca cada ocorrência inteira, respeitando acentos, caixa de siglas e o texto original", () => {
    const text = "Eu ia dizer que a IA cria APIs. IA, Vibe Coding e integrações! áIA IA2";
    const parts = createGlossary("pt")(text);
    expect(parts.map(p => typeof p === "string" ? p : p.term).join("")).toBe(text);
    expect(parts.flatMap(p => typeof p === "string" ? [] : [p.term]))
      .toEqual(["IA", "IA", "Vibe Coding", "integrações"]);
  });

  it("prefere a expressão completa e permite redefinir termos por edição", () => {
    const split = createGlossary("pt", [
      { term: "IA como piloto", definition: "Uma expressão" },
      { term: "IA", definition: "Outra definição" },
      { term: "C++", definition: "Linguagem" },
    ]);
    expect(split("IA como piloto. IA (C++).")).toEqual([
      { term: "IA como piloto", definition: "Uma expressão" }, ". ",
      { term: "IA", definition: "Outra definição" }, " (",
      { term: "C++", definition: "Linguagem" }, ").",
    ]);
    expect(createGlossary("en")("IA e AI")).toEqual([
      "IA e ", { term: "AI", definition: expect.stringContaining("Artificial intelligence") },
    ]);
  });

  it("preserva links, e-mails e conteúdo de código", () => {
    const text = "https://example.org/IA/skill contato@bug.app www.ia.app/CRM";
    expect(createGlossary("pt")(text)).toEqual([text]);
    const post = emptyPost();
    post.pt.title = "IA";
    post.pt.summary = "IA";
    post.pt.blocks = [
      {type: "code", text: "const IA = 'skill';"},
      {type: "paragraph", text: "[1] IA. https://example.org/IA"},
      {type: "quote", text: "IA"},
      {type: "highlight", text: "IA"},
      {type: "heading", text: "IA"},
    ];
    const html = renderToStaticMarkup(createElement(Article, { post, locale: "pt" }));
    expect(html.match(/class="glossary-term"/g)).toHaveLength(6);
    expect(html).toContain('<a href="https://example.org/IA">https://example.org/IA</a>');
    expect(html).toContain("<code>const IA =");
  });

  it("aceita posts anteriores e valida as explicações novas sem interpretar HTML", () => {
    const post = emptyPost();
    post.slug = "teste";
    post.pt.title = "Texto";
    expect(postSchema.parse(post)).toEqual(post);
    post.pt.glossary = [{ term: "Texto", definition: "<b>Teste</b>" }];
    const html = renderToStaticMarkup(createElement(Article, { post, locale: "pt" }));
    expect(html).toContain("&lt;b&gt;Teste&lt;/b&gt;");
    expect(postSchema.parse(post)).toEqual(post);
    post.pt.glossary[0].definition = " ";
    expect(postSchema.safeParse(post).success).toBe(false);
  });
});
