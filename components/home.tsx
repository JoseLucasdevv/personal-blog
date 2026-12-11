import { published } from "@/lib/store";
import { postPath, topics, type Locale, type Topic } from "@/lib/post";
import { Cover, formatDate } from "./article";

export async function Home({
  locale,
  selected,
}: {
  locale: Locale;
  selected?: Topic;
}) {
  const en = locale === "en";
  const all = (await published()).filter((p) => p[locale]);
  const posts = selected ? all.filter((p) => p.topic === selected) : all;
  const featured = !selected ? posts[0] : null;
  const prefix = en ? "/en" : "";
  return (
    <main>
      <section className="intro">
        <div className="hero-copy">
          {selected ? (
            <h1>{topics[selected][en ? "en" : "label"]}</h1>
          ) : (
            <h1>
              {en ? (
                <>
                  I write about what I <i>build</i>, what I <i>study</i> and
                  what I <i>think</i> about technology.
                </>
              ) : (
                <>
                  Escrevo sobre o que eu <i>construo</i>, o que eu <i>estudo</i>{" "}
                  e o que eu <i>penso</i> de tecnologia.
                </>
              )}
            </h1>
          )}
          {!selected && (
            <p>
              {en
                ? "I'm José Lucas, a full stack developer in Teresina. Here are the stories behind my projects, my study notes and a few opinions."
                : "Sou José Lucas, desenvolvedor full stack em Teresina. Aqui ficam os bastidores dos sistemas que eu faço, minhas anotações de estudo e algumas opiniões."}
            </p>
          )}
        </div>
        {!selected && (
          <div className="portrait">
            <img
              src="/jose-lucas.webp"
              alt="José Lucas Oliveira"
              width="714"
              height="720"
            />
          </div>
        )}
      </section>
      <nav className="topics" aria-label={en ? "Topics" : "Temas"}>
        {selected && (
          <a href={prefix || "/"} className="pill reset">
            {en ? "All" : "Todos"}
          </a>
        )}
        {Object.entries(topics).map(([key, topic]) => (
          <a
            key={key}
            className="pill"
            style={{ background: topic.color }}
            aria-current={key === selected ? "page" : undefined}
            href={prefix + "/temas/" + key}
          >
            {en ? topic.en : topic.label}
          </a>
        ))}
      </nav>
      {featured && (
        <section className="featured" style={{ borderColor: featured.color }}>
          <div>
            <div className="eyeline">
              {en ? "Latest post" : "Post mais recente"}
            </div>
            <h2>
              <a href={postPath(featured.slug, locale)}>
                {featured[locale]!.title}
              </a>
            </h2>
            <p>{featured[locale]!.summary}</p>
            <a className="button" href={postPath(featured.slug, locale)}>
              {en ? "Read post" : "Ler o post"}
            </a>
          </div>
          <a
            tabIndex={-1}
            aria-hidden="true"
            href={postPath(featured.slug, locale)}
          >
            <Cover post={featured} locale={locale} />
          </a>
        </section>
      )}
      <section id="arquivo" className="archive">
        <h2>{en ? "Archive" : "Arquivo"}</h2>
        {posts.length ? (
          <div className="post-grid">
            {posts.map((p) => (
              <article key={p.id}>
                <a className="cover-link" href={postPath(p.slug, locale)}>
                  <Cover post={p} locale={locale} />
                </a>
                <time dateTime={p.publishedAt!}>
                  {formatDate(p.publishedAt!, locale)}
                </time>
                <p>{p[locale]!.summary}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>
              {en
                ? selected
                  ? "No posts on this topic yet."
                  : "English editions will appear here as they are published."
                : selected
                  ? "Ainda não há posts publicados neste tema."
                  : "O primeiro post está a caminho."}
            </p>
            <a href="/rss.xml">
              {en ? "Follow the RSS feed" : "Acompanhar por RSS"}
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
