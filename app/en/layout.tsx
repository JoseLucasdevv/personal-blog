import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { siteUrl } from "@/lib/post";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "José Lucas · Blog", template: "%s · joselucasvo_" },
  description:
    "The personal blog of José Lucas Oliveira. I write about my work as a software engineer, business ideas and moments in my life that give me pause.",
};
export default function Layout({ children }: LayoutProps<"/en">) {
  return <Shell locale="en">{children}</Shell>;
}
