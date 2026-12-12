import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Article } from "@/components/article";
import { emptyPost, postSchema, type Locale, type Post } from "@/lib/post";

function render(post: Post, locale: Locale = "pt") {
  return renderToStaticMarkup(createElement(Article, { post, locale }));
}

describe("Glossário do artigo", () => {
  it("mantém título, resumo e blocos sem marcadores, mesmo para termos cadastrados", () => {
    const post = emptyPost();
    post.pt.title = "IA e tokens";
    post.pt.summary = "Um PDF sobre tokens";
    post.pt.blocks = [
      { type: "paragraph", text: "Tokens, tokens e tokens." },
      { type: "quote", text: "Tokens" },
      { type: "highlight", text: "Tokens" },
      { type: "heading", text: "Tokens" },
      { type: "code", text: "const tokens = [];" },
    ];
    post.pt.glossary = [{ term: "Tokens", definition: "Unidades de texto." }];
    const html = render(post);
    expect(html).toContain("<h1>IA e tokens</h1><p>Um PDF sobre tokens</p>");
    expect(html).toContain("<p>Tokens, tokens e tokens.</p><blockquote>Tokens</blockquote>");
    expect(html).toContain("<mark>Tokens</mark></p><h2>Tokens</h2>");
    expect(html).toContain("<code>const tokens = [];</code>");
    expect(html).not.toMatch(/<button|tooltip|<abbr/);
    expect(html.match(/<dt>/g)).toHaveLength(1);
    expect(html).toContain("<dt>Tokens</dt><dd>Unidades de texto.</dd>");
    expect(html.indexOf("<dl>")).toBeGreaterThan(html.indexOf("</pre>"));
  });

  it("ordena os verbetes antes das referências e preserva a ordem no editor", () => {
    const post = emptyPost();
    post.pt.blocks = [
      { type: "paragraph", text: "Última frase." },
      { type: "heading", text: "Referências" },
      { type: "paragraph", text: "[1] Estudo. https://example.org/IA" },
    ];
    post.pt.glossary = [
      { term: "Token", definition: "Unidade de texto." },
      { term: "Árvore", definition: "Estrutura de dados." },
      { term: "Campo", definition: " " },
    ];
    const html = render(post);
    expect(html).toMatch(/Última frase\..*Glossário.*<dt>Árvore.*<dt>Token.*Referências/);
    expect(html).not.toContain("<dt>Campo");
    expect(html).toContain('<a href="https://example.org/IA">https://example.org/IA</a>');
    expect(post.pt.glossary[0].term).toBe("Token");
  });

  it("usa só os termos da edição e omite a seção quando vazia", () => {
    const post = emptyPost();
    post.pt.title = "IA, PDF e vibe coding";
    expect(render(post)).not.toContain("<dl>");
    post.pt.glossary = [];
    post.en = {
      title: "AI",
      summary: "",
      blocks: [{ type: "heading", text: "References" }],
      glossary: [{ term: "Token", definition: "A unit of text." }],
    };
    expect(render(post)).not.toContain("Glossário");
    expect(render(post, "en")).toMatch(/Glossary.*<dt>Token.*References/);
  });

  it("valida as explicações sem interpretar HTML", () => {
    const post = emptyPost();
    post.slug = "teste";
    post.pt.title = "Texto";
    expect(postSchema.parse(post)).toEqual(post);
    post.pt.glossary = [{ term: "Texto", definition: "<b>Teste</b>" }];
    expect(render(post)).toContain("&lt;b&gt;Teste&lt;/b&gt;");
    expect(postSchema.parse(post)).toEqual(post);
    post.pt.glossary[0].definition = " ";
    expect(postSchema.safeParse(post).success).toBe(false);
  });
});
