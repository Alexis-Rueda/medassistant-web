# ==========================================================================
# Build stage — Node + pnpm para compilar el frontend Angular
# ==========================================================================
FROM node:22-alpine AS builder

# corepack habilita pnpm respetando "packageManager" del package.json
RUN corepack enable

WORKDIR /app

# Primero solo manifestos para cachear la instalación de dependencias
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Código fuente y configuración de build
COPY angular.json tsconfig.json tsconfig.app.json tsconfig.spec.json .postcssrc.json ./
COPY public ./public
COPY src ./src

# Configuración de Keycloak inyectada por build args (los defaults
# coinciden con los valores del realm medassistant)
ARG KEYCLOAK_URL=http://localhost:8099
ARG KEYCLOAK_REALM=medassistant
ARG KEYCLOAK_CLIENT_ID=medassitant-client

# environment.ts está gitignored: se genera desde el template en el build
RUN cp src/environments/environment.template.ts src/environments/environment.ts \
    && sed -i \
        -e "s|url: ''|url: '${KEYCLOAK_URL}'|" \
        -e "s|realm: ''|realm: '${KEYCLOAK_REALM}'|" \
        -e "s|clientId: ''|clientId: '${KEYCLOAK_CLIENT_ID}'|" \
        src/environments/environment.ts

RUN pnpm build

# ==========================================================================
# Runtime stage — nginx sirviendo los estáticos del build
# ==========================================================================
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/medassistant-web/browser /usr/share/nginx/html

EXPOSE 80
