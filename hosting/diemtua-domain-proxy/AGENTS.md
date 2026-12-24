# diemtua-domain-proxy

## Purpose

Serves the DiemTua website at `https://diemtua.taquangkhoi.com`. Lives in Tôi Khôi (`6f0e8a84fd27c1b729460e099c94db00`) because Worker Custom Domains require the domain's zone to be in the same account as the Worker; forwards every request to `diemtua-web` in the DiemTua account (`https://diemtua-web.diemtua.workers.dev`).

## Ownership

- `worker.js` — ES module Worker, compatibility date `2026-12-24`
- `README.md` — deploy steps

## Local Contracts

- Worker name: `diemtua-domain-proxy` in Tôi Khôi account (intentional exception to the DiemTua-account rule in root `AGENTS.md`).
- Upstream: `https://diemtua-web.diemtua.workers.dev` (DiemTua account `9b8a920ea27540caef2d39378aefd1fb`).
- Deploy via Workers script API (`PUT /accounts/{account_id}/workers/scripts/diemtua-domain-proxy`, multipart `metadata` + `worker.js`) and attach via `PUT /accounts/{account_id}/workers/domains`; redeploy if `diemtua-web`'s hostname changes.

## Work Guidance

(empty)

## Verification

- `curl -4 -sS -o /dev/null -w '%{http_code}\n' https://diemtua.taquangkhoi.com/` returns `200`.

## Child DOX Index

No child AGENTS.md files.
