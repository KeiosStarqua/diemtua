# diemtua-domain-proxy

Serves the DiemTua website at `https://diemtua.taquangkhoi.com`.

`taquangkhoi.com` lives in the Tôi Khôi Cloudflare account, and Worker Custom Domains require the domain's zone to be in the same account as the Worker. So this tiny Worker lives in Tôi Khôi, is attached to `diemtua.taquangkhoi.com` as a Custom Domain, and forwards every request to the real `diemtua-web` Worker in the DiemTua account (`https://diemtua-web.diemtua.workers.dev`).

- Worker name: `diemtua-domain-proxy` (Tôi Khôi account `6f0e8a84fd27c1b729460e099c94db00`)
- Source: `worker.js` (ES module, compatibility date `2026-12-24`)
- Upstream: `https://diemtua-web.diemtua.workers.dev` (DiemTua account `9b8a920ea27540caef2d39378aefd1fb`)

## Deploy

Uploaded with the Workers script API (`PUT /accounts/{account_id}/workers/scripts/diemtua-domain-proxy`, multipart with `metadata` + `worker.js`) and attached with `PUT /accounts/{account_id}/workers/domains`. Redeploy `worker.js` the same way if the proxy ever changes, or if `diemtua-web`'s workers.dev hostname changes.

```bash
curl -4 -sS -o /dev/null -w '%{http_code}\n' https://diemtua.taquangkhoi.com/   # 200
```
