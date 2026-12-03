# Robô do Instagram

Publica sozinho no @nrcertifica os posts aprovados da fila.

- **Fila e aprovação:** `/admin/instagram`. Rascunho nunca é publicado. Mudar a legenda de um post aprovado devolve o post para rascunho.
- **Robô:** `scripts/instagram-bot.js` roda no pm2 e, a cada 5 min, chama `POST /api/cron/instagram` (protegido por `CRON_SECRET`). Cada chamada publica o post aprovado mais antigo com horário vencido. Uma falha é tentada até 3 vezes e depois fica como `erro` no admin.
- **Imagens:** ficam em `public/instagram/<mês>/` e são servidas pelo próprio site, porque a API do Instagram baixa a imagem por URL pública. Só JPEG, 1080x1080, de 1 a 10 por post (2 ou mais viram carrossel).
- **Conteúdo novo:** crie um JSON como `conteudo/instagram/2026-12.json` (status `rascunho` para revisão) e rode o seed. Afirmações normativas precisam do ok do responsável técnico antes de aprovar.

## 1. Criar o app da Meta (uma vez)

Isso também resolve o token da API de Conversões (`META_CAPI_TOKEN`), que estava travado porque o usuário do sistema não tinha app.

1. Em developers.facebook.com, abra **Meus apps > Criar app**. Escolha o tipo **Empresa** (Business) e ligue o app ao portfólio da NR Certifica.
2. No painel do app, adicione o produto **Instagram** e escolha **API com login do Facebook**.
3. Em business.facebook.com, vá a **Configurações do negócio > Usuários do sistema**. Use o usuário do sistema que já existe (ou crie um com função Admin) e clique em **Atribuir ativos**:
   - **Apps:** o app novo, com controle total.
   - **Páginas:** a página da NR Certifica, com controle total.
   - **Contas do Instagram:** @nrcertifica, com controle total.
   - **Pixels / conjuntos de dados:** NR Certifica Site (4503952363187876), com controle total.
4. Ainda no usuário do sistema, clique em **Gerar novo token**. Escolha o app novo, defina a expiração como **Nunca** e marque estas permissões: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `business_management`, `ads_management`. Copie o token.
5. Para descobrir o `IG_USER_ID`, abra no navegador (troque TOKEN):
   `https://graph.facebook.com/v23.0/me/accounts?fields=name,instagram_business_account&access_token=TOKEN`
   O número em `instagram_business_account.id` é o `IG_USER_ID`.

Se a Meta reclamar de permissão, coloque o app em modo **Ativo**. Para isso ela pede o link de uma política de privacidade.

## 2. Configurar a VPS

No `.env.local` da VPS (`/NRCERTIFICA/nrcertifica/.env.local`), acrescente:

```
IG_USER_ID=1784...
IG_ACCESS_TOKEN=EAAG...
META_CAPI_TOKEN=EAAG...      # pode ser o mesmo token
CRON_SECRET=<rode: openssl rand -hex 32>
```

Depois rode:

```
cd /NRCERTIFICA/nrcertifica && git pull origin main && npm i && npm run build && pm2 restart nrcertifica --update-env
node scripts/seed-instagram.js conteudo/instagram/2026-12.json
pm2 start scripts/instagram-bot.js --name instagram-bot && pm2 save
pm2 logs instagram-bot --lines 20
```

Se o site não roda na porta 3002, defina `BOT_SITE_URL` no `.env.local` (ex.: `http://127.0.0.1:3000`).

## 3. Conferir

- `/admin/instagram` mostra os 12 posts como `aprovado`, com as datas.
- No horário, o post muda para `publicado`, com o link "ver no Instagram".
- Para testar antes, edite a data de um post para daqui a 10 minutos e acompanhe `pm2 logs instagram-bot`.
