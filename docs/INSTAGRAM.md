# Robô do Instagram

Publica sozinho no @nrcertifica os posts aprovados da fila.

- **Fila e aprovação:** `/admin/instagram`. Rascunho nunca é publicado. Mudar a legenda de um post aprovado devolve o post para rascunho.
- **Robô:** `scripts/instagram-bot.js` roda no pm2 e, a cada 5 min, chama `POST /api/cron/instagram` (protegido por `CRON_SECRET`). Cada chamada publica o post aprovado mais antigo com horário vencido. Uma falha é tentada até 3 vezes e depois fica como `erro` no admin.
- **Imagens:** ficam em `public/instagram/<mês>/` e são servidas pelo próprio site, porque a API do Instagram baixa a imagem por URL pública. Só JPEG, 1080x1080, de 1 a 10 por post (2 ou mais viram carrossel).
- **Conteúdo novo:** crie um JSON como `conteudo/instagram/2026-12.json` (status `rascunho` para revisão) e rode o seed. Afirmações normativas precisam do ok do responsável técnico antes de aprovar.

## 1. Criar o app da Meta (uma vez)

O robô usa a **API do Instagram com login do Instagram** (padrão, `IG_LOGIN=instagram`). Não precisa de Página do Facebook. O painel de desenvolvedor só aceita login com um Facebook pessoal (qualquer perfil serve, é só para administrar o app).

1. Em developers.facebook.com, clique em **Log in** e entre com um Facebook pessoal. Na primeira vez, a Meta pede para **se registrar como desenvolvedor** (aceitar os termos e confirmar o e-mail ou o telefone).
2. Abra **Meus apps > Criar app**. No caso de uso, escolha **Gerenciar mensagens e conteúdo no Instagram**. Se pedir um portfólio empresarial, escolha o da NR Certifica (ou pule).
3. No painel do app, abra **Casos de uso > Instagram > Personalizar > Configuração da API com login do Instagram**.
4. Em **Gerar tokens de acesso**, clique em **Adicionar conta**, entre com o Instagram @nrcertifica e autorize. Depois clique em **Gerar token** e copie o token.
5. Na mesma linha da conta aparece o **ID** do Instagram: esse é o `IG_USER_ID`.

O token vale 60 dias, mas o robô renova sozinho toda semana (o token novo fica guardado no banco). Se o robô ficar parado mais de 60 dias, gere um token novo no passo 4.

Alternativa: com uma Página do Facebook ligada ao Instagram e um usuário do sistema no Gerenciador de Negócios, use `IG_LOGIN=facebook` e um token de usuário do sistema que não expira.

## 2. Configurar a VPS

No `.env.local` da VPS (`/NRCERTIFICA/nrcertifica/.env.local`), acrescente:

```
IG_USER_ID=1784...
IG_ACCESS_TOKEN=IGAA...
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
