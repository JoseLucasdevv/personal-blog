"use client";
import { signIn, signOut } from "next-auth/react";
export function Login() {
  return (
    <button
      type="button"
      onClick={() => signIn("github", { callbackUrl: "/painel" })}
    >
      Entrar com GitHub
    </button>
  );
}
export function Logout() {
  return (
    <button
      type="button"
      className="quiet"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Sair
    </button>
  );
}
