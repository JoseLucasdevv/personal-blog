import { requireOwner } from "@/lib/auth";
import { adminPosts } from "@/lib/store";
import { PostList } from "@/components/post-list";
export default async function Page() {
  await requireOwner();
  const posts = await adminPosts();
  return (
    <>
      <div className="group-head">
        <h1>Meus posts</h1>
        <a className="button" href="/painel/novo">
          Novo post
        </a>
      </div>
      <PostList
        posts={posts.map((p) => ({
          id: p.id,
          title: p.pt.title,
          slug: p.slug,
          status: p.status,
          version: p.version,
          topic: p.topic,
          en: Boolean(p.en),
          updatedAt: p.updatedAt,
        }))}
      />
    </>
  );
}
