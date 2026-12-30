#!/usr/bin/env bash
# Publica o "Esqueci minha senha" sem perder o que existe so na VPS.
#
#   conferir         so le: compara os arquivos da VPS com os da versao nova
#   preparar EMAIL   guarda copia, traz o codigo, testa o e-mail e compila em
#                    pasta separada (o site no ar nao muda)
#   ativar           troca a versao e reinicia; se falhar, volta sozinho
#   voltar           devolve a versao anterior do site
set -euo pipefail

PROJ="${PROJ:-/NRCERTIFICA/nrcertifica}"
PORTA="${PORTA:-3002}"
APP="${APP:-nrcertifica}"
GUARDADO="$(dirname "$PROJ")/backup-esqueci-senha"
LOGIN='app/(auth)/login/page.tsx'
PAGINA='app/(public)/definir-senha/page.tsx'
ROTA='app/api/definir-senha/route.ts'

cd "$PROJ"
pare() { echo; echo "PARE: $*"; echo "O site no ar nao mudou."; exit 1; }

# A versao da VPS tem so a mudanca do login por CPF, de 27/10/2026?
login_conhecido() {
  git show "HEAD:$LOGIN" | sed \
    -e 's|mb-1">E-mail</label>|mb-1">E-mail ou CPF</label>|' \
    -e 's|<input type="email" required value={form.email}|<input type="text" autoComplete="username" placeholder="seu@email.com ou 000.000.000-00" required value={form.email}|' \
    -e "s|setErro('E-mail ou senha incorretos')|setErro('E-mail/CPF ou senha incorretos')|" \
    -e 's| placeholder="seu@email.com" />| />|' | cmp -s - "$LOGIN"
}

conferir() {
  [ "$(git branch --show-current)" = main ] || pare "a pasta nao esta na branch main."
  git cat-file -e origin/main:lib/recuperarSenha.ts 2>/dev/null || pare "o PR ainda nao entrou na main, ou faltou o git fetch."
  git merge-base --is-ancestor HEAD origin/main || pare "a VPS tem commits que nao estao no GitHub."

  local novos locais f ruins=0
  novos="$(git -c core.quotepath=off diff --name-only HEAD origin/main)"
  locais="$(git -c core.quotepath=off diff --name-only HEAD; git -c core.quotepath=off ls-files --others)"

  echo "== So na VPS, nao serao tocados"
  git -c core.quotepath=off diff --name-only HEAD | grep -vxF "$novos" | sed 's/^/   /' || true

  echo "== Existem na VPS e na versao nova"
  while IFS= read -r f; do
    [ -n "$f" ] && grep -qxF -- "$f" <<<"$locais" || continue
    case "$f" in
      "$LOGIN")  if login_conhecido; then echo "   ok    $f"; else echo "   DIFERENTE  $f"; ruins=1; fi ;;
      "$PAGINA") if [ "$(wc -c <"$f")" -eq 4388 ]; then echo "   ok    $f"; else echo "   DIFERENTE  $f"; ruins=1; fi ;;
      "$ROTA")   if [ "$(wc -c <"$f")" -eq 4316 ]; then echo "   ok    $f"; else echo "   DIFERENTE  $f"; ruins=1; fi ;;
      *)         echo "   INESPERADO $f"; ruins=1 ;;
    esac
  done <<<"$novos"

  [ "$ruins" = 0 ] || pare "ha arquivo da VPS que eu nao esperava. Mande esta tela."
  [ "$(df -Pm "$PROJ" | awk 'NR==2{print $4}')" -gt 2000 ] || pare "menos de 2 GB livres no disco."
}

preparar() {
  local email="${1:-}" f
  [ -n "$email" ] || pare "faltou o e-mail do teste."
  if git cat-file -e HEAD:lib/recuperarSenha.ts 2>/dev/null; then
    [ -d "$GUARDADO" ] || pare "o codigo ja esta aqui, mas sem copia guardada."
    echo "== Codigo ja estava aqui"
  else
    conferir
    [ ! -e "$GUARDADO" ] || pare "ja existe $GUARDADO."
    mkdir -p "$GUARDADO/arquivos"
    git rev-parse HEAD > "$GUARDADO/commit-anterior"
    git diff HEAD > "$GUARDADO/mudancas-da-vps.patch"
    for f in "$LOGIN" "$PAGINA" "$ROTA"; do
      if [ -e "$f" ]; then mkdir -p "$GUARDADO/arquivos/$(dirname "$f")"; cp -p "$f" "$GUARDADO/arquivos/$f"; fi
    done
    git checkout -q -- "$LOGIN"
    for f in "$PAGINA" "$ROTA"; do
      if [ -e "$f" ] && ! git ls-files --error-unmatch "$f" >/dev/null 2>&1; then rm -- "$f"; fi
    done
    git merge -q --ff-only origin/main
    echo "== Codigo atualizado, copia em $GUARDADO"
  fi

  npm install --no-audit --no-fund --loglevel=error || pare "npm install falhou."
  node scripts/testar-email.js "$email" || pare "o servidor de e-mail recusou o envio. Mande esta tela."

  echo "== Compilando, de 1 a 3 minutos. Nao aperte Ctrl+C"
  cp -p tsconfig.json "$GUARDADO/tsconfig.json"
  if NEXT_DIST_DIR=.next-novo npm run build > /tmp/build-senha.log 2>&1; then
    cp -p "$GUARDADO/tsconfig.json" tsconfig.json
  else
    cp -p "$GUARDADO/tsconfig.json" tsconfig.json
    tail -25 /tmp/build-senha.log
    pare "a compilacao falhou."
  fi
  echo; echo "PRONTO PARA ATIVAR"
}

no_ar() {
  local p i
  for i in 1 2 3 4 5 6 7 8 9 10; do
    curl -sf -o /dev/null "http://127.0.0.1:$PORTA/login" && break
    sleep 2
  done
  for p in / /login "$@"; do
    [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORTA$p")" = 200 ] || { echo "   FALHOU $p"; return 1; }
    echo "   200 $p"
  done
}

ativar() {
  [ -f .next-novo/BUILD_ID ] || pare "falta rodar o preparar."
  [ ! -e "$GUARDADO/next" ] || pare "ja foi ativado."
  mv .next "$GUARDADO/next"
  mv .next-novo .next
  pm2 restart "$APP" --update-env >/dev/null
  if no_ar /esqueci-senha /definir-senha; then echo; echo "NO AR"; else voltar; exit 1; fi
}

voltar() {
  [ -d "$GUARDADO/next" ] || pare "nao ha versao anterior guardada."
  mv .next "$GUARDADO/next-com-problema-$(date +%H%M%S)"
  mv "$GUARDADO/next" .next
  pm2 restart "$APP" --update-env >/dev/null
  no_ar && { echo; echo "VOLTOU PARA A VERSAO ANTERIOR"; }
}

case "${1:-}" in
  conferir) conferir; echo; echo "PODE PREPARAR" ;;
  preparar) preparar "${2:-}" ;;
  ativar)   ativar ;;
  voltar)   voltar ;;
  *) echo "Uso: bash publicar-senha.sh conferir | preparar EMAIL | ativar | voltar"; exit 1 ;;
esac
