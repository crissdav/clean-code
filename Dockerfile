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
ENV RUTA_BD=/datos/gimnasio.db
EXPOSE 3000
CMD ["npx", "tsx", "src/servidor.ts"]

# 5. Frontend en producción: archivos estáticos servidos por nginx.
FROM nginx:1.29-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-compilado /app/frontend/dist /usr/share/nginx/html
EXPOSE 80

# 6. Informe en PDF: Pandoc (Markdown -> HTML), Chromium (dibuja los diagramas Mermaid) y
#    WeasyPrint (HTML -> PDF con el formato CIUNAS). Uso: docker compose run --rm informe
FROM node:24-bookworm-slim AS informe
ARG VERSION_PANDOC=3.6.4
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl chromium fonts-liberation \
    python3-venv libpango-1.0-0 libpangoft2-1.0-0 \
  && curl -fsSL -o /tmp/pandoc.deb \
    "https://github.com/jgm/pandoc/releases/download/${VERSION_PANDOC}/pandoc-${VERSION_PANDOC}-1-$(dpkg --print-architecture).deb" \
  && dpkg -i /tmp/pandoc.deb && rm /tmp/pandoc.deb \
  && python3 -m venv /opt/weasyprint && /opt/weasyprint/bin/pip install --no-cache-dir weasyprint==66.0 \
  && apt-get purge -y curl && rm -rf /var/lib/apt/lists/*
ENV PATH="/opt/weasyprint/bin:${PATH}"
WORKDIR /herramientas
RUN npm init -y >/dev/null && npm install --no-audit --no-fund puppeteer-core@24 mermaid@11
WORKDIR /app
CMD ["node", "scripts/generarInforme.mjs"]
