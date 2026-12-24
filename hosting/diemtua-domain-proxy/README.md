# diemtua-domain-proxy

Serves the DiemTua apps under `diemtua.taquangkhoi.com`:

| Hostname | Upstream Worker (DiemTua account) |
| --- | --- |
| `diemtua.taquangkhoi.com` | `https://diemtua-web.diemtua.workers.dev` |
| `admin.diemtua.taquangkhoi.com` | `https://diemtua-admin.diemtua.workers.dev` |
| `api.diemtua.taquangkhoi.com` | `https://diemtua-api.diemtua.workers.dev` |

`taquangkhoi.com` lives in the Tôi Khôi Cloudflare account, and Worker Custom Domains require the domain's zone to be in the same account as the Worker. So this tiny Worker lives in Tôi Khôi, is attached to all three hostnames as Custom Domains, and forwards each hostname to the matching Worker in the DiemTua account (`9b8a920ea27540caef2d39378aefd1fb`). Unknown hostnames return `404`.

- Worker name: `diemtua-domain-proxy` (Tôi Khôi account `6f0e8a84fd27c1b729460e099c94db00`)
- Source: `worker.js` (ES module, compatibility date `2026-12-24`)

## Deploy

Uploaded with the Workers script API (`PUT /accounts/{account_id}/workers/scripts/diemtua-domain-proxy`, multipart with `metadata` + `worker.js`) and attached with `PUT /accounts/{account_id}/workers/domains` (`environment: "production"`, `zone_id` of `taquangkhoi.com`, `service: "diemtua-domain-proxy"`). Redeploy `worker.js` the same way if the proxy or upstream hostnames change.

```bash
for host in diemtua admin.diemtua api.diemtua; do
  url="https://$host.taquangkhoi.com"
  case "$host" in
    diemtua) path=/ ;;
    admin.diemtua) path=/ ;;
    api.diemtua) path=/health ;;
  esac
  curl -4 -sS -o /dev/null -w "$url$path %{http_code}\n" "$url$path"
done
```
