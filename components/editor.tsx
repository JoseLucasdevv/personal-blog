"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePost, uploadImage } from "@/app/actions";
import { Article, Cover } from "./article";
import {
  blockLabels,
  topics,
  fonts,
  emptyPost,
  contrast,
  imageUrl,
  slugify,
  type Badge,
  type Post,
  type Block,
  type Edition,
  type Kind,
  type SavedPost,
  type Locale,
  type Topic,
} from "@/lib/post";
import { BadgePicker } from "./badge-picker";
import type { GlossaryEntry } from "@/lib/glossary";

function GlossaryEditor({
  entries,
  onChange,
}: {
  entries: GlossaryEntry[];
  onChange: (entries: GlossaryEntry[]) => void;
}) {
  function edit(index: number, change: Partial<GlossaryEntry>) {
    onChange(entries.map((entry, i) => i === index ? { ...entry, ...change } : entry));
  }
  return (
    <details>
      <summary>Glossário desta edição ({entries.length})</summary>
      <p>
        Termos como IA, CRM e vibe coding já têm explicações. Adicione uma expressão
        ou substitua a definição padrão neste idioma. Confira o resultado na prévia.
      </p>
      {entries.map((entry, i) => (
        <div className="block" key={i}>
          <label>
            Palavra ou expressão
            <input value={entry.term} maxLength={80}
              onChange={(e) => edit(i, { term: e.target.value })} />
          </label>
          <label>
            Explicação
            <textarea rows={2} maxLength={320} value={entry.definition}
              onChange={(e) => edit(i, { definition: e.target.value })} />
          </label>
          <div className="row">
            <button type="button" className="quiet"
              onClick={() => onChange(entries.filter((_, index) => index !== i))}>
              Remover termo
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="secondary" disabled={entries.length >= 80}
        onClick={() => onChange([...entries, { term: "", definition: "" }])}>
        Adicionar termo
      </button>
    </details>
  );
}

function ImageInput({
  asset,
  onChange,
  onUploading,
}: {
  asset: string | null;
  onChange: (id: string | null) => void;
  onUploading: (value: boolean) => void;
}) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <div className="upload">
      {asset && (
        <div className="row">
          <img
            alt="Imagem selecionada"
            src={imageUrl(asset, "c_thumb,w_100,h_100")}
          />
          <button
            type="button"
            className="quiet"
            onClick={() => onChange(null)}
          >
            Remover imagem
          </button>
        </div>
      )}
      <label>
        Enviar imagem <small>(JPEG, PNG ou WebP, até 3 MB)</small>
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (file.size > 3 * 1024 * 1024) {
              setError("Escolha uma imagem de até 3 MB.");
              return;
            }
            onUploading(true);
            start(async () => {
              setError("");
              const form = new FormData();
              form.set("file", file);
              try {
                const r = await uploadImage(form);
                if (r.asset) onChange(r.asset);
                else setError(r.error || "Falha ao enviar.");
              } catch {
                setError("Falha ao enviar a imagem.");
              } finally {
                onUploading(false);
              }
            });
          }}
        />
      </label>
      {busy && <span role="status">Enviando…</span>}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
export function Editor({ initial, catalog }: { initial?: SavedPost; catalog: Badge[] }) {
  const router = useRouter();
  const [post, setPost] = useState<Post>(initial ?? emptyPost);
  const [saved, setSaved] = useState(initial);
  const [locale, setLocale] = useState<Locale>("pt");
  const [kind, setKind] = useState<Kind>("paragraph");
  const [preview, setPreview] = useState(false);
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [creatingBadge, setCreatingBadge] = useState(false);
  const [createdBadges, setCreatedBadges] = useState<Badge[]>([]);
  const availableBadges = [...catalog, ...createdBadges.filter(
    (badge) => !catalog.some((item) => item.slug === badge.slug),
  )];
  const locked = uploading || busy || creatingBadge;
  const edition = post[locale]!;
  const tone = contrast(post.color);
  function patch(p: Partial<Post>) {
    setPost((prev) => ({ ...prev, ...p }));
  }
  function updateEdition(p: Partial<Edition>) {
    setPost((prev) => ({ ...prev, [locale]: { ...prev[locale], ...p } }));
  }
  function updateBlock(i: number, block: Block) {
    updateEdition({
      blocks: edition.blocks.map((b, j) => (j === i ? block : b)),
    });
  }
  function move(i: number, delta: number) {
    const blocks = [...edition.blocks];
    [blocks[i], blocks[i + delta]] = [blocks[i + delta], blocks[i]];
    updateEdition({ blocks });
  }
  function submit(publish: boolean) {
    for (const lang of ["pt", "en"] as const) {
      const entries = post[lang]?.glossary ?? [];
      if (entries.some((entry) => !entry.term.trim() || !entry.definition.trim())) {
        setLocale(lang);
        setPreview(false);
        setMessage("Preencha o termo e a explicação ou remova a entrada incompleta do glossário.");
        return;
      }
    }
    if (
      !publish &&
      saved?.status === "published" &&
      !window.confirm("Retirar este post do ar e salvar como rascunho?")
    )
      return;
    start(async () => {
      setMessage("");
      try {
        const result = await savePost({
          post,
          publish,
          existing: saved
            ? { id: saved.id, version: saved.version }
            : undefined,
          date: date ? new Date(date).toISOString() : undefined,
        });
        if (!result.saved) {
          setMessage(result.error || "Falha ao salvar.");
          return;
        }
        setSaved(result.saved);
        setMessage(publish ? "Post publicado." : "Rascunho salvo.");
        if (!saved) router.replace("/painel/" + result.saved.id);
      } catch {
        setMessage("Falha ao salvar. Confira a conexão e tente novamente.");
      }
    });
  }
  return (
    <>
      <div className="group-head">
        <h1>{saved ? "Editar post" : "Novo post"}</h1>
        <button
          disabled={locked}
          className="secondary"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "Voltar ao editor" : "Prévia do artigo"}
        </button>
      </div>
      <div className="row tabs">
        <button
          disabled={locked}
          className={locale === "pt" ? "" : "secondary"}
          onClick={() => setLocale("pt")}
        >
          Português
        </button>
        <button
          disabled={locked}
          className={locale === "en" ? "" : "secondary"}
          onClick={() => {
            if (!post.en) patch({ en: { title: "", summary: "", blocks: [] } });
            setLocale("en");
          }}
        >
          {post.en ? "English" : "Adicionar inglês"}
        </button>
        {locale === "en" && (
          <button
            disabled={locked}
            className="quiet"
            onClick={() => {
              if (window.confirm("Remover a tradução em inglês deste post?")) {
                patch({ en: null });
                setLocale("pt");
              }
            }}
          >
            Remover tradução
          </button>
        )}
      </div>
      {preview ? (
        <Article
          post={post}
          locale={locale}
          preview
          date={saved?.publishedAt}
          badgeCatalog={availableBadges}
        />
      ) : (
        <fieldset disabled={locked} className="editor-grid">
          <section className="editor-pane">
            <label>
              Título
              <input
                value={edition.title}
                maxLength={140}
                onChange={(e) => {
                  const title = e.target.value;
                  if (
                    locale === "pt" &&
                    !saved &&
                    (!post.slug || post.slug === slugify(edition.title))
                  )
                    patch({ slug: slugify(title) });
                  updateEdition({ title });
                }}
              />
            </label>
            <label>
              Resumo
              <textarea
                value={edition.summary}
                maxLength={320}
                rows={3}
                onChange={(e) => updateEdition({ summary: e.target.value })}
              />
            </label>
            <GlossaryEditor
              entries={edition.glossary ?? []}
              onChange={(glossary) => updateEdition({ glossary })}
            />
            <h2>Conteúdo</h2>
            {edition.blocks.map((b, i) => (
              <div className="block" key={i}>
                {b.type === "image" ? (
                  <>
                    <ImageInput
                      onUploading={setUploading}
                      asset={b.asset || null}
                      onChange={(asset) =>
                        updateBlock(i, { ...b, asset: asset || "" })
                      }
                    />
                    <label>
                      Descrição da imagem
                      <input
                        value={b.alt}
                        maxLength={300}
                        onChange={(e) =>
                          updateBlock(i, { ...b, alt: e.target.value })
                        }
                      />
                    </label>
                  </>
                ) : (
                  <label>
                    {blockLabels[b.type]}
                    <textarea
                      value={b.text}
                      rows={b.type === "paragraph" || b.type === "code" ? 4 : 2}
                      maxLength={16000}
                      onChange={(e) =>
                        updateBlock(i, { ...b, text: e.target.value })
                      }
                    />
                  </label>
                )}
                <div className="row">
                  <button
                    className="quiet"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    Subir
                  </button>
                  <button
                    className="quiet"
                    disabled={i === edition.blocks.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    Descer
                  </button>
                  <button
                    className="quiet"
                    onClick={() =>
                      updateEdition({
                        blocks: edition.blocks.filter((_, j) => j !== i),
                      })
                    }
                  >
                    Remover bloco
                  </button>
                </div>
              </div>
            ))}
            <div className="row">
              <label>
                Tipo de bloco
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as Kind)}
                >
                  {Object.entries(blockLabels).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="secondary"
                disabled={edition.blocks.length >= 80}
                onClick={() =>
                  updateEdition({
                    blocks: [
                      ...edition.blocks,
                      kind === "image"
                        ? { type: "image", asset: "", alt: "" }
                        : { type: kind, text: "" },
                    ],
                  })
                }
              >
                Adicionar bloco
              </button>
            </div>
          </section>
          <aside className="editor-pane">
            <h2>Aparência</h2>
            <label>
              Tema principal
              <select
                value={post.topic}
                onChange={(e) => {
                  const topic = e.target.value as Topic;
                  patch({
                    topic,
                    color: topics[topic].color,
                    badges: post.badges.filter((slug) => slug !== topic),
                  });
                }}
              >
                {Object.entries(topics).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <BadgePicker
              catalog={availableBadges}
              topic={post.topic}
              selected={post.badges}
              creating={creatingBadge}
              onCreating={setCreatingBadge}
              onChange={(badges) => patch({ badges })}
              onCreate={(badge) => {
                setCreatedBadges((previous) => [...previous, badge]);
                setPost((previous) => ({
                  ...previous,
                  badges: [...previous.badges, badge.slug],
                }));
              }}
            />
            <div>
              <span className="field-name">Cor da capa</span>
              <div className="swatches">
                {Object.values(topics).map((t) => (
                  <button
                    key={t.label}
                    aria-label={"Usar cor " + t.label}
                    aria-pressed={post.color === t.color}
                    style={{ background: t.color }}
                    onClick={() => patch({ color: t.color })}
                  />
                ))}
              </div>
              <div className="row">
                <input
                  type="color"
                  aria-label="Escolher cor própria"
                  value={post.color}
                  onChange={(e) => patch({ color: e.target.value })}
                />
                <input
                  aria-label="Cor hexadecimal"
                  maxLength={7}
                  value={post.color}
                  onChange={(e) => patch({ color: e.target.value })}
                />
              </div>
              <small>
                {/^#[0-9a-f]{6}$/i.test(post.color)
                  ? "Contraste " +
                    tone.ratio.toFixed(1) +
                    ":1" +
                    (tone.ratio < 4.5 ? " · Leitura fraca" : "")
                  : "Use #RRGGBB."}
              </small>
            </div>
            <label>
              Fonte do título
              <select
                value={post.font}
                onChange={(e) =>
                  patch({ font: e.target.value as Post["font"] })
                }
              >
                {fonts.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <ImageInput
              onUploading={setUploading}
              asset={post.cover}
              onChange={(cover) => patch({ cover })}
            />
            <details open>
              <summary>Prévias da capa</summary>
              <div className="cover-previews">
                <div>
                  <small>Blog e Instagram · 4:5</small>
                  <Cover post={post} locale={locale} />
                </div>
                <div>
                  <small>Link · 1200 × 630</small>
                  <Cover post={post} locale={locale} wide />
                </div>
              </div>
            </details>
            <h2>Publicação</h2>
            <label>
              Endereço do post
              <input
                value={post.slug}
                onChange={(e) => patch({ slug: e.target.value })}
              />
            </label>
            <label>
              Data de publicação
              <input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <small>
              {saved?.publishedAt
                ? "Mantém a data original se ficar em branco."
                : "Em branco, usa o momento da publicação."}
            </small>
          </aside>
        </fieldset>
      )}
      <div className="savebar">
        <button
          disabled={locked}
          className="secondary"
          onClick={() => submit(false)}
        >
          {saved?.status === "published"
            ? "Voltar a rascunho"
            : "Salvar rascunho"}
        </button>
        <button disabled={locked} onClick={() => submit(true)}>
          {saved?.status === "published" ? "Atualizar publicação" : "Publicar"}
        </button>
        <span role="status">{busy ? "Salvando…" : message}</span>
      </div>
    </>
  );
}
