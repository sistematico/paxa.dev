#!/usr/bin/env bash
#
# O build roda em $TMPDIR com o serviço no ar. O serviço só para durante a
# troca de diretórios e a sincronização do banco.

set -Eeuo pipefail

NAME="paxa.dev"
TMPDIR="/tmp/$NAME"
WORKDIR="/var/www/$NAME"
NEWDIR="$WORKDIR.new"
OLDDIR="$WORKDIR.previous"
SERVICE="paxa.service"
HEALTH_URL="http://127.0.0.1:3001/projetos"
HEALTH_TIMEOUT=60
PATH=$PATH:/home/nginx/.local/share/pnpm

STOPPED=0

# Espera o app responder com sucesso; falha após HEALTH_TIMEOUT segundos
wait_until_healthy() {
  local deadline=$((SECONDS + HEALTH_TIMEOUT))
  until curl -fsS -o /dev/null --max-time 5 -H "Host: $NAME" "$HEALTH_URL" 2> /dev/null; do
    [ "$SECONDS" -lt "$deadline" ] || return 1
    sleep 1
  done
}

on_exit() {
  local status=$?
  trap - EXIT
  set +e

  if [ "$status" -ne 0 ]; then
    echo "⚠️ Falha no deploy (código $status)."
    if [ "$STOPPED" -eq 1 ]; then
      echo "↩️ Restaurando a versão anterior..."
      cd /
      # O serviço pode já estar rodando a versão nova com problema
      sudo /usr/bin/systemctl stop $SERVICE
      if [ -e "$OLDDIR" ]; then
        rm -rf "$NEWDIR"
        [ -e "$WORKDIR" ] && mv "$WORKDIR" "$NEWDIR"
        mv "$OLDDIR" "$WORKDIR"
      fi
      sudo /usr/bin/systemctl start $SERVICE
    fi
  fi
  exit "$status"
}
trap on_exit EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

# Evita dois deploys simultâneos mexendo nos mesmos diretórios
exec 9> "/tmp/$NAME.lock"
flock -w 600 9

echo "📦 Preparando ambiente de deploy..."
rm -rf "$TMPDIR" "$NEWDIR" "$OLDDIR"
cp -a "$WORKDIR" "$TMPDIR"
cd "$TMPDIR"

git clean -fxd -e .env -e data/paxa.db
cp .env .env.production

echo "📥 Instalando dependências..."
pnpm install

echo "🏗️ Gerando build..."
pnpm run build
echo "✅ Build concluído com sucesso!"

# Copia para o mesmo filesystem do destino, para que a troca seja só um mv
cp -a "$TMPDIR" "$NEWDIR"

echo "🔐 Configurando contexto SELinux..."
sudo /usr/sbin/semanage fcontext -a -t httpd_sys_content_t "/var/www/paxa.dev(/.*)?" 2> /dev/null || true
sudo /usr/sbin/restorecon -Rv /home/nginx/.local/share/pnpm/ || true

echo "⏸️ Parando serviço para trocar a versão..."
STOPPED=1
sudo /usr/bin/systemctl stop $SERVICE

mv "$WORKDIR" "$OLDDIR"
mv "$NEWDIR" "$WORKDIR"
cd "$WORKDIR"

# Traz o banco local atual, com o que foi gravado durante o build
if [ -d "$OLDDIR/data" ]; then
  rm -rf "$WORKDIR/data"
  cp -a "$OLDDIR/data" "$WORKDIR/data"
fi

echo "🗃️ Sincronizando banco de dados..."
./node_modules/.bin/drizzle-kit push

# Garante que o Nginx consiga ler os arquivos estáticos
sudo /usr/sbin/restorecon -R /var/www/paxa.dev 2> /dev/null || true

sudo /usr/bin/systemctl start $SERVICE

echo "🩺 Aguardando o app responder..."
if ! wait_until_healthy; then
  echo "❌ O app não respondeu em ${HEALTH_TIMEOUT}s."
  exit 1
fi
STOPPED=0
echo "🚀 Nova versão no ar!"

rm -rf "$OLDDIR"
