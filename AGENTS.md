# DiemTua project instructions

## Cloudflare account

All Cloudflare API, CLI, and MCP operations for this repository MUST use the **DiemTua** account:

- Account name: `DiemTua`
- Account ID: `9b8a920ea27540caef2d39378aefd1fb`

Never default to the personal `Tôi Khôi` account (`6f0e8a84fd27c1b729460e099c94db00`) or any other account. Always pass the DiemTua `account_id` explicitly to Cloudflare calls.

Note: the Cloudflare MCP `accounts_list` tool may only show `Tôi Khôi`; `user_memberships_list` show the full set of memberships including DiemTua. Use the DiemTua account ID above regardless.
