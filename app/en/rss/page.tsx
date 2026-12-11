import { RssSubscription } from "@/components/rss-subscription";
import { siteUrl } from "@/lib/post";

export const metadata = { title: "Follow via RSS" };

export default function Page() {
  return <RssSubscription locale="en" address={siteUrl + "/rss.xml"} />;
}
