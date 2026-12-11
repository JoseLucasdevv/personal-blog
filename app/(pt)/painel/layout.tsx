import { Logout } from "@/components/account";
import { requireOwner } from "@/lib/auth";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Painel do autor",
  robots: { index: false, follow: false },
};
export default async function Layout({ children }: LayoutProps<"/painel">) {
  await requireOwner();
  return (
    <main className="admin">
      <div className="admin-nav">
        <a href="/painel">Painel do autor</a>
        <Logout />
      </div>
      {children}
    </main>
  );
}
