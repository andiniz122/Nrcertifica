# Robô do Instagram

Publica sozinho no @nrcertifica os posts aprovados da fila.

- **Fila e aprovação:** `/admin/instagram`. Rascunho nunca é publicado. Mudar a legenda de um post aprovado devolve o post para rascunho.
- **Robô:** `scripts/instagram-bot.js` roda no pm2 e, a cada 5 min, chama `POST /api/cron/instagram` (protegido por `CRON_SECRET`). Cada chamada publica o post aprovado mais antigo com horário vencido. Uma falha é tentada até 3 vezes e depois fica como `erro` no admin.
- **Imagens:** ficam em `public/instagram/<mês>/` e são servidas pelo próprio site, porque a API do Instagram baixa a imagem por URL pública. Só JPEG, 1080x1080, de 1 a 10 por post (2 ou mais viram carrossel).
- **Conteúdo novo:** crie um JSON como `conteudo/instagram/2026-12.json` (status `rascunho` para revisão) e rode o seed. Afirmações normativas precisam do ok do responsável técnico antes de aprovar.

## 1. Criar o app da Meta (uma vez)

O painel de desenvolvedor só aceita login com um Facebook pessoal, e o app precisa estar ligado ao portfólio empresarial onde está o @nrcertifica (o Facebook pessoal precisa ter controle total nesse portfólio).

1. Em developers.facebook.com, entre com o Facebook pessoal e crie o app com o caso de uso **Gerenciar mensagens e conteúdo no Instagram**.
2. Em **Casos de uso > Instagram > Personalizar > Configuração da API com login**, escolha o portfólio da NR Certifica.
3. **Etapa 1:** crie uma configuração (a padrão serve). Ela gera um **token de usuário do sistema que não expira**, com `instagram_basic` e `instagram_content_publish` (as outras permissões que vierem junto não atrapalham).
4. **Etapa 2:** na linha do @nrcertifica, clique em **Gerar token** e copie. O número embaixo do nome da conta é o `IG_USER_ID` (o do @nrcertifica é `17841474109923435`).

O robô detecta o tipo de token sozinho: token que começa com `EA` (usuário do sistema) usa graph.facebook.com e nunca precisa ser renovado; token que começa com `IG` (login do Instagram, 60 dias) usa graph.instagram.com e é renovado toda semana. Para forçar, use `IG_LOGIN=facebook` ou `IG_LOGIN=instagram`.

## 2. Configurar a VPS

No `.env.local` da VPS (`/NRCERTIFICA/nrcertifica/.env.local`), acrescente:

```
IG_USER_ID=17841474109923435
IG_ACCESS_TOKEN=EAA...(o token gerado na Etapa 2)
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
