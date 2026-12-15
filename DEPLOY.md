# 🚀 Deploy qo'llanmasi (VPS + Docker)

Butun tizim bitta serverda Docker Compose bilan ishlaydi:

| Servis | Vazifasi | Tashqaridan ochiqmi |
|---|---|---|
| `postgres` | PostgreSQL 15 baza | Yo'q |
| `server` | Node API + Telegram bot (`:5000`) | Yo'q |
| `web` | Nginx: sayt `/`, admin panel `/admin/`, `/api` → server | Ha (`WEB_PORT`, default 80) |

## 1. Serverni tayyorlash (Ubuntu 22.04/24.04)

```bash
ssh root@SERVER_IP
curl -fsSL https://get.docker.com | sh
apt-get install -y git
```

## 2. Loyihani yuklash va sozlash

```bash
git clone https://github.com/Mirzohiddev006/currency.git
cd currency
cp .env.example .env
nano .env
```

`.env` da albatta o'zgartiring:

- `POSTGRES_PASSWORD` — kuchli parol (DATABASE_URL compose'da avtomatik yig'iladi)
- `JWT_SECRET` — 32+ belgili tasodifiy qator: `openssl rand -hex 32`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — admin panelga kirish
- `TELEGRAM_BOT_TOKEN` — @BotFather tokeni
- `CLIENT_URL` — sayt manzili, masalan `http://SERVER_IP` yoki `https://domen.uz`

`TELEGRAM_WEBHOOK_URL` ni bo'sh qoldiring: bot polling rejimida ishlaydi. Webhook faqat HTTPS domen bo'lganda kerak.

## 3. Ishga tushirish

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f server
```

Tekshirish:

- Sayt: `http://SERVER_IP/`
- Admin panel: `http://SERVER_IP/admin/`
- API holati: `http://SERVER_IP/health`
- Swagger: `http://SERVER_IP/api/docs`

## 4. Domen va HTTPS (ixtiyoriy)

1. `.env` da `WEB_PORT=8080` qiling va `docker compose up -d` qayta ishga tushiring.
2. Host'ga nginx va certbot o'rnating: `apt-get install -y nginx certbot python3-certbot-nginx`
3. `deploy/nginx-host.conf.example` ni `/etc/nginx/sites-available/currency` ga ko'chirib, domenni yozing, `ln -s` bilan yoqing, `nginx -t && systemctl reload nginx`.
4. `certbot --nginx -d domen.uz`
5. `.env` da `CLIENT_URL=https://domen.uz`. Webhook kerak bo'lsa `TELEGRAM_WEBHOOK_URL=https://domen.uz` (yo'lsiz, `/api/bot/webhook` avtomatik qo'shiladi).

## 5. Yangilash

```bash
cd currency
git pull
docker compose up -d --build
```

## 6. Foydali buyruqlar

```bash
docker compose restart server                 # API + botni qayta ishga tushirish
docker compose exec postgres psql -U postgres -d currency_tracker
docker compose exec postgres pg_dump -U postgres currency_tracker > backup.sql   # zaxira
docker compose down                           # to'xtatish (baza volume'da saqlanadi)
```

## ⚠️ Eslatmalar

- Admin parolni default qiymatda qoldirmang.
- `server` va `postgres` portlari tashqariga ochilmagan, faqat `web` (nginx) ochiq.
- Docker loglari 10 MB × 3 fayl bilan cheklangan.
- Bitta bot tokeni bilan faqat bitta joyda bot ishlashi kerak: eski hostingdagi botni to'xtating, aks holda polling "409 Conflict" beradi.
