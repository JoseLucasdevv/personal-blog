import { requireOwner } from "@/lib/auth";
import { Editor } from "@/components/editor";
export default async function Page() {
  await requireOwner();
  return <Editor />;
}
