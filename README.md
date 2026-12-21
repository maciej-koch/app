# App

A deliberately small web app where people register, log in and see their own details. It exists mainly as a vehicle for learning deployment. So far it has one page, which shows whether the API and the database are healthy.

## What's inside

| Folder            | What it is                                                                      |
| ----------------- | ------------------------------------------------------------------------------- |
| `apps/web`        | Web app: Next.js, Tailwind CSS, shadcn/ui                                       |
| `apps/api`        | API: NestJS, Prisma. All endpoints live under `/api`                            |
| `packages/shared` | Zod schemas for requests and responses, used by both the web app and the API    |
| `compose.yaml`    | PostgreSQL for local development                                                |
| `Dockerfile`      | Builds the production images of the web app and the API                         |
| `deploy`          | The production setup: Docker Compose and Caddy                                  |

pnpm manages the packages, and Turborepo runs tasks across them in the right order.

## Start everything

You need [nvm](https://github.com/nvm-sh/nvm) (or another way to get Node 24) and Docker, which must be running.

```sh
nvm install              # Node 24, from .nvmrc
corepack enable          # provides the pnpm version this repository uses
pnpm install
cp .env.example .env     # local settings; .env is ignored by git
pnpm db:up               # starts PostgreSQL and waits until it is ready
pnpm dev                 # starts the web app and the API, and reloads on changes
```

Open <http://localhost:3000>. The API answers at <http://localhost:3001/api/health>.

Stop the apps with <kbd>Ctrl</kbd>+<kbd>C</kbd>, and PostgreSQL with `pnpm db:down`. Its data is kept in a Docker volume.

If port 5432 is already in use, change `POSTGRES_PORT` and the port in `DATABASE_URL`, both in `.env`.

## Check your changes

```sh
pnpm typecheck
pnpm lint
pnpm test
```

`pnpm test` needs Docker but not `pnpm db:up`: the API tests start their own temporary PostgreSQL and send real HTTP requests to the API.

GitHub runs the same commands on every pull request, see `.github/workflows/pull-request.yml`. They must pass before it can be merged into `main`, and nobody can push to `main` directly.

## Run the production containers on your computer

This builds the same images that the server will use, and starts them with PostgreSQL behind Caddy, the internal router. It needs Docker and the `.env` file, but not `pnpm db:up` or `pnpm dev`.

```sh
pnpm production:up
```

The first build takes a few minutes; later ones reuse most of it. Open <http://localhost:8080>. The API answers at <http://localhost:8080/api/health>.

Stop it with `pnpm production:down`. Its data is kept in its own Docker volume, separate from the development database.

To look inside while it is running:

```sh
docker compose -p maciej-koch-app-production ps -a       # state of each container
docker compose -p maciej-koch-app-production logs api    # logs of one service
```

`migrate` should show `Exited (0)`: it updates the database schema once and then stops.

## Health check

`GET /api/health` answers with status 200 when everything works, and 503 when the API can't reach the database:

```json
{ "api": "healthy", "database": "unhealthy" }
```
