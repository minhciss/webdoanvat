# ==========================================
# DOCKERFILE CHO FRONTEND ĂNVẶTPRO (VITE + NGINX)
# ==========================================

# Stage 1: Build static assets từ React + Vite
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .
RUN npm run build

# Stage 2: Phục vụ SPA + reverse proxy /api bằng Nginx nhẹ
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
