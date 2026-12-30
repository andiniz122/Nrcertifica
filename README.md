# NR Certifica — Plataforma de Treinamentos NR

## Stack
- Next.js 14 (App Router) + TypeScript
- MongoDB + Mongoose
- Tailwind CSS
- NextAuth.js
- Mercado Pago SDK
- Puppeteer (certificado PDF)
- PM2 (deploy no servidor)

## Setup no servidor

### 1. Instalar dependências
```bash
cd /var/www/nrcertifica
npm install
```

### 2. Configurar variáveis de ambiente
Edite o arquivo `.env.local` com seus valores reais:
```
MONGODB_URI=mongodb://localhost:27017/nrcertifica
NEXTAUTH_URL=https://nrcertifica.com.br
NEXTAUTH_SECRET=<gere com: openssl rand -base64 32>
MP_ACCESS_TOKEN=<seu token do Mercado Pago>
MP_PUBLIC_KEY=<sua public key do Mercado Pago>
NEXT_PUBLIC_URL=https://nrcertifica.com.br
NEXT_PUBLIC_MP_PUBLIC_KEY=<sua public key>
```

### 3. Inserir curso NR-10 no banco
```bash
node scripts/seed-nr10.js
```

### 3.1 Curso NR-18 (construção civil)
```bash
node scripts/seed-nr18.js                      # curso, exercícios e prova final
node scripts/gerar-apostilas-nr18.js --registrar  # PDFs das apostilas + cadastro no AVA
```
O texto das apostilas fica em `conteudo/nr18/modulo-N.html`; depois de editar, rode o
segundo comando de novo (ele sobrescreve os PDFs sem duplicar o cadastro).

### 3.2 Cursos NR-20 (inflamáveis e combustíveis)
```bash
node scripts/seed-nr20.js --ativar                 # 4 cursos (sem --ativar ficam ocultos)
node scripts/seed-nr20.js --ativar --precos        # idem, sobrescrevendo os preços com os do script
node scripts/gerar-apostilas-nr20.js --registrar   # PDFs das apostilas + cadastro no AVA
```
| Slug | Landing | Carga | Conteúdo |
| --- | --- | --- | --- |
| `nr20-iniciacao` | `/nr20/iniciacao` | 3h | `conteudo/nr20-iniciacao`, `public/data/nr20-iniciacao.json` |
| `nr20-basico` | `/nr20/basico` | 8h | módulos 1 a 4 de `conteudo/nr20` (ajustes no gerador), `public/data/nr20-basico.json` |
| `nr20-intermediario` | `/nr20` | 16h | `conteudo/nr20`, `public/data/nr20.json` |
| `nr20-atualizacao` | `/nr20/atualizacao` | 4h | `conteudo/nr20-atualizacao`, `public/data/nr20-atualizacao.json` |

Sem `--precos`, o seed só grava o preço ao criar o curso, para não desfazer mudanças do painel.
Básico e Intermediário são a parte teórica; a prática de combate a incêndio é presencial, pelo empregador.

### 4. Build e iniciar com PM2
```bash
npm run build
pm2 start npm --name "nrcertifica" -- start
pm2 save
```

### 5. Nginx (proxy reverso)
```nginx
server {
    listen 80;
    server_name nrcertifica.com.br www.nrcertifica.com.br;

    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 6. SSL (Let's Encrypt)
```bash
certbot --nginx -d nrcertifica.com.br -d www.nrcertifica.com.br
```

## Recuperação de senha
`/esqueci-senha` recebe CPF ou e-mail e manda um link de uso único (2 horas) para o e-mail do cadastro.
A senha nova é criada em `/definir-senha`, a mesma tela dos links do `gerar-link-senha.cjs`.

O envio sai pelo Postfix da própria VPS (`127.0.0.1:25`), como `contato@nrcertifica.com.br`, sem configurar nada.
Para usar outro servidor, defina no `.env.local`:
```
EMAIL_SMTP_HOST=
EMAIL_SMTP_PORT=
EMAIL_SMTP_USER=
EMAIL_SMTP_PASS=
EMAIL_FROM="NR Certifica <contato@nrcertifica.com.br>"
```
Para conferir o envio sem mexer em nenhuma conta: `node scripts/testar-email.js voce@exemplo.com`

Funcionário cadastrado pela empresa sem e-mail não recebe o link. O RH gera a senha dele em `/empresa`,
na chave ao lado do nome.

Testes: `npx tsc --outDir /tmp/teste-senha --module commonjs --target es2020 --lib es2022,dom --esModuleInterop --skipLibCheck lib/recuperarSenha.test.ts && node /tmp/teste-senha/recuperarSenha.test.js`

## Mercado Pago — Webhook
Configure no painel do MP a URL:
```
https://nrcertifica.com.br/api/webhook/mp
```
Eventos: `payment`

## Estrutura de arquivos
```
app/
  (public)/       # Landing, catálogo, carrinho, checkout
  (auth)/         # Login, cadastro
  (ava)/          # Área do aluno (protegida)
  api/            # Rotas da API
components/       # Componentes React
models/           # Models Mongoose
lib/              # db.ts, auth.ts, mercadopago.ts
scripts/          # Seeds e utilitários
public/data/      # Banco de questões JSON
```
