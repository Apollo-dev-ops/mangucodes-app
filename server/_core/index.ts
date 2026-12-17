import "dotenv/config";
import express from "express";
import http from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerFirebaseAuthRoutes } from "./firebaseAuth";
import { registerStorageProxy } from "./storageProxy";
import { registerGithubRoutes } from "./github";
import { registerGithubWebhookRoutes } from "./githubWebhook";
import { registerDiscordRoutes } from "./discord";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { handleCoachAssistStream } from "./coachStream";
import { createCorsMiddleware } from "./cors";
import { clearLegacySessionCookie } from "./cookies";
import { seedDatabase } from "../seed";

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  try {
    const seed = await seedDatabase();
    console.log(`[seed] ${seed.seeded ? "applied" : "already current"} (${seed.version})`);
  } catch (error) {
    console.error("[seed] failed", error instanceof Error ? error.message : error);
  }

  app.use(createCorsMiddleware());
  app.use(clearLegacySessionCookie());

  // Keep the raw body so the GitHub webhook can verify its HMAC signature.
  app.use(express.json({ limit: "50mb", verify: (req, _res, buf) => { (req as unknown as { rawBody?: Buffer }).rawBody = buf; } }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerFirebaseAuthRoutes(app);
  await registerGithubRoutes(app);
  registerDiscordRoutes(app);
  registerGithubWebhookRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  // Streaming coach answer (server-sent events). Registered as a plain Express
  // route so the response can be written chunk by chunk. tRPC cannot do this
  // through a mutation resolver.
  app.post("/api/coach/assist", (req, res) => {
    void handleCoachAssistStream(req, res).catch((error) => {
      console.error("[coach] stream failed", error instanceof Error ? error.message : error);
      if (!res.headersSent) res.status(500).json({ error: "The AI coach could not finish an answer this time. Please try again." });
      else if (!res.writableEnded) res.end();
    });
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  // Serve Expo web frontend from Metro on port 8081
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/cdn-cgi/")) {
      return next();
    }
    // The preview proxy rewrites Host, so Expo's dev server would reject the
    // browser's Origin. Drop Origin: this hop is server to server, and Metro
    // only serves the frontend files that the browser loads from this origin.
    const forwardedHeaders = { ...req.headers };
    delete forwardedHeaders.origin;
    const proxyReq = http.request({
      hostname: "localhost",
      port: 8081,
      path: req.url,
      method: req.method,
      headers: forwardedHeaders,
    }, (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 200, proxyRes.headers);
      proxyRes.pipe(res);
    });
    proxyReq.on("error", (err) => {
      console.error("Proxy error:", err.message);
      res.status(502).send("Bad Gateway");
    });
    req.pipe(proxyReq);
  });

  const port = parseInt(process.env.PORT || "3000");
  server.listen(port, () => {
    console.log("[api] server listening");
  });

  // Background bot event worker.
  setInterval(() => {
    import("../bots").then(({ processPendingEvents }) => processPendingEvents(50)).catch(() => {});
  }, 10000);
}

startServer().catch(() => {
  console.error("[api] server failed to start");
});
