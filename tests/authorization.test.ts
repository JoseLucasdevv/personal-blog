import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Account, Session } from "next-auth";
import { getServerSession } from "next-auth";
import { authOptions, isOwner } from "@/lib/auth";
import * as actions from "@/app/actions";
import * as store from "@/lib/store";
import { emptyPost } from "@/lib/post";

vi.mock("server-only", () => ({}));
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: () => {
    throw new Error("login required");
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/store", () => ({
  save: vi.fn(),
  changeTrash: vi.fn(),
  purgeExpired: vi.fn(),
}));

const owner = "12345";
const session = (id: string): Session => ({
  githubId: id,
  expires: "2099-01-01",
});
const draft = {
  ...emptyPost(),
  slug: "estudo",
  pt: {
    title: "Um estudo",
    summary: "Resumo",
    blocks: [{ type: "paragraph", text: "Texto" }],
  },
};
const existing = { id: "c3ca4d8a-8dc7-4a2e-b331-445940fe271c", version: 1 };
beforeEach(() => {
  vi.stubEnv("OWNER_GITHUB_ID", owner);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each([
  ["visitante", null],
  ["outra conta", session("99")],
] as const)("%s", (_role, identity) => {
  beforeEach(() => {
    vi.mocked(getServerSession).mockResolvedValue(identity);
  });
  it.each([
    ["criar", () => actions.savePost({ post: draft, publish: false })],
    [
      "editar",
      () => actions.savePost({ post: draft, publish: false, existing }),
    ],
    [
      "publicar",
      () => actions.savePost({ post: draft, publish: true, existing }),
    ],
    ["apagar", () => actions.setTrash({ ...existing, restore: false })],
    ["restaurar", () => actions.setTrash({ ...existing, restore: true })],
    ["enviar imagem", () => actions.uploadImage(new FormData())],
  ])("recusa %s antes de ler dados ou escrever", async (_action, call) => {
    await expect(call()).rejects.toThrow("login required");
    for (const fn of Object.values(store)) expect(fn).not.toHaveBeenCalled();
  });
  it("exige autenticação em toda exportação de Server Actions, inclusive novas", async () => {
    for (const fn of Object.values(actions)) {
      await expect(fn(new FormData())).rejects.toThrow("login required");
    }
  });
});
it("autoriza somente o ID entregue pelo provedor GitHub", async () => {
  const signIn = (provider: string, id: string) =>
    authOptions.callbacks!.signIn!({
      account: { provider, type: "oauth", providerAccountId: id } as Account,
      user: { id: owner },
    });
  expect(await signIn("github", owner)).toBe(true);
  expect(await signIn("github", "99")).toBe(false);
  expect(await signIn("outro", owner)).toBe(false);
  vi.stubEnv("OWNER_GITHUB_ID", "");
  expect(isOwner("")).toBe(false);
  expect(await signIn("github", owner)).toBe(false);
});
it("permite ao autor salvar um rascunho válido", async () => {
  vi.mocked(getServerSession).mockResolvedValue(session(owner));
  vi.mocked(store.save).mockResolvedValue({
    ...draft,
    ...existing,
    status: "draft",
    publishedAt: null,
    updatedAt: "now",
  } as Awaited<ReturnType<typeof store.save>>);
  expect(
    await actions.savePost({ post: draft, publish: false }),
  ).toHaveProperty("saved");
  expect(store.save).toHaveBeenCalledOnce();
});
it("valida os valores no servidor antes de gravar ou publicar", async () => {
  vi.mocked(getServerSession).mockResolvedValue(session(owner));
  for (const post of [
    { ...draft, color: "red" },
    { ...draft, slug: "dois/posts" },
    { ...draft, font: "outra" },
    { ...draft, cover: "https://example.org/a.png" },
    { ...draft, pt: { ...draft.pt, blocks: [] } },
  ]) {
    expect(await actions.savePost({ post, publish: true })).toHaveProperty(
      "error",
    );
  }
  expect(store.save).not.toHaveBeenCalled();
});
