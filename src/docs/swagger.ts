import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./openapi.js";

export const swaggerRouter = Router();

swaggerRouter.use(swaggerUi.serve);
swaggerRouter.get(
  "/",
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "Ashlove Care API docs",
    swaggerOptions: {
      persistAuthorization: true,
      tryItOutEnabled: true,
      displayRequestDuration: true,
    },
  }),
);
