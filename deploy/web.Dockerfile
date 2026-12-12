# ════════════════════════════════════════════════════════════
# Web konteyner: foydalanuvchi sayti (/) + admin panel (/admin/)
# Nginx ikkalasini ham beradi va /api, /health ni server'ga uzatadi.
# ════════════════════════════════════════════════════════════

FROM node:20-alpine AS webapp
WORKDIR /app
COPY webapp/package*.json ./
RUN npm ci
COPY webapp/ ./
RUN npm run build

FROM node:20-alpine AS admin
WORKDIR /app
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
# Admin panel /admin/ yo'lida ishlaydi
RUN npm run build -- --base=/admin/

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=webapp /app/dist /usr/share/nginx/html
COPY --from=admin /app/dist /usr/share/nginx/html/admin
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
