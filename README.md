# Blog de José Lucas

Blog pessoal em Next.js com arquivo em português, edições em inglês, RSS e painel em `/painel`. O painel guarda textos e aparência no PostgreSQL. As imagens ficam no Cloudinary.

## Rodar localmente

Use Node 22 ou superior, instale as dependências com `npm ci`, copie `.env.example` para `.env.local` e configure as variáveis abaixo. Execute `npm run db:migrate` antes de `npm run dev`. A página inicial fica em http://localhost:3000. Para incluir o artigo sobre o prerender do portfólio como rascunho, execute `npm run db:first-draft`.

| Variável | Valor |
| --- | --- |
| `DATABASE_URL` | URI de uma base dedicada no Neon ou no PostgreSQL local. Na Vercel, use a conexão pooled com TLS fornecida pelo Neon. |
| `NEXTAUTH_URL` | Origem do ambiente, como `http://localhost:3000` ou `https://blog.joselucas.dev`. |
| `NEXTAUTH_SECRET` | Segredo aleatório exclusivo do ambiente. Gere com `openssl rand -base64 32`. |
| `GITHUB_ID`, `GITHUB_SECRET` | Client ID e secret de uma GitHub OAuth App. Use uma app por ambiente com callback em `/api/auth/callback/github`. |
| `OWNER_GITHUB_ID` | ID numérico autorizado. O exemplo usa `103385583`, da conta JoseLucasdevv vinculada no portfólio. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Nome da nuvem e credenciais de upload. Só o nome da nuvem é público. |

Na cópia de desenvolvimento em que este blog foi criado, o PostgreSQL já está inicializado em `.local/postgres`. Se estiver parado após uma reinicialização, execute na raiz do blog:

```sh
/usr/lib/postgresql/18/bin/pg_ctl -D .local/postgres -l .local/pg.log -o "-h 127.0.0.1 -p 55489 -k $PWD/.local/socket" start
```

## Escrever e publicar

Entre pelo GitHub, abra **Novo post** e preencha o título. Adicione blocos de texto, subtítulo, destaque, número, citação, código ou imagem. Escolha a cor, a fonte e a foto de capa e confira as prévias. **Adicionar inglês** abre uma edição opcional no mesmo post. **Publicar** torna as edições disponíveis em `/posts/slug` e `/en/posts/slug`.

O painel verifica a versão ao salvar. Quando duas abas editam a mesma versão, a segunda gravação pede que você recarregue. Mover para a lixeira retira o post do site. Restaurar em até 30 dias devolve um rascunho. Registros expirados são removidos na próxima escrita no painel.

O Next pré-renderiza o conteúdo publicado e invalida o cache após alterações. O primeiro acesso depois de uma invalidação pode gerar a página consultando o banco. As visitas seguintes recebem o HTML em cache. Rascunhos ficam disponíveis apenas na prévia autenticada.

## Verificar e colocar no ar

Execute `npm test`, `npm run typecheck` e `npm run build`. O build precisa de um banco com a migração aplicada para gerar as páginas iniciais. Os testes de autorização verificam login, publicação, edição, lixeira, restauração e upload.

Na Vercel, importe este repositório como um projeto Next.js separado. Configure as variáveis em Production, rode a migração na base do blog e adicione `blog.joselucas.dev` em Domains. Use o registro DNS indicado pela própria Vercel. Para ligar o menu do portfólio ao blog após a publicação, defina `VITE_BLOG_URL=https://blog.joselucas.dev` no projeto do portfólio e refaça o build dele.
