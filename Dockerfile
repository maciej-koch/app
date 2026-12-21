# Builds two images from one file: `web` and `api`. The other stages only prepare
# files for them and are thrown away, so build tools and source code don't end up
# in the images.

# --- Shared starting point: Node and pnpm ---
FROM node:24-alpine AS base
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1 \
    TURBO_TELEMETRY_DISABLED=1
WORKDIR /repo
RUN corepack enable

# --- Install packages ---
# Only the files that describe dependencies are copied, so Docker reuses this slow
# step until one of them changes.
FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/

# Everything, including the tools for building.
FROM manifests AS dependencies
RUN pnpm install --frozen-lockfile

# Only what the API needs to run.
FROM manifests AS api-dependencies
RUN pnpm install --frozen-lockfile --prod --filter=@app/api...

# --- Build each app ---
FROM dependencies AS build-api
COPY tsconfig.base.json turbo.json ./
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN pnpm exec turbo run build --filter=@app/api

FROM dependencies AS build-web
COPY tsconfig.base.json turbo.json ./
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm exec turbo run build --filter=@app/web

# --- Final image: API ---
# Also runs the database migrations, see the `migrate` service in deploy/compose.yaml.
FROM node:24-alpine AS api
ENV NODE_ENV=production
# The same folders as in the repository, because pnpm links packages between them.
WORKDIR /app
COPY --from=api-dependencies /repo ./
COPY --from=build-api /repo/packages/shared/dist packages/shared/dist
COPY --from=build-api /repo/apps/api/dist apps/api/dist
COPY apps/api/prisma.config.ts apps/api/
COPY apps/api/prisma apps/api/prisma
WORKDIR /app/apps/api
# The Node image includes this user. The files belong to root, so the app can't
# change its own code.
USER node
CMD ["node", "dist/main.js"]

# --- Final image: web app ---
FROM node:24-alpine AS web
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
WORKDIR /app
# Next.js's standalone output is a small server with only the packages it uses.
COPY --from=build-web /repo/apps/web/.next/standalone ./
COPY --from=build-web /repo/apps/web/.next/static ./apps/web/.next/static
USER node
CMD ["node", "apps/web/server.js"]
