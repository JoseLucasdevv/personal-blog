import "server-only";
import { getServerSession, type NextAuthOptions } from "next-auth";
import GitHub from "next-auth/providers/github";
import { redirect } from "next/navigation";

declare module "next-auth" {
  interface Session {
    githubId?: string;
  }
}

export function isOwner(id: unknown) {
  const owner = process.env.OWNER_GITHUB_ID;
  return Boolean(
    owner && /^[1-9]\d*$/.test(owner) && typeof id === "string" && id === owner,
  );
}

export const authOptions: NextAuthOptions = {
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID ?? "",
      clientSecret: process.env.GITHUB_SECRET ?? "",
      authorization: { params: { scope: "read:user" } },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/entrar", error: "/entrar" },
  callbacks: {
    signIn: ({ account }) =>
      account?.provider === "github" && isOwner(account.providerAccountId),
    jwt({ token, account }) {
      if (account)
        token.githubId =
          account.provider === "github" ? account.providerAccountId : undefined;
      return token;
    },
    session({ session, token }) {
      session.githubId =
        typeof token.githubId === "string" ? token.githubId : undefined;
      return session;
    },
  },
};

export async function requireOwner() {
  const session = await getServerSession(authOptions);
  if (!isOwner(session?.githubId)) redirect("/entrar");
}
