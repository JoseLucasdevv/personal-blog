import { ShareCover } from "./share-cover";
import type { CSSProperties } from "react";
import {
  contrast,
  imageUrl,
  postPath,
  topics,
  type Edition,
  type Locale,
  type Post,
  type PostSummary,
} from "@/lib/post";

export function appearance(p: PostSummary): CSSProperties {
  return {
    "--accent": p.color,
    "--on-accent": contrast(p.color).color,
    "--title-font": '"' + p.font + '"',
  } as CSSProperties;
}
export function Cover({
  post,
  locale,
  wide = false,
}: {
  post: PostSummary;
  locale: Locale;
  wide?: boolean;
}) {
  const title =
    post[locale]?.title || (locale === "pt" ? "Título do post" : "Post title");
  if (wide)
    return (
      <div className="share-preview">
        <ShareCover post={post} locale={locale} preview />
      </div>
    );
  return (
    <div className="cover" style={appearance(post)}>
      {post.cover && (
        <img
          className="cover-img"
          alt=""
          src={imageUrl(post.cover, "c_fill,g_auto,w_680,h_850")}
        />
      )}
      <span className="pill outline">
        {topics[post.topic][locale === "pt" ? "label" : "en"]}
      </span>
      <strong>{title}</strong>
      <span className="signature">joselucasvo_</span>
    </div>
  );
}
export function Body({ edition }: { edition: Edition }) {
  return (
    <div className="prose">
      {edition.blocks.map((b, i) => {
        switch (b.type) {
          case "paragraph": {
            const citation = b.text.match(/^(\[\d+\]\s[\s\S]*?\s)(https:\/\/[^\s]+)$/);
            if (citation) {
              return (
                <p key={i}>
                  {citation[1]}<a href={citation[2]}>{citation[2]}</a>
                </p>
              );
            }
            return <p key={i}>{b.text}</p>;
          }
          case "heading":
            return <h2 key={i}>{b.text}</h2>;
          case "highlight":
            return (
              <p key={i}>
                <mark>{b.text}</mark>
              </p>
            );
          case "number":
            return (
              <p className="big-number" key={i}>
                {b.text}
              </p>
            );
          case "quote":
            return <blockquote key={i}>{b.text}</blockquote>;
          case "code":
            return (
              <pre key={i}>
                <code>{b.text}</code>
              </pre>
            );
          case "image":
            return (
              <figure key={i}>
                <img
                  loading="lazy"
                  src={imageUrl(b.asset, "c_limit,w_680")}
                  srcSet={[680, 1360, 2040]
                    .map(
                      (w) =>
                        imageUrl(b.asset, "c_limit,w_" + w) + " " + w + "w",
                    )
                    .join(", ")}
                  sizes="(max-width: 740px) 92vw, 680px"
                  alt={b.alt}
                />
              </figure>
            );
        }
      })}
    </div>
  );
}
export function Article({
  post,
  locale,
  date,
  preview = false,
}: {
  post: Post;
  locale: Locale;
  date?: string | null;
  preview?: boolean;
}) {
  const edition = post[locale]!;
  const en = locale === "en";
  return (
    <article className="article" style={appearance(post)}>
      <div className="article-lead">
        <span className="pill accent">
          {topics[post.topic][en ? "en" : "label"]}
        </span>
        <h1>{edition.title}</h1>
        <p>{edition.summary}</p>
        <div className="byline">
          <img src="/jose-lucas.jpg" alt="" width="38" height="38" />
          <b>José Lucas Oliveira</b>
          {date && <time dateTime={date}>{formatDate(date, locale)}</time>}
          {!preview && post.en && (
            <a href={postPath(post.slug, en ? "pt" : "en")}>
              {en ? "Ler em português" : "Read in English"}
            </a>
          )}
        </div>
      </div>
      {post.cover && (
        <img
          className="article-photo"
          src={imageUrl(post.cover, "c_fill,g_auto,w_1200,h_630")}
          alt=""
        />
      )}
      <Body edition={edition} />
    </article>
  );
}
export function formatDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en", {
    dateStyle: "medium",
    timeZone: "America/Fortaleza",
  }).format(new Date(value));
}
