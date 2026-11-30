#!/usr/bin/env bash
# Встановлення на VPS (Ubuntu/Debian): Docker, порти 80/443, запуск бота з HTTPS.
# Запуск з папки проєкту на сервері:  sudo bash deploy/setup-vps.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [ "$(id -u)" -ne 0 ]; then echo "Запустіть через sudo: sudo bash deploy/setup-vps.sh"; exit 1; fi
if [ ! -f .env ]; then echo "Немає файлу .env (скопіюйте .env.example у .env і заповніть)"; exit 1; fi

# 1) Docker
if ! command -v docker >/dev/null 2>&1; then
  echo ">> Встановлюю Docker…"
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker >/dev/null 2>&1 || true

# 2) Домен: якщо DOMAIN порожній або приклад — беремо безкоштовний <ip>.sslip.io
DOMAIN_VALUE=$(grep -E '^DOMAIN=' .env | tail -1 | cut -d= -f2- | tr -d '"[:space:]' || true)
if [ -z "$DOMAIN_VALUE" ] || [ "$DOMAIN_VALUE" = "actors.example.com" ]; then
  IP=$(curl -fsS4 https://api.ipify.org || curl -fsS4 https://ifconfig.me)
  DOMAIN_VALUE="$(echo "$IP" | tr '.' '-').sslip.io"
  if grep -qE '^DOMAIN=' .env; then sed -i "s/^DOMAIN=.*/DOMAIN=$DOMAIN_VALUE/" .env; else echo "DOMAIN=$DOMAIN_VALUE" >> .env; fi
  echo ">> DOMAIN не задано — використовую $DOMAIN_VALUE"
fi

# 3) Порти 80/443 (якщо увімкнено ufw)
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
fi

# 4) Папка бази (контейнер працює від користувача node, uid 1000)
mkdir -p data
chown -R 1000:1000 data

# 5) Запуск
docker compose up -d --build
echo
echo ">> Готово. Перевірка (сертифікат може видаватися ~1 хвилину):"
echo "   https://$DOMAIN_VALUE/health"
echo ">> Плагін для Lampa:  https://$DOMAIN_VALUE/actors.js"
echo ">> Логи:              docker compose logs -f server"
