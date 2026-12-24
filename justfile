# Điểm Tựa workspace task runner
set shell := ["bash", "-euo", "pipefail", "-c"]
set positional-arguments

web := "apps/web"
admin := "apps/admin"
backend := "apps/backend"
core := "packages/core"

# List available recipes
default:
    @just --list

# Install workspace dependencies
install:
    pnpm install

# Run the web app dev server (localhost:3000)
dev:
    cd {{web}} && pnpm dev

# Run the admin app dev server (localhost:3001)
dev-admin:
    cd {{admin}} && pnpm dev

# Run the API backend on Cloudflare Worker dev (localhost:3002)
dev-backend:
    cd {{backend}} && pnpm dev

# Run the API backend on Node.js + SQLite (localhost:3002)
dev-backend-node:
    cd {{backend}} && pnpm dev:node

# Build the web, admin and backend apps
build:
    cd {{web}} && pnpm build
    cd {{admin}} && pnpm build
    cd {{backend}} && pnpm build

# Preview the web app production build
preview:
    cd {{web}} && pnpm preview

# Type-check shared core, web, admin and backend
typecheck:
    cd {{core}} && pnpm typecheck
    cd {{web}} && pnpm typecheck
    cd {{admin}} && pnpm typecheck
    cd {{backend}} && pnpm typecheck

# Run shared core and backend unit tests
test:
    cd {{core}} && pnpm test
    cd {{backend}} && pnpm test

# Regenerate TanStack Router route trees (also runs on build)
routes:
    cd {{web}} && pnpm generate-routes
    cd {{admin}} && pnpm generate-routes

# Type-check, test, and build
check: typecheck test build

# Deploy the web Worker to Cloudflare
deploy:
    cd {{web}} && pnpm deploy

# Deploy the admin Worker to Cloudflare
deploy-admin:
    cd {{admin}} && pnpm deploy

# Deploy the API Worker to Cloudflare
deploy-backend:
    cd {{backend}} && pnpm deploy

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

# Create/promote an admin and set its password on remote D1 (defaults: hello@taquanngkhoi.com / 1234)
db-set-admin email="hello@taquanngkhoi.com" password="1234":
    node scripts/set-admin.mjs "{{email}}" "{{password}}"

# Set the password for an existing account on remote D1
db-set-password email password:
    node scripts/set-admin.mjs "{{email}}" "{{password}}" --password-only
