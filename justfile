# Điểm Tựa workspace task runner
set shell := ["bash", "-euo", "pipefail", "-c"]
set positional-arguments

web := "web"

# List available recipes
default:
    @just --list

# Install workspace dependencies
install:
    pnpm install

# Run the web app dev server (localhost:3000)
dev:
    cd {{web}} && pnpm dev

# Build the web app
build:
    cd {{web}} && pnpm build

# Preview a production build
preview:
    cd {{web}} && pnpm preview

# Type-check the web app
typecheck:
    cd {{web}} && pnpm typecheck

# Run unit tests
test:
    cd {{web}} && pnpm test

# Regenerate TanStack Router route tree (also runs on build)
routes:
    cd {{web}} && pnpm generate-routes

# Type-check, test, and build
check: typecheck test build

# Deploy the web Worker to Cloudflare
deploy:
    cd {{web}} && pnpm deploy

# Generate a Drizzle migration from schema changes (review SQL before applying)
db-generate:
    cd {{web}} && pnpm db:generate

# Apply pending D1 migrations to the local database
db-migrate-local:
    cd {{web}} && pnpm db:migrate:local

# Apply pending D1 migrations to production (review first)
db-migrate-remote:
    cd {{web}} && pnpm db:migrate:remote

# Wipe local D1 state and reapply all migrations
db-reset-local:
    cd {{web}} && pnpm db:reset:local

# Run a read/write SQL query against remote D1: just db-query "select count(*) from user"
db-query sql:
    cd {{web}} && pnpm db:query --sql "$1"
