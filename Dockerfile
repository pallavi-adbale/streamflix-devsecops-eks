# Stage 1: Build the React + TypeScript + Vite bundle
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi

COPY . .

ARG TMDB_V3_API_KEY=""
ARG API_ENDPOINT_URL="https://api.themoviedb.org/3"
ENV VITE_APP_TMDB_V3_API_KEY=${TMDB_V3_API_KEY}
ENV VITE_APP_API_ENDPOINT_URL=${API_ENDPOINT_URL}

RUN npm run build

# Stage 2: Hardened, non-root Nginx unprivileged runtime (port 8080)
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner

LABEL org.opencontainers.image.title="StreamFlix" \
      org.opencontainers.image.description="Modern DevSecOps Kubernetes Streaming Clone" \
      org.opencontainers.image.source="https://github.com/pallavi-adbale/streamflix-devsecops-eks"

COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=101:101 --from=builder /app/dist /usr/share/nginx/html

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1

ENTRYPOINT ["nginx", "-g", "daemon off;"]
