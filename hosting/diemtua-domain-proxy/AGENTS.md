# diemtua-domain-proxy

## Purpose

Serves the DiemTua apps under `diemtua.taquangkhoi.com`: `diemtua.taquangkhoi.com` → `diemtua-web`, `admin.diemtua.taquangkhoi.com` → `diemtua-admin`, `api.diemtua.taquangkhoi.com` → `diemtua-api`. Lives in Tôi Khôi (`6f0e8a84fd27c1b729460e099c94db00`) because Worker Custom Domains require the domain's zone to be in the same account as the Worker; forwards every request to the matching Worker in the DiemTua account (`9b8a920ea27540caef2d39378aefd1fb`). Unknown hosts return `404`.

## Ownership

- `worker.js` — ES module Worker, compatibility date `2026-12-24`; hostname → upstream map
- `README.md` — deploy steps and hostnames

## Local Contracts

- Worker name: `diemtua-domain-proxy` in Tôi Khôi account (intentional exception to the DiemTua-account rule in root `AGENTS.md`).
- Upstreams: `https://diemtua-web.diemtua.workers.dev`, `https://diemtua-admin.diemtua.workers.dev`, `https://diemtua-api.diemtua.workers.dev` (DiemTua account `9b8a920ea27540caef2d39378aefd1fb`).
- Custom domains attached: `diemtua.taquangkhoi.com`, `admin.diemtua.taquangkhoi.com`, `api.diemtua.taquangkhoi.com` in zone `taquangkhoi.com` (`88a6f88d60e311b41bf4b6e9f0c3c8f0`).
- Deploy via Workers script API (`PUT /accounts/{account_id}/workers/scripts/diemtua-domain-proxy`, multipart `metadata` + `worker.js`) and attach via `PUT /accounts/{account_id}/workers/domains` (`environment: "production"`, `zone_id`, `hostname`, `service: "diemtua-domain-proxy"`); redeploy if upstream hostnames change or a new app needs a subdomain.
- Upstream apps' `BETTER_AUTH_URL` and `TRUSTED_ORIGINS`/`CORS_ORIGINS` must include the corresponding `*.taquangkhoi.com` hostnames.

## Work Guidance

(empty)

## Verification

- `curl -4 -sS -o /dev/null -w '%{http_code}\n' https://diemtua.taquangkhoi.com/` → `200`
- `curl -4 -sS -o /dev/null -w '%{http_code}\n' https://admin.diemtua.taquangkhoi.com/` → `200`
- `curl -4 -sS https://api.diemtua.taquangkhoi.com/health` → `{"ok":true}`

## Child DOX Index

No child AGENTS.md files.
