import { serve } from "bun";
import { Hono } from "hono";
import index from "./index.html"

// Create Hono app
const app = new Hono();

// API routes with Hono
app.get("/api/health", (c) => c.text("OK"));
app.get("/api/ready", (c) => c.text("Ready", 200, { "X-Ready": "1" }));
app.get("/api/posts", (c) => c.json({ message: "List Posts" }));
app.post("/api/posts", async (c) => {
  const body = await c.req.json();
  return c.json({ message: "Created", body });
});

// Bun serve
serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);

    // If API → forward to Hono
    if (url.pathname.startsWith("/api")) {
      return app.fetch(req);
    }

    // Else → serve index.html (React entrypoint)
    const file = Bun.file("./index.html");
    return new Response(file, {
      headers: { "Content-Type": "text/html" },
    });
  },
  routes: {
    "/*": index
  }
});
