# hosting

## Purpose

Cloudflare Workers hosting helpers and proxies that support the DiemTua app deployment.

## Ownership

- `diemtua-domain-proxy/` — Worker serving `https://diemtua.taquangkhoi.com` and forwarding to `diemtua-web`

## Local Contracts

- Root `AGENTS.md` Cloudflare account rules apply: DiemTua account (`9b8a920ea27540caef2d39378aefd1fb`) is used for all DiemTua resources; exceptions are explicitly documented in the child AGENTS.md (the domain proxy intentionally lives in Tôi Khôi because the domain's zone is there).

## Work Guidance

(empty)

## Verification

(empty)

## Child DOX Index

- `diemtua-domain-proxy/AGENTS.md` — domain proxy Worker rules and deploy
