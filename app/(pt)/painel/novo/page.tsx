import { requireOwner } from "@/lib/auth";
import { Editor } from "@/components/editor";
import { badges } from "@/lib/store";
export default async function Page() {
  await requireOwner();
  return <Editor catalog={await badges()} />;
}
