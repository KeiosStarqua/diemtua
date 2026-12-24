import { createFileRoute } from "@tanstack/react-router";

import { getAppState, handleAppAction } from "@diemtua/core/server/app";

export const Route = createFileRoute("/api/app/$")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (new URL(request.url).pathname.replace(/\/$/, "") !== "/api/app/state") {
          return Response.json({ error: "Không tìm thấy thao tác." }, { status: 404 });
        }
        return Response.json(await getAppState(request));
      },
      POST: async ({ request }) => handleAppAction(request),
    },
  },
});
