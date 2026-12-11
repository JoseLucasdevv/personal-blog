import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { siteUrl } from "@/lib/post";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "José Lucas · Blog", template: "%s · joselucasvo_" },
  description:
    "Blog pessoal de José Lucas Oliveira. Escrevo sobre meu trabalho como engenheiro de software, ideias de negócio e experiências que me fazem pensar.",
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};
export default function Layout({ children }: LayoutProps<"/">) {
  return <Shell locale="pt">{children}</Shell>;
}
