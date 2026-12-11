import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { siteUrl } from "@/lib/post";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "José Lucas · Blog", template: "%s · joselucasvo_" },
  description:
    "Bastidores dos projetos, anotações de estudo e opiniões de José Lucas sobre tecnologia.",
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};
export default function Layout({ children }: LayoutProps<"/">) {
  return <Shell locale="pt">{children}</Shell>;
}
