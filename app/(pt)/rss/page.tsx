import { RssSubscription } from "@/components/rss-subscription";
import { siteUrl } from "@/lib/post";

export const metadata = { title: "Acompanhe por RSS" };

export default function Page() {
  return <RssSubscription locale="pt" address={siteUrl + "/rss.xml"} />;
}
