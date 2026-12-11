import type { ReactNode } from "react";
import type { Locale } from "@/lib/post";
import { Footer } from "@/components/footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { themeScript } from "@/lib/theme-preference";
import "@/app/style.css";
import "@/app/motion.css";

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
    <html lang={en ? "en" : "pt-BR"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="shell">
          <header className="masthead">
            <a className="brand" href={home}>
              @joselucasvo_<span>blog</span>
            </a>
            <nav aria-label={en ? "Navigation" : "Navegação"}>
              <a href={home + "#arquivo"}>{en ? "Archive" : "Arquivo"}</a>
              <a href={en ? "/en/rss" : "/rss"}>RSS</a>
              <a href="https://joselucas.dev">
                {en ? "Portfolio" : "Portfólio"}
              </a>
              <a href={en ? "/" : "/en"} hrefLang={en ? "pt-BR" : "en"}>
                {en ? "PT" : "EN"}
              </a>
              <ThemeToggle locale={locale} />
            </nav>
          </header>
          {children}
          <Footer locale={locale} home={home} />
        </div>
      </body>
    </html>
  );
}
