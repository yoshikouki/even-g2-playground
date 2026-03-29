import { Hono } from "hono";

const app = new Hono();

app.get("/health", (c) => c.json({ status: "ok" }));

app.all("/api/*", (c) =>
  c.json(
    {
      message: "Placeholder endpoint for future Even Hub backend APIs."
    },
    501
  )
);

if (import.meta.main) {
  const port = Number(Bun.env.PORT ?? 8787);

  Bun.serve({
    port,
    fetch: app.fetch
  });

  console.log(`Hono server listening on http://localhost:${port}`);
}

export default app;
