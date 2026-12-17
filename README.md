# Medassistant Web

Frontend Angular 22 de la demo médica: standalone components, signals, auth Keycloak (SSO) y chat con backend Spring AI.

Repo propio: `github.com/Alexis-Rueda/medassistant-web`. Documentación global en el [README raíz](../README.md).

## Stack

| Capa      | Tecnología                                            |
| --------- | ----------------------------------------------------- |
| Framework | Angular 22 (standalone, signals, control flow nativo) |
| UI        | Tailwind CSS 4 + daisyUI, ngx-markdown + KaTeX        |
| Auth      | Keycloak 26.2.5 (`keycloak-angular`, `check-sso`)     |
| Tests     | Vitest (`@angular/build:unit-test`)                   |
| Paquetes  | pnpm 12 (`packageManager: pnpm@12.8.1`)               |

## Rutas y vistas

| Ruta          | Feature                                          | Guard             |
| ------------- | ------------------------------------------------ | ----------------- |
| `/auth/login` | Login (Keycloak SSO)                             | —                 |
| `/home`       | Dashboard de resumen                             | `PATIENT`/`ADMIN` |
| `/agent`      | Agente: open, orchestrator, routing, appointment | `PATIENT`/`ADMIN` |
| `/analysis`   | Análisis: symptoms, condition(s), classify       | `PATIENT`/`ADMIN` |
| `/demo`       | Presentación de Spring AI                        | —                 |

`/chat` está **deshabilitada** (ruta comentada en `app.routes.ts`); sus páginas (`chat-page`, `stream`, `consult`, `diagnose`, `explain`, `symptoms`) quedan en el código sin enrutar. Wildcard `**` → `home`.

Rutas protegidas con `canActivateAuthRole` (`src/app/shared/guards/auth.guard.ts`) vía `data.role`.

## Auth Keycloak

- Flujo **SSO con `check-sso`** y silent check (`public/assets/silent-check-sso.html`, servido por nginx en Docker).
- Cliente: `medassitant-client` (el typo es real), realm `medassistant`.
- Config en `src/environments/environment.ts` (`keycloak.config.url/realm/clientId`); `apiUrl: '/api'`.
- El backend valida el JWT (issuer `http://localhost:8099/realms/medassistant`).

## Comandos

| Comando                        | Descripción                                                                |
| ------------------------------ | -------------------------------------------------------------------------- |
| `pnpm install`                 | Dependencias (usa pnpm, nunca npm/yarn)                                    |
| `pnpm start`                   | Dev server `:4200`, proxy `/api` → `localhost:8080` (strips cookie header) |
| `pnpm build`                   | Build de producción + typecheck (no hay script `typecheck` aparte)         |
| `pnpm test`                    | Vitest (`@angular/build:unit-test`)                                        |
| `pnpm exec prettier --write .` | Formato (no hay linter)                                                    |

Test único / un archivo:

```bash
pnpm ng test --watch=false --include src/app/app.spec.ts
```

## Puesta en marcha local

```bash
cp src/environments/environment.template.ts src/environments/environment.ts
# completar keycloak.url, keycloak.realm, keycloak.clientId
pnpm install
pnpm start
```

`src/environments/*` está gitignored salvo `environment.template.ts`: sin copiar el template, `pnpm build`/`pnpm start` fallan.

Requiere el backend corriendo (`:8080`) y Keycloak (`:8099`) — ver [README raíz](../README.md).

## Docker (SPEC 08)

`Dockerfile` multi-stage: `pnpm install` → `pnpm build` (genera `environment.ts` desde el template con build args `KEYCLOAK_URL`/`KEYCLOAK_REALM`/`KEYCLOAK_CLIENT_ID`) → nginx.

`nginx.conf` sirve los estáticos, hace proxy de `/api/` a `backend:8080` y sirve `silent-check-sso.html`.

Levantar desde la raíz del repositorio:

```bash
docker compose up -d --build   # frontend en :4200
```

## Path aliases

`tsconfig`: `@shared/*`, `@auth/*`, `@environments/*`.

## Convenciones del proyecto

Resumen de [`AGENTS.md`](AGENTS.md) (detalle completo ahí):

- **Estado:** signals (`input()`/`output()`, `computed()`, `update()`/`set()`; no mutar señales).
- **Templates:** control flow nativo (`@if`, `@for`, `@switch`); sin `ngClass`/`ngStyle` (bindings `class`/`style`).
- **Componentes:** standalone, pequeños; `NgOptimizedImage` para imágenes estáticas; forms con Signal Forms o Reactive forms.
- **Servicios:** `providedIn: 'root'`, `inject()` en vez de constructor.
- **Accesibilidad:** pasar todo AXE y WCAG AA (contraste, foco, ARIA).
- **TypeScript:** strict, sin `any` (usar `unknown`).

## Enlaces

- [README raíz](../README.md) — puesta en marcha global y tabla maestra de comandos
- [AGENTS.md](AGENTS.md) — convenciones para agentes
- [AGENTS.md (raíz)](../AGENTS.md) — comandos de ambos proyectos
- Specs: [08 — Docker Compose global](../specs/08-docker-compose-global.md), [09 — Documentación READMEs](../specs/09-documentacion-readmes.md)
