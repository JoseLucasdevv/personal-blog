import { published } from "@/lib/store";
import { postPath, topics, type Locale, type Topic } from "@/lib/post";
import { appearance, Cover, formatDate } from "./article";
import { TiltCard } from "./tilt-card";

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
      <section className={selected ? "intro" : "intro home-intro"}>
        {selected ? (
          <h1>{topics[selected][en ? "en" : "label"]}</h1>
        ) : (
          <h1>
            {en ? (
              <>
                I was still <i>thinking</i> about it on the way home.
              </>
            ) : (
              <>
                Fiquei <i>pensando</i> nisso no caminho de volta.
              </>
            )}
          </h1>
        )}
        {!selected && (
          <>
            <p className="intro-author">
              {en
                ? "I’m José Lucas Oliveira. I’ve worked as a software engineer for over three years. If we sat down for coffee, I’d probably start by telling you about a project. Ten minutes later, we might be wondering why an idea that sounded so promising never took off. I started this blog to see where those conversations go."
                : "Sou José Lucas Oliveira. Trabalho como engenheiro de software há mais de três anos. Se a gente sentasse pra tomar um café, eu provavelmente começaria te contando de um projeto. Dez minutos depois, talvez a gente estivesse tentando entender por que uma ideia tão boa ficou só no papel. Abri este blog pra ver aonde essas conversas vão."}
            </p>
            <div className="portrait-stage" aria-hidden="true">
              <TiltCard className="portrait-card">
                <div className="portrait-print">
                  <img
                    src="/jose-lucas-casual.webp"
                    alt=""
                    width="512"
                    height="512"
                  />
                </div>
              </TiltCard>
            </div>
          </>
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
        <section className="featured" style={appearance(featured)}>
          <div className="featured-copy">
            <div className="eyeline">
              {en ? "Latest post" : "Post mais recente"}
            </div>
            <h2>
              <a href={postPath(featured.slug, locale)}>
                {featured[locale]!.title}
              </a>
            </h2>
            <p>{featured[locale]!.summary}</p>
            <a
              className="button read-button"
              href={postPath(featured.slug, locale)}
            >
              {en ? "Read post" : "Ler o post"}
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
          <TiltCard className="featured-cover">
            <a
              className="cover-link"
              tabIndex={-1}
              aria-hidden="true"
              href={postPath(featured.slug, locale)}
            >
              <Cover post={featured} locale={locale} />
            </a>
          </TiltCard>
        </section>
      )}
      <section id="arquivo" className="archive">
        <h2>{en ? "Archive" : "Arquivo"}</h2>
        {posts.length ? (
          <div className="post-grid">
            {posts.map((p) => (
              <article key={p.id}>
                <TiltCard className="post-cover">
                  <a className="cover-link" href={postPath(p.slug, locale)}>
                    <Cover post={p} locale={locale} />
                  </a>
                </TiltCard>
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
            <a className="button secondary read-button" href={prefix + "/rss"}>
              {en ? "Follow the RSS feed" : "Acompanhar por RSS"}
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
