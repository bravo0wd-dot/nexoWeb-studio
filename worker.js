export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Ruta API para leer y guardar proyectos globalmente en KV
    if (url.pathname === "/api/proyectos") {
      if (request.method === "GET") {
        const data = await env.PROYECTOS_KV.get("lista", "text");
        return new Response(data || "[]", {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
          }
        });
      }

      if (request.method === "POST") {
        const auth = request.headers.get("X-Admin-Key") || "";
        if (!env.ADMIN_KEY || auth !== env.ADMIN_KEY) {
          return new Response(JSON.stringify({ error: "No autorizado" }), {
            status: 401,
            headers: { "Content-Type": "application/json" }
          });
        }

        try {
          const body = await request.json();
          if (!Array.isArray(body)) {
            return new Response(JSON.stringify({ error: "Formato inválido" }), {
              status: 400,
              headers: { "Content-Type": "application/json" }
            });
          }
          await env.PROYECTOS_KV.put("lista", JSON.stringify(body));
          return new Response(JSON.stringify({ ok: true }), {
            headers: { "Content-Type": "application/json" }
          });
        } catch {
          return new Response(JSON.stringify({ error: "JSON inválido" }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }
      }

      return new Response("Método no permitido", { status: 405 });
    }

    // Para /admin sirve index.html
    if (url.pathname === "/admin" || url.pathname === "/admin/") {
      const indexUrl = new URL("/index.html", url.origin);
      return env.ASSETS.fetch(new Request(indexUrl, request));
    }

    // Resto de archivos estáticos (index.html, imágenes, etc.)
    return env.ASSETS.fetch(request);
  }
};