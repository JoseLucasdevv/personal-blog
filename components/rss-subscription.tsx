"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/lib/post";

export function RssSubscription({ locale, address }: { locale: Locale; address: string }) {
  const en = locale === "en";
  const field = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setMessage(en ? "Feed address copied." : "Endereço do feed copiado.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setMessage(en ? "Copy the selected address." : "Copie o endereço selecionado.");
    }
  }

  return (
    <main className="intro rss-subscription">
      <h1>{en ? "Follow via " : "Acompanhe por "}<i>RSS</i></h1>
      <p className="intro-author">
        {en
          ? "A feed reader collects new posts from the blogs you follow. To get this blog’s posts in Portuguese, copy the address below and add it as a new feed in your reader."
          : "Um leitor de RSS reúne os novos textos dos blogs que você acompanha. Para receber os meus, copie o endereço abaixo e cole na opção de adicionar um feed no seu leitor."}
      </p>
      <div className="rss-address">
        <label htmlFor="feed-address">{en ? "Feed address" : "Endereço do feed"}</label>
        <div className="row">
          <input ref={field} id="feed-address" type="url" value={address} readOnly />
          <button type="button" onClick={copyAddress}>{en ? "Copy address" : "Copiar endereço"}</button>
        </div>
        <p role="status">{message}</p>
      </div>
      <a href="/rss.xml" type="application/rss+xml">
        {en ? "Open the XML feed" : "Abrir o feed em XML"}
      </a>
    </main>
  );
}
