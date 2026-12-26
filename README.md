# Currency Tracker - To'liq Loyiha

O'zbekiston banklarining valyuta kurslarini kuzatuvchi tizim. Webapp, Admin Panel, API va Telegram Botni o'z ichiga oladi.

## 🚀 Tezkor Ishga Tushirish

### 1. Docker Compose orqali (Tavsiya etiladi)

```bash
# .env faylini sozlang (kerak bo'lsa)
cp .env.example .env

# Barcha servislarni ishga tushirish
docker compose up -d --build

# Loglarni ko'rish
docker compose logs -f
```

**Kirish manzillari:**
- Webapp (Foydalanuvchilar): http://localhost
- Admin Panel: http://localhost/admin
- API: http://localhost/api
- PostgreSQL: localhost:5432

### 2. VPS serverga joylashtirish

To'liq qo'llanma: [DEPLOY.md](./DEPLOY.md) (Docker Compose, Nginx, HTTPS).

## 📁 Loyiha Tuzilishi

```
/workspace
├── server/          # Backend API + Telegram Bot
├── client/          # Admin Panel
├── webapp/          # Foydalanuvchilar uchun Web App
├── deploy/          # Nginx + web konteyner (sayt va admin panel)
├── docker-compose.yml
└── .env             # Sozlamalar
```

## 🔧 Environment Variables

`.env` faylida quyidagi o'zgaruvchilar mavjud:

```env
POSTGRES_DB=currency_tracker
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
DATABASE_URL=postgresql://postgres:password@postgres:5432/currency_tracker
JWT_SECRET=change_this_to_a_long_random_secret_key_32_chars_min
TELEGRAM_BOT_TOKEN=your_bot_token_here
ADMIN_EMAIL=admin@currency.uz
ADMIN_PASSWORD=Admin@12345
```

## 🛠 Qo'shimcha Buyruqlar

```bash
# To'xtatish
docker compose down

# Loglarni ko'rish
docker compose logs -f app

# Bazaga ulanish
docker compose exec postgres psql -U postgres -d currency_tracker

# Qayta ishga tushirish
docker compose restart
```

## 🌐 Xususiyatlar

- ✅ Real-time valyuta kurslari (CBU dan avtomatik yuklanadi)
- ✅ Admin panel orqali boshqarish
- ✅ Telegram bot orqali bildirishnomalar
- ✅ Responsive web dizayn
- ✅ JWT autentifikatsiya
- ✅ Docker orqali oson deploy

## 📞 Support

Muammolar yuzaga kelsa, issue oching yoki dokumentatsiyani o'qing.
