# ---------- Etapa 1: compilar el frontend con Vite ----------
FROM node:22-alpine AS build
WORKDIR /app
# Puppeteer solo se usa para los tests; no hace falta descargar Chromium al construir la imagen
ENV PUPPETEER_SKIP_DOWNLOAD=true
COPY package*.json ./
RUN npm ci
COPY . .
# La URL del API queda fija en el build (la usa el navegador, no el contenedor)
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---------- Etapa 2: servir con Nginx ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
