import type { ReactNode } from "react";
import type { Locale } from "@/lib/post";
import "@/app/style.css";

export function Shell({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const en = locale === "en";
  const home = en ? "/en" : "/";
  return (
    <html lang={en ? "en" : "pt-BR"}>
      <body>
        <div className="shell">
          <header className="masthead">
            <a className="brand" href={home}>
              joselucasvo_<span>blog</span>
            </a>
            <nav aria-label={en ? "Navigation" : "Navegação"}>
              <a href={home + "#arquivo"}>{en ? "Archive" : "Arquivo"}</a>
              <a href="/rss.xml">RSS</a>
              <a href="https://joselucas.dev">
                {en ? "Portfolio" : "Portfólio"}
              </a>
              <a href={en ? "/" : "/en"} hrefLang={en ? "pt-BR" : "en"}>
                {en ? "PT" : "EN"}
              </a>
            </nav>
          </header>
          {children}
          <footer>
            <a className="brand small" href={home}>
              joselucasvo_
            </a>
            <span>José Lucas Oliveira · Teresina, PI</span>
            <a href="/rss.xml">RSS</a>
          </footer>
        </div>
      </body>
    </html>
  );
}
