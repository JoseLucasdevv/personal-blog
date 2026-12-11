import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/post";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/painel", "/entrar", "/api/"] },
    ],
    sitemap: siteUrl + "/sitemap.xml",
  };
}
