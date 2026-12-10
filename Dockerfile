# Imagen única con varias etapas; docker-compose elige la etapa de cada contenedor.

# 1. Dependencias de todo el proyecto (backend, frontend y herramientas de calidad).
FROM node:24-alpine AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci

# 2. Desarrollo: el código se monta desde la carpeta del equipo (ver compose.yaml).
FROM dependencias AS desarrollo
COPY . .

# 3. Compilación del frontend para producción.
FROM desarrollo AS frontend-compilado
RUN npm run build --workspace frontend

# 4. API en producción.
FROM dependencias AS api
COPY backend backend
WORKDIR /app/backend
ENV RUTA_BD=/datos/agrotienda.db
EXPOSE 3000
CMD ["npx", "tsx", "src/servidor.ts"]

# 5. Frontend en producción: archivos estáticos servidos por nginx.
FROM nginx:1.29-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-compilado /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
