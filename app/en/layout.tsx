import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { siteUrl } from "@/lib/post";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "José Lucas · Blog", template: "%s · joselucasvo_" },
  description:
    "Projects, study notes and opinions on technology from José Lucas.",
};
export default function Layout({ children }: LayoutProps<"/en">) {
  return <Shell locale="en">{children}</Shell>;
}
