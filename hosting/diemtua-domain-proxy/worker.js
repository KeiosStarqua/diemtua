// Public entry point for diemtua.taquangkhoi.com and its api/admin subdomains:
// proxies each hostname to the Worker hosted in the DiemTua account so the
// domain can stay in Tôi Khôi.
const UPSTREAMS = {
  "diemtua.taquangkhoi.com": "https://diemtua-web.diemtua.workers.dev",
  "admin.diemtua.taquangkhoi.com": "https://diemtua-admin.diemtua.workers.dev",
  "api.diemtua.taquangkhoi.com": "https://diemtua-api.diemtua.workers.dev",
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const upstream = UPSTREAMS[url.hostname];
    if (!upstream) return new Response("Not found", { status: 404 });

    const target = new URL(url.pathname + url.search, upstream);
    const headers = new Headers(request.headers);
    headers.set("x-forwarded-host", url.host);

    const body = request.method === "GET" || request.method === "HEAD" ? undefined : request.body;
    const response = await fetch(target, {
      method: request.method,
      headers,
      body,
      redirect: "manual",
    });

    const location = response.headers.get("location");
    if (!location) return response;

    const loc = new URL(location, target);
    if (loc.host !== target.host) return response;
    loc.protocol = url.protocol;
    loc.host = url.host;
    const out = new Headers(response.headers);
    out.set("location", loc.toString());
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers: out });
  },
};
