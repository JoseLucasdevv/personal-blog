"use client";

import { useEffect, useId, useRef } from "react";

export function GlossaryTip() {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => attachGlossary(ref.current!), []);
  return <div ref={ref} id={id} className="glossary-tip" role="tooltip" hidden />;
}

// One floating definition per article, including the editor preview.
function attachGlossary(tip: HTMLDivElement) {
  const article = tip.closest("article")!;
  const controller = new AbortController();
  const { signal } = controller;
  let active: HTMLButtonElement | null = null;
  let pinned = false;

  function position() {
    if (!active) return;
    const rect = active.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) return hide();
    const center = rect.left + rect.width / 2;
    const width = tip.offsetWidth;
    const margin = 12;
    const rightLimit = document.documentElement.clientWidth - width - margin;
    const left = Math.max(margin, Math.min(center - width / 2, rightLimit));
    const aboveSpace = rect.top - margin;
    const belowSpace = window.innerHeight - rect.bottom - margin;
    const available = Math.floor(Math.max(aboveSpace, belowSpace, 0));
    tip.style.maxHeight = available + "px";
    const height = tip.offsetHeight;
    const below = aboveSpace < height && belowSpace > aboveSpace;
    tip.style.left = left + "px";
    tip.style.top = (below ? rect.bottom : rect.top - height) + "px";
    tip.style.setProperty("--point", Math.min(width - 18, Math.max(18, center - left)) + "px");
    tip.classList.toggle("below", below);
    tip.classList.toggle("scrollable", height >= available);
  }

  function hide() {
    active?.removeAttribute("aria-describedby");
    active = null;
    pinned = false;
    tip.hidden = true;
    tip.textContent = "";
  }

  function show(button: HTMLButtonElement) {
    if (active === button) return;
    hide();
    active = button;
    tip.textContent = button.getAttribute("aria-description");
    tip.hidden = false;
    tip.scrollTop = 0;
    button.setAttribute("aria-describedby", tip.id);
    position();
  }

  function term(target: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLButtonElement>(".glossary-term") : null;
  }

  article.addEventListener("pointerover", (event) => {
    const button = term(event.target);
    if (button && event.pointerType === "mouse") show(button);
  }, { signal });
  article.addEventListener("pointerout", (event) => {
    if (pinned || !active || event.pointerType !== "mouse") return;
    if (event.target !== active && event.target !== tip) return;
    if (event.relatedTarget !== active && event.relatedTarget !== tip) hide();
  }, { signal });
  article.addEventListener("focusin", (event) => {
    const button = term(event.target);
    if (button?.matches(":focus-visible")) show(button);
  }, { signal });
  article.addEventListener("focusout", (event) => {
    if (event.target === active) hide();
  }, { signal });
  article.addEventListener("click", (event) => {
    const button = term(event.target);
    if (!button) return;
    if (button === active && pinned) return hide();
    show(button);
    pinned = true;
  }, { signal });
  document.addEventListener("pointerdown", (event) => {
    if (active && event.target !== active && event.target !== tip) hide();
  }, { signal });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  }, { signal });
  window.addEventListener("scroll", position, { signal, passive: true });
  window.addEventListener("resize", position, { signal });
  return () => {
    controller.abort();
    hide();
  };
}
