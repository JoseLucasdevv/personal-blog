"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setTrash } from "@/app/actions";
import { topics, postPath, type SavedPost } from "@/lib/post";
import { formatDate } from "./article";

const statuses = {
  draft: "Rascunho",
  published: "Publicado",
  trash: "Lixeira",
} as const;
type Item = Pick<
  SavedPost,
  "id" | "slug" | "status" | "version" | "topic" | "updatedAt"
> & { title: string; en: boolean };
export function PostList({ posts }: { posts: Item[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("active");
  const [error, setError] = useState("");
  const [busy, transition] = useTransition();
  const router = useRouter();
  function toggle(p: Item) {
    const restore = p.status === "trash";
    if (
      !restore &&
      !window.confirm(
        "Mover “" +
          p.title +
          "” para a lixeira? Se estiver publicado, ele sairá do ar. Você tem 30 dias para restaurá-lo.",
      )
    )
      return;
    transition(async () => {
      try {
        const r = await setTrash({ id: p.id, version: p.version, restore });
        setError(r.error || "");
        if (r.ok) router.refresh();
      } catch {
        setError("Não foi possível atualizar a lista.");
      }
    });
  }
  const visible = posts.filter(
    (p) =>
      (filter === "active" ? p.status !== "trash" : p.status === filter) &&
      p.title.toLocaleLowerCase("pt").includes(query.toLocaleLowerCase("pt")),
  );
  return (
    <section>
      <div className="filters">
        <label>
          Buscar por título
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="active">Todos os ativos</option>
            {Object.entries(statuses).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {visible.length === 0 ? (
        <p className="empty">Nenhum post encontrado.</p>
      ) : (
        <ul className="post-list">
          {visible.map((p) => (
            <li key={p.id}>
              <div className="post-info">
                <span
                  className="pill"
                  style={{ background: topics[p.topic].color }}
                >
                  {topics[p.topic].label}
                </span>
                <span>
                  {statuses[p.status]} · {p.en ? "PT / EN" : "PT"}
                </span>
              </div>
              <h2>{p.title}</h2>
              <time dateTime={p.updatedAt}>
                Atualizado em {formatDate(p.updatedAt, "pt")}
              </time>
              <div className="row">
                {p.status !== "trash" && <a href={"/painel/" + p.id}>Editar</a>}
                {p.status === "published" && (
                  <a href={postPath(p.slug)}>Ver no blog</a>
                )}
                <button
                  className="quiet"
                  disabled={busy}
                  onClick={() => toggle(p)}
                >
                  {p.status === "trash"
                    ? "Restaurar rascunho"
                    : "Mover para a lixeira"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
