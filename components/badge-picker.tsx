"use client";

import { useState } from "react";
import { createBadge } from "@/app/actions";
import { contrast, type Badge, type Topic } from "@/lib/post";

const initialBadge = { label: "", en: "", color: "#80aaff" };

export function BadgePicker({
  catalog,
  topic,
  selected,
  creating,
  onChange,
  onCreating,
  onCreate,
}: {
  catalog: Badge[];
  topic: Topic;
  selected: string[];
  creating: boolean;
  onChange: (badges: string[]) => void;
  onCreating: (creating: boolean) => void;
  onCreate: (badge: Badge) => void;
}) {
  const [draft, setDraft] = useState(initialBadge);
  const [message, setMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  async function addBadge() {
    onCreating(true);
    setMessage("");
    try {
      const result = await createBadge(draft);
      if (result.badge) {
        onCreate(result.badge);
        setDraft(initialBadge);
        setFormOpen(false);
        setMessage("Badge criada e selecionada neste post.");
      } else {
        setMessage(result.error);
      }
    } catch {
      setMessage("Falha ao criar a badge. Confira a conexão e tente novamente.");
    } finally {
      onCreating(false);
    }
  }

  return (
    <fieldset className="badge-picker">
      <legend>Badges adicionais</legend>
      <small>Aparecem no artigo e ajudam a encontrar o post por tema.</small>
      <div className="badge-options">
        {catalog.filter((badge) => badge.slug !== topic).map((badge) => (
          <label key={badge.slug}>
            <input
              type="checkbox"
              checked={selected.includes(badge.slug)}
              onChange={(event) => onChange(event.target.checked
                ? [...selected, badge.slug]
                : selected.filter((slug) => slug !== badge.slug))}
            />
            <span className="pill" style={{ background: badge.color, color: contrast(badge.color).color }}>
              {badge.label}
            </span>
          </label>
        ))}
      </div>
      <details open={formOpen} onToggle={(event) => setFormOpen(event.currentTarget.open)}>
        <summary>Nova badge</summary>
        <div className="badge-form">
          <label>
            Nome
            <input
              maxLength={40}
              value={draft.label}
              onChange={(event) => setDraft({ ...draft, label: event.target.value })}
            />
          </label>
          <label>
            Nome em inglês <small>Opcional</small>
            <input
              maxLength={40}
              value={draft.en}
              onChange={(event) => setDraft({ ...draft, en: event.target.value })}
            />
          </label>
          <label>
            Cor da badge
            <input
              type="color"
              value={draft.color}
              onChange={(event) => setDraft({ ...draft, color: event.target.value })}
            />
          </label>
          <button type="button" className="secondary" disabled={!draft.label.trim()} onClick={addBadge}>
            {creating ? "Criando…" : "Criar e selecionar"}
          </button>
        </div>
      </details>
      <small role="status">{message}</small>
    </fieldset>
  );
}
