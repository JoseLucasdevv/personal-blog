import {
  contrast,
  imageUrl,
  topics,
  type Locale,
  type PostSummary,
} from "@/lib/post";

// The browser preview scales the same 1200 × 630 layout used by the PNG renderer.
export function ShareCover({
  post,
  locale,
  preview = false,
}: {
  post: PostSummary;
  locale: Locale;
  preview?: boolean;
}) {
  const size = (px: number) => (preview ? px / 12 + "cqw" : px);
  const title =
    post[locale]?.title || (locale === "pt" ? "Título do post" : "Post title");
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: post.color,
        color: contrast(post.color).color,
        fontFamily: post.font,
        fontWeight: 700,
      }}
    >
      <div
        style={{
          display: "flex",
          flex: 1,
          minWidth: 0,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: size(52),
        }}
      >
        <span style={{ fontSize: size(32) }}>
          {topics[post.topic][locale === "en" ? "en" : "label"]}
        </span>
        <div
          style={{
            fontSize: size(title.length > 85 ? 50 : 68),
            lineHeight: 1.04,
            wordBreak: "break-word",
          }}
        >
          {title}
        </div>
        <span style={{ fontSize: size(30) }}>joselucasvo_ · blog</span>
      </div>
      {post.cover && (
        <img
          style={{ width: size(360), height: "100%", objectFit: "cover" }}
          src={imageUrl(post.cover, "c_fill,g_auto,w_360,h_630")}
          alt=""
        />
      )}
    </div>
  );
}
