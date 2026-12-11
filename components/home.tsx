import { published } from "@/lib/store";
import { builtInBadges, contrast, postPath, topicPath, type Badge, type Locale } from "@/lib/post";
import { appearance, Cover, formatDate } from "./article";
import { TiltCard } from "./tilt-card";

export async function Home({
  locale,
  selected,
}: {
  locale: Locale;
  selected?: Badge;
}) {
  const en = locale === "en";
  const all = (await published()).filter((p) => p[locale]);
  const posts = selected
    ? all.filter((p) => p.topic === selected.slug || p.badges.includes(selected.slug))
    : all;
  const filters = selected && !builtInBadges.some((badge) => badge.slug === selected.slug)
    ? [...builtInBadges, selected]
    : builtInBadges;
  const featured = !selected ? posts[0] : null;
  const prefix = en ? "/en" : "";
  return (
    <main>
      <section className={selected ? "intro" : "intro home-intro"}>
        {selected ? (
          <h1>{en ? selected.en : selected.label}</h1>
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
                ? "I like asking people what happened to an idea they told me about years ago. Sometimes they lost interest. Sometimes they actually did it and forgot to tell me. When someone asks about one of mine, it usually takes me a minute. I wanted a place to write about that, too."
                : "Gosto de perguntar que fim levou uma ideia que alguém me contou anos atrás. Às vezes a pessoa perdeu a vontade. Às vezes fez mesmo e esqueceu de me avisar. Quando me perguntam das minhas, eu costumo demorar um pouco pra responder. Queria um lugar pra escrever sobre isso também."}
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
        {filters.map((badge) => (
          <a
            key={badge.slug}
            className="pill"
            style={{ background: badge.color, color: contrast(badge.color).color }}
            aria-current={badge.slug === selected?.slug ? "page" : undefined}
            href={topicPath(badge.slug, locale)}
          >
            {en ? badge.en : badge.label}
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
