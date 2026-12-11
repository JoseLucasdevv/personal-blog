import { Login } from "@/components/account";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};
export default async function Page({ searchParams }: PageProps<"/entrar">) {
  const { error } = await searchParams;
  const ready = Boolean(
    process.env.GITHUB_ID &&
    process.env.GITHUB_SECRET &&
    process.env.NEXTAUTH_SECRET &&
    process.env.OWNER_GITHUB_ID,
  );
  return (
    <main className="login">
      <div className="eyeline">Painel do autor</div>
      <h1>Entrar no blog</h1>
      <p>Use a conta de José Lucas para escrever e publicar.</p>
      {error && (
        <p role="alert">
          O acesso não foi autorizado. Confira a conta usada no GitHub.
        </p>
      )}
      {ready ? (
        <Login />
      ) : (
        <p className="notice">
          O login pelo GitHub ainda precisa ser configurado.
        </p>
      )}
    </main>
  );
}
