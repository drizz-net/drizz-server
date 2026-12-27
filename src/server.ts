/**
 * Small Express API for Ashlove Care.
 * Data lives in JSON files under `db/`. POST requests write those files.
 */
import "dotenv/config";
import cors from "cors";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import helmet from "helmet";
import { openApiSpec } from "./docs/openapi.js";
import { swaggerRouter } from "./docs/swagger.js";
import { AppError } from "./errors.js";
import { articleRouter } from "./modules/articles/article.routes.js";
import { availabilityRouter } from "./modules/availability/availability.routes.js";
import { bookingRouter } from "./modules/bookings/booking.routes.js";
import { userRouter } from "./modules/users/user.routes.js";

const PORT = Number(process.env.PORT ?? 4500);
const corsOrigin = (process.env.CORS_ORIGIN ?? "*")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          // Swagger UI bootstraps with an inline script and stylesheet.
          "script-src": ["'self'", "'unsafe-inline'"],
          "style-src": ["'self'", "'unsafe-inline'"],
          "img-src": ["'self'", "data:"],
        },
      },
    }),
  );
  app.use(
    cors({
      origin: corsOrigin.includes("*") ? true : corsOrigin,
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "ashlove-api" });
  });

  app.get("/openapi.json", (_req, res) => {
    res.json(openApiSpec);
  });
  app.use("/docs", swaggerRouter);

  app.use("/api/availability", availabilityRouter);
  app.use("/api/bookings", bookingRouter);
  app.use("/api/articles", articleRouter);
  app.use("/api/users", userRouter);

  app.use(
    (
      err: unknown,
      _req: Request,
      res: Response,
      next: NextFunction,
    ): void => {
      if (res.headersSent) {
        next(err);
        return;
      }

      if (err instanceof AppError) {
        res.status(err.status).json({ error: err.message });
        return;
      }

      console.error(err);
      res.status(500).json({ error: "Internal Server Error" });
    },
  );

  return app;
}

const isDirectRun = process.argv[1]?.includes("server");

if (isDirectRun && process.env.NODE_ENV !== "test") {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Ashlove API listening on http://localhost:${PORT}`);
    console.log(`Health: http://localhost:${PORT}/health`);
    console.log(`Docs: http://localhost:${PORT}/docs`);
  });
}
